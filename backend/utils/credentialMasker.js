/**
 * Credential Masking Utility
 * Masks sensitive data in API responses to prevent credential exposure
 */

const SENSITIVE_FIELDS = [
  'password',
  'passwordHash',
  'token',
  'apiKey',
  'secret',
  'authorization',
  'bearer',
  'credential',
  'key',
  'accessToken',
  'refreshToken',
];

const SENSITIVE_PATHS = [
  'authentication.apiKey.value',
  'authentication.bearer.token',
  'authentication.basic.password',
  'authentication.basic.username',
  'headers.value',
  'queryParams.value',
  'pathParams.value',
  'cookies.value',
];

/**
 * Mask a single value
 * @param {any} value - Value to mask
 * @param {string} fieldName - Field name for context
 * @returns {any} - Masked value
 */
const maskValue = (value, fieldName = '') => {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value !== 'string') {
    return value;
  }

  // Check if field name indicates sensitive data
  const lowerFieldName = fieldName.toLowerCase();
  const isSensitive = SENSITIVE_FIELDS.some(field => 
    lowerFieldName.includes(field.toLowerCase())
  );

  if (isSensitive) {
    // Show first 2 and last 2 characters, mask the rest
    if (value.length <= 4) {
      return '****';
    }
    return `${value.substring(0, 2)}${'*'.repeat(value.length - 4)}${value.substring(value.length - 2)}`;
  }

  return value;
};

/**
 * Recursively mask sensitive fields in an object
 * @param {Object} obj - Object to mask
 * @param {string} path - Current path in the object
 * @returns {Object} - Masked object
 */
export const maskSensitiveData = (obj, path = '') => {
  if (!obj) return obj;

  if (typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item, index) => 
      maskSensitiveData(item, `${path}[${index}]`)
    );
  }

  const masked = {};

  for (const key in obj) {
    const currentPath = path ? `${path}.${key}` : key;
    const value = obj[key];

    // Skip if this is a sensitive path
    if (SENSITIVE_PATHS.some(sensitivePath => currentPath.includes(sensitivePath))) {
      masked[key] = maskValue(value, key);
      continue;
    }

    // Check if key name indicates sensitive data
    if (SENSITIVE_FIELDS.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
      masked[key] = maskValue(value, key);
      continue;
    }

    // Recursively mask nested objects
    if (typeof value === 'object' && value !== null) {
      masked[key] = maskSensitiveData(value, currentPath);
    } else {
      masked[key] = value;
    }
  }

  return masked;
};

/**
 * Mask endpoint configuration for API responses
 * @param {Object} config - Request configuration
 * @returns {Object} - Masked configuration
 */
export const maskEndpointConfig = (config) => {
  if (!config) return config;

  const masked = { ...config };

  // Mask authentication credentials
  if (masked.authentication) {
    if (masked.authentication.apiKey?.value) {
      masked.authentication.apiKey.value = maskValue(masked.authentication.apiKey.value, 'apiKey');
    }
    if (masked.authentication.bearer?.token) {
      masked.authentication.bearer.token = maskValue(masked.authentication.bearer.token, 'token');
    }
    if (masked.authentication.basic?.password) {
      masked.authentication.basic.password = maskValue(masked.authentication.basic.password, 'password');
    }
    if (masked.authentication.basic?.username) {
      masked.authentication.basic.username = maskValue(masked.authentication.basic.username, 'username');
    }
  }

  // Mask header values (some might contain sensitive data)
  if (masked.headers) {
    masked.headers = masked.headers.map(header => {
      const lowerName = header.name.toLowerCase();
      const isSensitive = ['authorization', 'token', 'api-key', 'apikey', 'secret'].some(
        sensitive => lowerName.includes(sensitive)
      );
      
      if (isSensitive) {
        return {
          ...header,
          value: maskValue(header.value, header.name),
        };
      }
      return header;
    });
  }

  // Mask query parameter values (some might contain sensitive data)
  if (masked.queryParams) {
    masked.queryParams = masked.queryParams.map(param => {
      const lowerName = param.name.toLowerCase();
      const isSensitive = ['token', 'key', 'secret', 'password', 'auth'].some(
        sensitive => lowerName.includes(sensitive)
      );
      
      if (isSensitive) {
        return {
          ...param,
          value: maskValue(param.value, param.name),
        };
      }
      return param;
    });
  }

  return masked;
};

/**
 * Mask project variables for API responses
 * @param {Array} variables - Project variables
 * @returns {Array} - Masked variables
 */
export const maskProjectVariables = (variables) => {
  if (!Array.isArray(variables)) return variables;

  return variables.map(variable => ({
    ...variable,
    value: maskValue(variable.value, variable.name),
  }));
};
