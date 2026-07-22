/**
 * Variable Resolver Utility
 * Replaces {{variable}} placeholders with actual values
 */

const VARIABLE_PATTERN = /\{\{([^}]+)\}\}/g;

/**
 * Resolve variables in a string
 * @param {string} text - Text containing placeholders
 * @param {Object} variables - Key-value pairs of variables
 * @returns {string} - Text with placeholders replaced
 */
export const resolveVariables = (text, variables = {}) => {
  if (!text || typeof text !== 'string') {
    return text;
  }

  return text.replace(VARIABLE_PATTERN, (match, varName) => {
    const trimmedName = varName.trim();
    return variables[trimmedName] !== undefined ? variables[trimmedName] : match;
  });
};

/**
 * Resolve variables in an object (deep)
 * @param {Object} obj - Object containing placeholders
 * @param {Object} variables - Key-value pairs of variables
 * @returns {Object} - Object with placeholders replaced
 */
export const resolveVariablesInObject = (obj, variables = {}) => {
  if (!obj) return obj;

  if (typeof obj === 'string') {
    return resolveVariables(obj, variables);
  }

  if (Array.isArray(obj)) {
    return obj.map(item => resolveVariablesInObject(item, variables));
  }

  if (typeof obj === 'object') {
    const resolved = {};
    for (const key in obj) {
      resolved[key] = resolveVariablesInObject(obj[key], variables);
    }
    return resolved;
  }

  return obj;
};

/**
 * Extract all variable names from a string
 * @param {string} text - Text containing placeholders
 * @returns {Array<string>} - Array of variable names
 */
export const extractVariables = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const variables = [];
  let match;
  while ((match = VARIABLE_PATTERN.exec(text)) !== null) {
    variables.push(match[1].trim());
  }
  return variables;
};

/**
 * Extract all variable names from an object (deep)
 * @param {Object} obj - Object containing placeholders
 * @returns {Set<string>} - Set of unique variable names
 */
export const extractVariablesFromObject = (obj) => {
  const variables = new Set();

  const traverse = (value) => {
    if (!value) return;

    if (typeof value === 'string') {
      const found = extractVariables(value);
      found.forEach(v => variables.add(v));
    } else if (Array.isArray(value)) {
      value.forEach(traverse);
    } else if (typeof value === 'object') {
      Object.values(value).forEach(traverse);
    }
  };

  traverse(obj);
  return variables;
};
