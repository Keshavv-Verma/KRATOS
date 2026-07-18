import AppError from '../utils/AppError.js';
import { SUPPORTED_METHODS } from '../models/Endpoint.js';

const normalizePath = (path) => {
  let normalized = String(path).trim();
  if (!normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
};

const normalizeMethod = (method) => String(method).trim().toUpperCase();

/**
 * Convert a simple property map like { name: "string" } into an OpenAPI-like requestBody.
 */
const normalizeRequestBody = (requestBody) => {
  if (requestBody === undefined || requestBody === null) {
    return null;
  }

  // Already looks like OpenAPI requestBody
  if (typeof requestBody === 'object' && (requestBody.content || requestBody.schema)) {
    return requestBody;
  }

  if (typeof requestBody === 'object' && !Array.isArray(requestBody)) {
    const properties = {};
    for (const [key, value] of Object.entries(requestBody)) {
      if (typeof value === 'string') {
        properties[key] = { type: value };
      } else if (value && typeof value === 'object') {
        properties[key] = value;
      } else {
        properties[key] = { type: 'string' };
      }
    }

    return {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties,
          },
        },
      },
    };
  }

  return { raw: requestBody };
};

const normalizeHeaders = (headers = []) => {
  if (!Array.isArray(headers)) {
    return [];
  }

  return headers
    .filter((h) => h && typeof h === 'object' && h.name)
    .map((header) => ({
      name: String(header.name).trim(),
      in: 'header',
      description: header.description || '',
      required: Boolean(header.required),
      deprecated: Boolean(header.deprecated),
      schema: header.schema || (header.type ? { type: header.type } : null),
      type: header.type || header.schema?.type || undefined,
    }));
};

const normalizeParameters = (parameters = [], headers = []) => {
  const fromParams = Array.isArray(parameters)
    ? parameters
        .filter((p) => p && typeof p === 'object' && p.name)
        .map((param) => ({
          name: String(param.name).trim(),
          in: param.in || 'query',
          description: param.description || '',
          required: Boolean(param.required),
          deprecated: Boolean(param.deprecated),
          schema: param.schema || null,
          type: param.type || param.schema?.type || undefined,
        }))
    : [];

  const fromHeaders = normalizeHeaders(headers);
  // Prefer explicit parameters; append headers that aren't already listed
  const existingHeaderNames = new Set(
    fromParams.filter((p) => p.in === 'header').map((p) => p.name.toLowerCase())
  );

  return [
    ...fromParams,
    ...fromHeaders.filter((h) => !existingHeaderNames.has(h.name.toLowerCase())),
  ];
};

/**
 * Detect whether a parsed object is a KRATOS custom endpoint manifest.
 */
export const isCustomManifest = (doc) => {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false;
  // OpenAPI/Swagger take precedence even if they somehow include an endpoints field
  if (typeof doc.openapi === 'string' || doc.swagger === '2.0') return false;
  return Array.isArray(doc.endpoints);
};

/**
 * Validate and normalize a custom JSON endpoint manifest into the shared endpoint shape.
 */
export const parseCustomManifest = (doc) => {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new AppError('Invalid custom manifest: expected a JSON object', 400);
  }

  if (!Object.prototype.hasOwnProperty.call(doc, 'endpoints')) {
    throw new AppError('Invalid custom manifest: missing "endpoints" array', 400);
  }

  if (!Array.isArray(doc.endpoints)) {
    throw new AppError('Invalid custom manifest: "endpoints" must be an array', 400);
  }

  if (doc.endpoints.length === 0) {
    throw new AppError('Invalid custom manifest: "endpoints" array is empty', 400);
  }

  const endpoints = [];
  const seen = new Set();

  doc.endpoints.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new AppError(
        `Invalid custom manifest: endpoint at index ${index} must be an object`,
        400
      );
    }

    if (raw.method === undefined || raw.method === null || String(raw.method).trim() === '') {
      throw new AppError(
        `Invalid custom manifest: endpoint at index ${index} is missing "method"`,
        400
      );
    }

    if (raw.path === undefined || raw.path === null || String(raw.path).trim() === '') {
      throw new AppError(
        `Invalid custom manifest: endpoint at index ${index} is missing "path"`,
        400
      );
    }

    const method = normalizeMethod(raw.method);
    if (!SUPPORTED_METHODS.includes(method)) {
      throw new AppError(
        `Invalid custom manifest: endpoint at index ${index} has invalid HTTP method "${raw.method}". Supported: ${SUPPORTED_METHODS.join(', ')}`,
        400
      );
    }

    const path = normalizePath(raw.path);
    const dedupeKey = `${method}:${path}`;
    if (seen.has(dedupeKey)) {
      return; // skip duplicates
    }
    seen.add(dedupeKey);

    endpoints.push({
      method,
      path,
      summary: typeof raw.summary === 'string' ? raw.summary.trim() : '',
      description: typeof raw.description === 'string' ? raw.description.trim() : '',
      operationId: typeof raw.operationId === 'string' ? raw.operationId.trim() : '',
      tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
      parameters: normalizeParameters(raw.parameters, raw.headers),
      requestBody: normalizeRequestBody(raw.requestBody),
      responses: raw.responses && typeof raw.responses === 'object' ? raw.responses : {},
      security: Array.isArray(raw.security) ? raw.security : [],
      deprecated: Boolean(raw.deprecated),
      importType: 'custom',
    });
  });

  if (endpoints.length === 0) {
    throw new AppError(
      'Invalid custom manifest: no valid endpoints found after removing duplicates',
      400
    );
  }

  return {
    info: {
      title: typeof doc.title === 'string' ? doc.title : 'Custom Endpoint Manifest',
      version: typeof doc.version === 'string' ? doc.version : '',
      baseUrl: typeof doc.baseUrl === 'string' ? doc.baseUrl : undefined,
    },
    endpoints,
    endpointCount: endpoints.length,
    importType: 'custom',
  };
};

/**
 * Parse a custom manifest from a raw file buffer (JSON only).
 */
export const parseCustomManifestFromBuffer = (buffer, filename = '') => {
  if (!buffer || buffer.length === 0) {
    throw new AppError('Uploaded file is empty', 400);
  }

  const content = buffer.toString('utf8').trim();
  if (!content) {
    throw new AppError('Uploaded file is empty', 400);
  }

  const lower = (filename || '').toLowerCase();
  if (lower && !lower.endsWith('.json') && (lower.endsWith('.yaml') || lower.endsWith('.yml'))) {
    throw new AppError(
      'Custom endpoint manifests must be JSON (.json). Use OpenAPI/Swagger for YAML files.',
      400
    );
  }

  let doc;
  try {
    doc = JSON.parse(content);
  } catch {
    throw new AppError('Invalid JSON: the custom manifest could not be parsed', 400);
  }

  return parseCustomManifest(doc);
};
