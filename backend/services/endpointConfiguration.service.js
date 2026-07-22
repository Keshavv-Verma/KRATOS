import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';
import { executeRequest } from './requestExecutor.service.js';

/**
 * Get endpoint details with configuration
 * @param {string} endpointId - Endpoint ID
 * @param {string} userId - User ID (for ownership verification)
 * @returns {Object} - Endpoint details
 */
export const getEndpointDetailsService = async (endpointId, userId) => {
  const endpoint = await Endpoint.findById(endpointId).populate('projectId');
  
  if (!endpoint) {
    throw new Error('Endpoint not found');
  }

  // Verify ownership
  const project = await Project.findById(endpoint.projectId);
  if (!project || project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  return endpoint;
};

/**
 * Update endpoint configuration
 * @param {string} endpointId - Endpoint ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {Object} config - Request configuration
 * @returns {Object} - Updated endpoint
 */
export const updateEndpointConfigService = async (endpointId, userId, config) => {
  const endpoint = await Endpoint.findById(endpointId);
  
  if (!endpoint) {
    throw new Error('Endpoint not found');
  }

  // Verify ownership
  const project = await Project.findById(endpoint.projectId);
  if (!project || project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  // Update request configuration
  endpoint.requestConfig = {
    ...endpoint.requestConfig,
    ...config,
  };

  await endpoint.save();
  return endpoint;
};

/**
 * Test endpoint with current configuration
 * @param {string} endpointId - Endpoint ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {Object} variables - Optional variables to resolve
 * @returns {Object} - Test response
 */
export const testEndpointService = async (endpointId, userId, variables = {}) => {
  const endpoint = await Endpoint.findById(endpointId);
  
  if (!endpoint) {
    throw new Error('Endpoint not found');
  }

  // Verify ownership
  const project = await Project.findById(endpoint.projectId);
  if (!project || project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  // Execute request
  const response = await executeRequest(endpoint, project.baseUrl, variables);
  
  return response;
};

/**
 * Reset endpoint configuration to defaults
 * @param {string} endpointId - Endpoint ID
 * @param {string} userId - User ID (for ownership verification)
 * @returns {Object} - Reset endpoint
 */
export const resetEndpointConfigService = async (endpointId, userId) => {
  const endpoint = await Endpoint.findById(endpointId);
  
  if (!endpoint) {
    throw new Error('Endpoint not found');
  }

  // Verify ownership
  const project = await Project.findById(endpoint.projectId);
  if (!project || project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  // Reset to default configuration
  endpoint.requestConfig = {
    headers: [],
    queryParams: [],
    pathParams: [],
    cookies: [],
    body: {
      type: 'none',
      content: '',
      contentType: 'application/json',
    },
    timeout: 30000,
    authentication: {
      type: 'none',
      apiKey: {
        name: 'X-API-Key',
        value: '',
        location: 'header',
      },
      bearer: {
        token: '',
      },
      basic: {
        username: '',
        password: '',
      },
    },
  };

  await endpoint.save();
  return endpoint;
};
