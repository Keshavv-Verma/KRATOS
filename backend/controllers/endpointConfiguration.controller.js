import {
  getEndpointDetailsService,
  updateEndpointConfigService,
  testEndpointService,
  resetEndpointConfigService,
} from '../services/endpointConfiguration.service.js';
import { maskEndpointConfig } from '../utils/credentialMasker.js';

/**
 * Get endpoint details
 */
export const getEndpointDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const endpoint = await getEndpointDetailsService(id, userId);

    // Mask sensitive data before sending response
    const maskedEndpoint = {
      ...endpoint.toObject(),
      requestConfig: endpoint.requestConfig ? maskEndpointConfig(endpoint.requestConfig) : endpoint.requestConfig,
    };

    res.status(200).json({
      success: true,
      data: maskedEndpoint,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Update endpoint configuration
 */
export const updateEndpointConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const config = req.body;

    const endpoint = await updateEndpointConfigService(id, userId, config);

    res.status(200).json({
      success: true,
      message: 'Endpoint configuration updated successfully',
      data: endpoint,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Test endpoint
 */
export const testEndpoint = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { variables } = req.body;

    const response = await testEndpointService(id, userId, variables || {});

    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Reset endpoint configuration
 */
export const resetEndpointConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const endpoint = await resetEndpointConfigService(id, userId);

    res.status(200).json({
      success: true,
      message: 'Endpoint configuration reset successfully',
      data: endpoint,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};
