import { SUPPORTED_METHODS } from '../models/Endpoint.js';

export const PATH_FIELD_ALIASES = [
  'path',
  'url',
  'route',
  'endpoint',
  'uri',
  'api',
  'resource',
  'location',
];

export const METHOD_FIELD_ALIASES = [
  'method',
  'httpmethod',
  'verb',
  'requestmethod',
  'type',
  'action',
];

export const SUMMARY_FIELD_ALIASES = [
  'summary',
  'name',
  'title',
  'description',
  'label',
  'desc',
];

export const BODY_FIELD_ALIASES = [
  'body',
  'payload',
  'request',
  'requestbody',
  'data',
];

export const RESPONSE_FIELD_ALIASES = [
  'response',
  'responses',
  'output',
  'result',
];

export const HEADER_FIELD_ALIASES = ['headers', 'header'];

const DEFAULT_MAX_DEPTH = 50;

const normalizeKey = (key) => String(key).toLowerCase().replace(/[_-\s]/g, '');

const findAliasedValue = (obj, aliases) => {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { found: false, key: null, value: undefined };
  }

  for (const [rawKey, value] of Object.entries(obj)) {
    const key = normalizeKey(rawKey);
    if (aliases.includes(key)) {
      return { found: true, key: rawKey, value };
    }
  }

  return { found: false, key: null, value: undefined };
};

export const isValidHttpMethod = (value) => {
  if (value === undefined || value === null) return false;
  const method = String(value).trim().toUpperCase();
  return SUPPORTED_METHODS.includes(method);
};

/**
 * Paths should look like API routes: /users, /orders/:id, /products/{id}
 */
export const isValidApiPath = (value) => {
  if (typeof value !== 'string') return false;
  const path = value.trim();
  if (!path.startsWith('/')) return false;
  if (path.length < 2 && path !== '/') return false;
  // Reject plain words without slash structure beyond root
  if (!/^\/[A-Za-z0-9._~\-/{}:]*$/.test(path)) return false;
  // Must contain at least one alphanumeric segment
  if (!/[A-Za-z0-9]/.test(path)) return false;
  return true;
};

const normalizePath = (path) => {
  let normalized = String(path).trim();
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  // Convert Express :param to {param}
  normalized = normalized.replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, '{$1}');
  return normalized;
};

const normalizeMethod = (method) => String(method).trim().toUpperCase();

const normalizeRequestBody = (requestBody) => {
  if (requestBody === undefined || requestBody === null) return null;
  if (typeof requestBody === 'object' && (requestBody.content || requestBody.schema)) {
    return requestBody;
  }
  if (typeof requestBody === 'object' && !Array.isArray(requestBody)) {
    const properties = {};
    for (const [key, value] of Object.entries(requestBody)) {
      if (typeof value === 'string') properties[key] = { type: value };
      else if (value && typeof value === 'object') properties[key] = value;
      else properties[key] = { type: 'string' };
    }
    return {
      required: true,
      content: {
        'application/json': {
          schema: { type: 'object', properties },
        },
      },
    };
  }
  return { raw: requestBody };
};

const normalizeHeaders = (headers) => {
  if (!Array.isArray(headers)) return [];
  return headers
    .filter((h) => h && typeof h === 'object' && h.name)
    .map((header) => ({
      name: String(header.name).trim(),
      in: 'header',
      description: header.description || '',
      required: Boolean(header.required),
      deprecated: Boolean(header.deprecated),
      schema: header.schema || null,
    }));
};

/**
 * Score a plain object as an endpoint candidate.
 */
export const scoreEndpointCandidate = (obj) => {
  const pathHit = findAliasedValue(obj, PATH_FIELD_ALIASES);
  const methodHit = findAliasedValue(obj, METHOD_FIELD_ALIASES);
  const summaryHit = findAliasedValue(obj, SUMMARY_FIELD_ALIASES);

  let score = 0;
  const details = {
    methodFound: methodHit.found,
    pathFound: pathHit.found,
    pathStartsWithSlash: false,
    validHttpVerb: false,
    hasSummary: false,
  };

  if (methodHit.found) {
    score += 50;
    if (isValidHttpMethod(methodHit.value)) {
      score += 20;
      details.validHttpVerb = true;
    }
  }

  if (pathHit.found) {
    score += 50;
    if (typeof pathHit.value === 'string' && pathHit.value.trim().startsWith('/')) {
      score += 20;
      details.pathStartsWithSlash = true;
    }
  }

  if (summaryHit.found && summaryHit.value != null && String(summaryHit.value).trim()) {
    score += 10;
    details.hasSummary = true;
  }

  return {
    score,
    details,
    pathHit,
    methodHit,
    summaryHit,
  };
};

/**
 * Normalize a scored candidate into the shared endpoint schema.
 * Returns null if smart validation fails.
 */
