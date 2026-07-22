import { useState, useCallback } from 'react';
import {
  getEndpointDetails,
  updateEndpointConfig,
  testEndpoint,
  resetEndpointConfig,
} from '../services/endpointConfigurationService';

export const useEndpointConfiguration = (endpointId) => {
  const [endpoint, setEndpoint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const fetchEndpoint = useCallback(async () => {
    if (!endpointId) return;
    
    setLoading(true);
    setError('');
    try {
      const response = await getEndpointDetails(endpointId);
      setEndpoint(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch endpoint');
    } finally {
      setLoading(false);
    }
  }, [endpointId]);

  const updateConfig = useCallback(async (config) => {
    setLoading(true);
    setError('');
    try {
      const response = await updateEndpointConfig(endpointId, config);
      setEndpoint(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update configuration');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpointId]);

  const testRequest = useCallback(async (variables = {}) => {
    setTesting(true);
    setError('');
    try {
      const response = await testEndpoint(endpointId, variables);
      setTestResult(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to test endpoint');
      throw err;
    } finally {
      setTesting(false);
    }
  }, [endpointId]);

  const resetConfig = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await resetEndpointConfig(endpointId);
      setEndpoint(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset configuration');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpointId]);

  return {
    endpoint,
    loading,
    error,
    testResult,
    testing,
    fetchEndpoint,
    updateConfig,
    testRequest,
    resetConfig,
    setTestResult,
  };
};
