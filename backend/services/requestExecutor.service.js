import axios from 'axios';
import { resolveVariables, resolveVariablesInObject } from '../utils/variableResolver.js';

/**
 * Request Executor Service
 * Executes HTTP requests based on endpoint configuration
 */

/**
 * Build the full URL from base URL and path
 * @param {string} baseUrl - Base URL
 * @param {string} path - Endpoint path
 * @param {Array} pathParams - Path parameters
 * @param {Object} variables - Variables to resolve
 * @returns {string} - Full URL
 */
const buildUrl = (baseUrl, path, pathParams = [], variables = {}) => {
  let resolvedPath = path;
  
  // Resolve path parameters
  pathParams.forEach(param => {
    if (param.enabled) {
      const resolvedValue = resolveVariables(param.value, variables);
      resolvedPath = resolvedPath.replace(`{${param.name}}`, resolvedValue);
      resolvedPath = resolvedPath.replace(`:${param.name}`, resolvedValue);
    }
  });

  // Resolve variables in path
  resolvedPath = resolveVariables(resolvedPath, variables);

  // Remove trailing slash from baseUrl and leading slash from path
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  const cleanPath = resolvedPath.replace(/^\//, '');

  return `${cleanBaseUrl}/${cleanPath}`;
};

/**
 * Build query string from query parameters
 * @param {Array} queryParams - Query parameters
 * @param {Object} variables - Variables to resolve
 * @returns {string} - Query string
 */
const buildQueryString = (queryParams = [], variables = {}) => {
  const enabledParams = queryParams.filter(p => p.enabled);
  if (enabledParams.length === 0) {
    return '';
  }

  const params = new URLSearchParams();
  enabledParams.forEach(param => {
    const resolvedValue = resolveVariables(param.value, variables);
    params.append(param.name, resolvedValue);
  });

  return params.toString();
};

/**
 * Build headers from configuration and authentication
 * @param {Array} headers - Custom headers
 * @param {Object} authentication - Authentication configuration
 * @param {Object} variables - Variables to resolve
 * @returns {Object} - Headers object
 */
const buildHeaders = (headers = [], authentication = {}, variables = {}) => {
  const result = {};

  // Add custom headers
  headers.forEach(header => {
    if (header.enabled) {
      const resolvedValue = resolveVariables(header.value, variables);
      result[header.name] = resolvedValue;
    }
  });

  // Add authentication headers
  if (authentication.type === 'api-key') {
    const resolvedValue = resolveVariables(authentication.apiKey.value, variables);
    if (authentication.apiKey.location === 'header') {
      result[authentication.apiKey.name] = resolvedValue;
    }
  } else if (authentication.type === 'bearer') {
    const resolvedToken = resolveVariables(authentication.bearer.token, variables);
    result['Authorization'] = `Bearer ${resolvedToken}`;
  } else if (authentication.type === 'basic') {
    const resolvedUsername = resolveVariables(authentication.basic.username, variables);
    const resolvedPassword = resolveVariables(authentication.basic.password, variables);
    const credentials = Buffer.from(`${resolvedUsername}:${resolvedPassword}`).toString('base64');
    result['Authorization'] = `Basic ${credentials}`;
  }

  return result;
};

/**
 * Build request body
 * @param {Object} bodyConfig - Body configuration
 * @param {Object} variables - Variables to resolve
 * @returns {Object|string} - Request body
 */
const buildBody = (bodyConfig = {}, variables = {}) => {
  if (bodyConfig.type === 'none' || !bodyConfig.content) {
    return undefined;
  }

  const resolvedContent = resolveVariables(bodyConfig.content, variables);

  if (bodyConfig.type === 'json') {
    try {
      return JSON.parse(resolvedContent);
    } catch (e) {
      return resolvedContent;
    }
  }

  if (bodyConfig.type === 'form-data' || bodyConfig.type === 'x-www-form-urlencoded') {
    try {
      return JSON.parse(resolvedContent);
    } catch (e) {
      return resolvedContent;
    }
  }

  return resolvedContent;
};

/**
 * Execute a single request based on endpoint configuration
 * @param {Object} endpoint - Endpoint object with configuration
 * @param {string} baseUrl - Base URL of the project
 * @param {Object} variables - Variables to resolve
 * @param {Object} options - Optional execution overrides
 * @param {number} [options.timeout] - Override timeout in ms
 * @param {boolean} [options.followRedirects=true] - Whether to follow redirects
 * @returns {Object} - Response data
 */
export const executeRequest = async (endpoint, baseUrl, variables = {}, options = {}) => {
  const { method, path, requestConfig = {} } = endpoint;
  const followRedirects = options.followRedirects !== undefined
    ? options.followRedirects
    : true;

  // Build URL
  const url = buildUrl(baseUrl, path, requestConfig.pathParams, variables);

  // Build query string
  const queryString = buildQueryString(requestConfig.queryParams, variables);
  const fullUrl = queryString ? `${url}?${queryString}` : url;

  // Build headers
  const headers = buildHeaders(requestConfig.headers, requestConfig.authentication, variables);

  // Build body
  const body = buildBody(requestConfig.body, variables);

  // Build axios config
  const axiosConfig = {
    method: method.toLowerCase(),
    url: fullUrl,
    headers,
    timeout: options.timeout ?? requestConfig.timeout ?? 30000,
    maxRedirects: followRedirects ? 5 : 0,
    validateStatus: () => true, // Let caller decide success based on expected codes
  };

  // Add body for methods that support it
  if (['post', 'put', 'patch'].includes(method.toLowerCase()) && body) {
    if (requestConfig.body?.type === 'form-data') {
      // For form-data, we'd need to use FormData
      // For now, we'll send as JSON
      axiosConfig.data = body;
    } else if (requestConfig.body?.type === 'x-www-form-urlencoded') {
      axiosConfig.data = new URLSearchParams(body);
    } else {
      axiosConfig.data = body;
    }
  }

  // Add content-type header if body is present
  if (body && requestConfig.body?.contentType) {
    headers['Content-Type'] = requestConfig.body.contentType;
  }

  // Add API key to query params if configured
  if (requestConfig.authentication?.type === 'api-key' && requestConfig.authentication.apiKey.location === 'query') {
    const resolvedValue = resolveVariables(requestConfig.authentication.apiKey.value, variables);
    axiosConfig.params = {
      ...axiosConfig.params,
      [requestConfig.authentication.apiKey.name]: resolvedValue,
    };
  }

  const startTime = Date.now();

  try {
    const response = await axios(axiosConfig);
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    const isHttpSuccess = response.status >= 200 && response.status < 400;

    let size = 0;
    try {
      size = typeof response.data === 'string'
        ? Buffer.byteLength(response.data, 'utf8')
        : Buffer.byteLength(JSON.stringify(response.data ?? ''), 'utf8');
    } catch {
      size = 0;
    }

    return {
      success: isHttpSuccess,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data: response.data,
      responseTime,
      size,
    };
  } catch (error) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    // Sanitize error messages — never leak credentials from URLs/headers
    const safeError = sanitizeErrorMessage(error.message);

    if (error.response) {
      let size = 0;
      try {
        size = typeof error.response.data === 'string'
          ? Buffer.byteLength(error.response.data, 'utf8')
          : Buffer.byteLength(JSON.stringify(error.response.data ?? ''), 'utf8');
      } catch {
        size = 0;
      }

      return {
        success: false,
        status: error.response.status,
        statusText: error.response.statusText,
        headers: error.response.headers,
        data: error.response.data,
        responseTime,
        size,
        error: safeError,
      };
    }

    if (error.request) {
      return {
        success: false,
        status: 0,
        statusText: 'No Response',
        headers: {},
        data: null,
        responseTime,
        size: 0,
        error: safeError,
      };
    }

    return {
      success: false,
      status: 0,
      statusText: 'Request Error',
      headers: {},
      data: null,
      responseTime,
      size: 0,
      error: safeError,
    };
  }
};

/**
 * Strip credentials / sensitive tokens from error messages before logging or storing.
 */
const sanitizeErrorMessage = (message = '') => {
  if (!message || typeof message !== 'string') return 'Request failed';

  return message
    // Strip user:pass@ from URLs
    .replace(/\/\/([^:@/]+):([^@/]+)@/g, '//***:***@')
    // Strip common auth query params
    .replace(/([?&](token|api[_-]?key|secret|password|auth)=)[^&\s]+/gi, '$1***')
    // Strip Bearer tokens if present in message
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer ***');
};