export const normalizeCandidate = (obj, { score, pathHit, methodHit, summaryHit }, context = {}) => {
  if (!pathHit.found || !methodHit.found) return null;
  if (!isValidHttpMethod(methodHit.value)) return null;
  if (!isValidApiPath(String(pathHit.value))) return null;

  const method = normalizeMethod(methodHit.value);
  const path = normalizePath(pathHit.value);

  const bodyHit = findAliasedValue(obj, BODY_FIELD_ALIASES);
  const responseHit = findAliasedValue(obj, RESPONSE_FIELD_ALIASES);
  const headerHit = findAliasedValue(obj, HEADER_FIELD_ALIASES);

  // Prefer description-like summary fields thoughtfully
  let summary = '';
  let description = '';
  if (summaryHit.found && summaryHit.value != null) {
    const text = String(summaryHit.value).trim();
    const key = normalizeKey(summaryHit.key);
    if (key === 'description' || key === 'desc') {
      description = text;
      summary = text;
    } else {
      summary = text;
      description = text;
    }
  }

  // If both name and description exist, use description for description
  const descHit = findAliasedValue(obj, ['description', 'desc']);
  const nameHit = findAliasedValue(obj, ['summary', 'name', 'title', 'label']);
  if (nameHit.found && descHit.found) {
    summary = String(nameHit.value || '').trim();
    description = String(descHit.value || '').trim();
  }

  const tags = [];
  const addTag = (value) => {
    if (value == null) return;

    const text = String(value).trim();
    if (!text || /^\d+$/.test(text)) return;
    if (!tags.includes(text)) tags.push(text);
  };

  if (context.parentKey) addTag(context.parentKey);
  if (Array.isArray(context.trail)) {
    context.trail
      .filter((t) => t && !['public', 'protected', 'admin', 'routes', 'modules', 'backend', 'endpoints'].includes(String(t)))
      .slice(-2)
      .forEach((t) => addTag(t));
  }
  if (Array.isArray(obj.tags)) {
    obj.tags.forEach((t) => addTag(t));
  }

  const confidence = score > 100 ? 'high' : score >= 70 ? 'probable' : 'low';

  return {
    method,
    path,
    summary,
    description,
    operationId: typeof obj.operationId === 'string' ? obj.operationId.trim() : '',
    tags,
    parameters: normalizeHeaders(headerHit.found ? headerHit.value : []),
    requestBody: bodyHit.found ? normalizeRequestBody(bodyHit.value) : null,
    responses:
      responseHit.found && responseHit.value && typeof responseHit.value === 'object'
        ? responseHit.value
        : {},
    security: Array.isArray(obj.security) ? obj.security : [],
    deprecated: Boolean(obj.deprecated),
    confidenceScore: score,
    confidence,
    importSource: 'json',
    importType: 'custom',
    status: confidence === 'high' ? 'active' : 'probable',
  };
};

/**
 * Recursively scan any JSON value for endpoint candidates.
 */
export const scanJsonForEndpoints = (root, options = {}) => {
  const maxDepth = options.maxDepth ?? DEFAULT_MAX_DEPTH;
  let totalObjectsScanned = 0;
  const highConfidence = [];
  const probable = [];
  const seen = new Set();

  const visit = (node, depth, trail) => {
    if (node === null || node === undefined) return;
    if (depth > maxDepth) return;

    if (Array.isArray(node)) {
      node.forEach((item, index) => visit(item, depth + 1, [...trail, String(index)]));
      return;
    }

    if (typeof node !== 'object') return;

    totalObjectsScanned += 1;

    const scored = scoreEndpointCandidate(node);
    if (scored.score >= 70) {
      const normalized = normalizeCandidate(node, scored, {
        parentKey: trail[trail.length - 1],
        trail,
      });

      if (normalized) {
        const key = `${normalized.method}:${normalized.path}`;
        if (!seen.has(key)) {
          seen.add(key);
          if (normalized.confidence === 'high') {
            highConfidence.push(normalized);
          } else {
            probable.push(normalized);
          }
        }
      }
    }

    for (const [key, value] of Object.entries(node)) {
      if (value && typeof value === 'object') {
        visit(value, depth + 1, [...trail, key]);
      }
    }
  };

  visit(root, 0, []);

  return {
    totalObjectsScanned,
    endpoints: highConfidence,
    probableEndpoints: probable,
    endpointCandidates: highConfidence.length + probable.length,
    ignored: Math.max(0, totalObjectsScanned - highConfidence.length - probable.length),
  };
};

/**
 * Full JSON import engine entrypoint.
 */
export const parseArbitraryJsonDocument = (doc) => {
  const scan = scanJsonForEndpoints(doc);

  return {
    info: {
      title:
        (typeof doc?.project === 'string' && doc.project) ||
        (typeof doc?.title === 'string' && doc.title) ||
        (typeof doc?.info?.title === 'string' && doc.info.title) ||
        'JSON Import',
      version:
        (typeof doc?.version === 'string' && doc.version) ||
        (typeof doc?.info?.version === 'string' && doc.info.version) ||
        '',
      baseUrl: typeof doc?.baseUrl === 'string' ? doc.baseUrl : undefined,
    },
    endpoints: scan.endpoints,
    probableEndpoints: scan.probableEndpoints,
    endpointCount: scan.endpoints.length,
    importType: 'custom',
    importSource: 'json',
    scanStats: {
      totalObjectsScanned: scan.totalObjectsScanned,
      endpointCandidates: scan.endpointCandidates,
      ignored: scan.ignored,
    },
  };
};
