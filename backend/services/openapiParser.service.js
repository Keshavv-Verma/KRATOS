import yaml from 'yaml';
import SwaggerParser from '@apidevtools/swagger-parser';
import AppError from '../utils/AppError.js';
import { SUPPORTED_METHODS } from '../models/Endpoint.js';

const PATH_ITEM_KEYS = new Set([
  'get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace',
  'parameters', 'summary', 'description', 'servers', '$ref',
]);

/**
 * Parse raw file buffer into a JS object (JSON or YAML).
 */
export const parseSpecificationContent = (buffer, filename = '') => {
  if (!buffer || buffer.length === 0) {
    throw new AppError('Uploaded file is empty', 400);
  }

  const content = buffer.toString('utf8').trim();
  if (!content) {
    throw new AppError('Uploaded file is empty', 400);
  }

  const lowerName = (filename || '').toLowerCase();
  const looksLikeJson = lowerName.endsWith('.json') || content.startsWith('{') || content.startsWith('[');

  if (looksLikeJson) {
    try {
      return JSON.parse(content);
    } catch {
      throw new AppError('Invalid JSON: the file could not be parsed as JSON', 400);
    }
  }

  try {
    const parsed = yaml.parse(content);
    if (parsed === null || parsed === undefined) {
      throw new AppError('Invalid YAML: the file is empty or null', 400);
    }
    if (typeof parsed !== 'object') {
      throw new AppError('Invalid specification: expected a YAML/JSON object', 400);
    }
    return parsed;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Invalid YAML: ${error.message}`, 400);
  }
};

/**
 * Validate OpenAPI 3.x or Swagger 2.0 and return the dereferenced API.
 */
export const validateAndDereference = async (apiObject) => {
  if (!apiObject || typeof apiObject !== 'object') {
    throw new AppError('Invalid specification document', 400);
  }

  const isOpenApi3 = typeof apiObject.openapi === 'string' && apiObject.openapi.startsWith('3.');
  const isSwagger2 = apiObject.swagger === '2.0';

  if (!isOpenApi3 && !isSwagger2) {
    throw new AppError(
      'Unsupported specification. Only OpenAPI 3.x and Swagger 2.0 are supported',
      400
    );
  }

  try {
    const api = await SwaggerParser.validate(apiObject, {
      dereference: { circular: 'ignore' },
    });
    return api;
  } catch (error) {
    const message = error.message || 'Specification validation failed';
    throw new AppError(`Invalid OpenAPI/Swagger document: ${message}`, 400);
  }
};

const normalizePath = (path) => {
  if (!path || typeof path !== 'string') return '/';
  let normalized = path.trim();
  if (!normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }
  // Remove trailing slash except for root
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
};

const normalizeMethod = (method) => String(method).toUpperCase();

const extractParameters = (pathItemParams = [], operationParams = []) => {
  const merged = [...(pathItemParams || []), ...(operationParams || [])];
  return merged.map((param) => {
    if (!param || typeof param !== 'object') return param;
    return {
      name: param.name || '',
      in: param.in || '',
      description: param.description || '',
      required: Boolean(param.required),
      deprecated: Boolean(param.deprecated),
      schema: param.schema || null,
      type: param.type || param.schema?.type || undefined,
      format: param.format || param.schema?.format || undefined,
      example: param.example ?? param.schema?.example ?? undefined,
    };
  });
};

const extractRequestBody = (operation, isSwagger2) => {
  if (!isSwagger2) {
    return operation.requestBody || null;
  }

  // Swagger 2: body parameter or formData
  const bodyParam = (operation.parameters || []).find((p) => p.in === 'body');
  if (bodyParam) {
    return {
      description: bodyParam.description || '',
      required: Boolean(bodyParam.required),
      content: {
        'application/json': {
          schema: bodyParam.schema || {},
        },
      },
    };
  }

  const formParams = (operation.parameters || []).filter(
    (p) => p.in === 'formData'
  );
  if (formParams.length > 0) {
    return {
      required: formParams.some((p) => p.required),
      content: {
        'multipart/form-data': {
          schema: {
            type: 'object',
            properties: Object.fromEntries(
              formParams.map((p) => [p.name, { type: p.type, description: p.description }])
            ),
          },
        },
      },
    };
  }

  return null;
};

/**
 * Extract normalized endpoint records from a validated OpenAPI/Swagger document.
 */
export const extractEndpoints = (api) => {
  const isSwagger2 = api.swagger === '2.0';
  const paths = api.paths || {};
  const endpoints = [];
  const seen = new Set();

  for (const [rawPath, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== 'object') continue;

    const path = normalizePath(rawPath);
    const pathLevelParams = pathItem.parameters || [];

    for (const [key, operation] of Object.entries(pathItem)) {
      if (PATH_ITEM_KEYS.has(key) === false) continue;
      if (!SUPPORTED_METHODS.includes(normalizeMethod(key))) continue;
      if (!operation || typeof operation !== 'object') continue;

      // Skip path-level non-operation keys that slipped through
      if (key === 'parameters' || key === 'summary' || key === 'description' || key === 'servers' || key === '$ref') {
        continue;
      }

      const method = normalizeMethod(key);
      const dedupeKey = `${method}:${path}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const parameters = extractParameters(pathLevelParams, operation.parameters || []);
      // For swagger 2, strip body/formData from parameters list (kept in requestBody)
      const filteredParams = isSwagger2
        ? parameters.filter((p) => p.in !== 'body' && p.in !== 'formData')
        : parameters;

      endpoints.push({
        method,
        path,
        summary: operation.summary || '',
        description: operation.description || '',
        operationId: operation.operationId || '',
        tags: Array.isArray(operation.tags) ? operation.tags : [],
        parameters: filteredParams,
        requestBody: extractRequestBody(operation, isSwagger2),
        responses: operation.responses || {},
        security: operation.security ?? api.security ?? [],
        deprecated: Boolean(operation.deprecated),
      });
    }
  }

  return endpoints;
};

/**
 * Full pipeline from an already-parsed object: validate → extract endpoints.
 */
export const parseOpenApiFromObject = async (apiObject) => {
  const api = await validateAndDereference(apiObject);
  const endpoints = extractEndpoints(api);

  return {
    info: {
      title: api.info?.title || '',
      version: api.info?.version || '',
      openapi: api.openapi || undefined,
      swagger: api.swagger || undefined,
    },
    endpoints,
    endpointCount: endpoints.length,
    importType: 'swagger',
  };
};

/**
 * Full pipeline: parse file → validate → extract endpoints.
 */
export const parseOpenApiSpecification = async (buffer, filename) => {
  const apiObject = parseSpecificationContent(buffer, filename);
  return parseOpenApiFromObject(apiObject);
};
