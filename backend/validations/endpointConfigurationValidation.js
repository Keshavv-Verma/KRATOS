/**
 * Endpoint Configuration Validation Middleware
 */

const SUPPORTED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'TRACE'];
const AUTH_TYPES = ['none', 'api-key', 'bearer', 'basic'];
const BODY_TYPES = ['none', 'json', 'form-data', 'x-www-form-urlencoded', 'raw'];

/**
 * Validate HTTP method
 */
export const validateMethod = (method) => {
  if (!method || typeof method !== 'string') {
    throw new Error('HTTP method is required');
  }
  const upperMethod = method.toUpperCase();
  if (!SUPPORTED_METHODS.includes(upperMethod)) {
    throw new Error(`Invalid HTTP method. Supported methods: ${SUPPORTED_METHODS.join(', ')}`);
  }
  return upperMethod;
};

/**
 * Validate timeout value
 */
export const validateTimeout = (timeout) => {
  if (timeout === undefined || timeout === null) {
    return 30000; // Default timeout
  }
  
  const numTimeout = Number(timeout);
  if (isNaN(numTimeout)) {
    throw new Error('Timeout must be a number');
  }
  
  if (numTimeout < 1000) {
    throw new Error('Timeout must be at least 1000ms (1 second)');
  }
  
  if (numTimeout > 300000) {
    throw new Error('Timeout cannot exceed 300000ms (5 minutes)');
  }
  
  return numTimeout;
};

/**
 * Validate authentication configuration
 */
export const validateAuthentication = (auth) => {
  if (!auth || typeof auth !== 'object') {
    return { type: 'none' };
  }
  
  const { type } = auth;
  
  if (!type || !AUTH_TYPES.includes(type)) {
    throw new Error(`Invalid authentication type. Supported types: ${AUTH_TYPES.join(', ')}`);
  }
  
  if (type === 'api-key') {
    if (!auth.apiKey) {
      throw new Error('API key configuration is required for api-key authentication');
    }
    
    if (!auth.apiKey.name || typeof auth.apiKey.name !== 'string') {
      throw new Error('API key name is required');
    }
    
    if (!auth.apiKey.value || typeof auth.apiKey.value !== 'string') {
      throw new Error('API key value is required');
    }
    
    if (!auth.apiKey.location || !['header', 'query'].includes(auth.apiKey.location)) {
      throw new Error('API key location must be either "header" or "query"');
    }
  }
  
  if (type === 'bearer') {
    if (!auth.bearer || !auth.bearer.token || typeof auth.bearer.token !== 'string') {
      throw new Error('Bearer token is required for bearer authentication');
    }
  }
  
  if (type === 'basic') {
    if (!auth.basic) {
      throw new Error('Basic authentication configuration is required');
    }
    
    if (!auth.basic.username || typeof auth.basic.username !== 'string') {
      throw new Error('Username is required for basic authentication');
    }
    
    if (!auth.basic.password || typeof auth.basic.password !== 'string') {
      throw new Error('Password is required for basic authentication');
    }
  }
  
  return auth;
};

/**
 * Validate body configuration
 */
export const validateBody = (body) => {
  if (!body || typeof body !== 'object') {
    return { type: 'none', content: '', contentType: 'application/json' };
  }
  
  const { type } = body;
  
  if (!type || !BODY_TYPES.includes(type)) {
    throw new Error(`Invalid body type. Supported types: ${BODY_TYPES.join(', ')}`);
  }
  
  if (type !== 'none' && (!body.content || typeof body.content !== 'string')) {
    throw new Error('Body content is required when body type is not "none"');
  }
  
  if (type !== 'none' && !body.contentType) {
    throw new Error('Content-Type is required when body type is not "none"');
  }
  
  return body;
};

/**
 * Validate headers for duplicates
 */
export const validateHeaders = (headers) => {
  if (!Array.isArray(headers)) {
    return [];
  }
  
  const headerNames = new Set();
  
  for (const header of headers) {
    if (!header.name || typeof header.name !== 'string') {
      throw new Error('Header name is required');
    }
    
    const normalizedName = header.name.toLowerCase();
    
    if (headerNames.has(normalizedName)) {
      throw new Error(`Duplicate header name: ${header.name}`);
    }
    
    headerNames.add(normalizedName);
    
    if (!header.value || typeof header.value !== 'string') {
      throw new Error(`Header value is required for ${header.name}`);
    }
  }
  
  return headers;
};

/**
 * Validate query parameters for duplicates
 */
export const validateQueryParams = (queryParams) => {
  if (!Array.isArray(queryParams)) {
    return [];
  }
  
  const paramNames = new Set();
  
  for (const param of queryParams) {
    if (!param.name || typeof param.name !== 'string') {
      throw new Error('Query parameter name is required');
    }
    
    const normalizedName = param.name.toLowerCase();
    
    if (paramNames.has(normalizedName)) {
      throw new Error(`Duplicate query parameter name: ${param.name}`);
    }
    
    paramNames.add(normalizedName);
    
    if (!param.value || typeof param.value !== 'string') {
      throw new Error(`Query parameter value is required for ${param.name}`);
    }
  }
  
  return queryParams;
};

/**
 * Validate complete request configuration
 */
export const validateRequestConfig = (config) => {
  if (!config || typeof config !== 'object') {
    throw new Error('Request configuration is required');
  }
  
  const validatedConfig = {
    ...config,
  };
  
  // Validate timeout
  if (validatedConfig.timeout !== undefined) {
    validatedConfig.timeout = validateTimeout(validatedConfig.timeout);
  }
  
  // Validate authentication
  if (validatedConfig.authentication) {
    validatedConfig.authentication = validateAuthentication(validatedConfig.authentication);
  }
  
  // Validate body
  if (validatedConfig.body) {
    validatedConfig.body = validateBody(validatedConfig.body);
  }
  
  // Validate headers
  if (validatedConfig.headers) {
    validatedConfig.headers = validateHeaders(validatedConfig.headers);
  }
  
  // Validate query parameters
  if (validatedConfig.queryParams) {
    validatedConfig.queryParams = validateQueryParams(validatedConfig.queryParams);
  }
  
  return validatedConfig;
};
