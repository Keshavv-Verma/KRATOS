import { useState, useEffect, useCallback } from 'react';
import { getProjectEndpoints, getEndpointById } from '../services/endpointApi';
import { deleteSpecification } from '../services/specificationApi';

export const useEndpoints = (projectId, filters = {}) => {
  const [endpoints, setEndpoints] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { search = '', method = '', tag = '', sortBy = 'path', sortOrder = 'asc' } = filters;

  const fetchEndpoints = useCallback(async ({ silent = false } = {}) => {
    if (!projectId) return;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const response = await getProjectEndpoints(projectId, {
        search: search || undefined,
        method: method || undefined,
        tag: tag || undefined,
        sortBy,
        sortOrder,
      });
      setEndpoints(response.data.endpoints);
      setTotal(response.data.total);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch endpoints';
      if (!silent) {
        setError(message);
        setEndpoints([]);
        setTotal(0);
      }
      throw err;
    } finally {
      if (!silent) setLoading(false);
    }
  }, [projectId, search, method, tag, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEndpoints().catch(() => {});
    }, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchEndpoints, search]);

  const clearSpecification = async () => {
    const response = await deleteSpecification(projectId);
    await fetchEndpoints();
    return response;
  };

  return {
    endpoints,
    total,
    loading,
    error,
    setError,
    fetchEndpoints,
    clearSpecification,
  };
};

export const useEndpoint = (endpointId) => {
  const [endpoint, setEndpoint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchEndpoint = useCallback(async () => {
    if (!endpointId) return;
    setLoading(true);
    setError('');
    try {
      const response = await getEndpointById(endpointId);
      setEndpoint(response.data);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch endpoint';
      setError(message);
      setEndpoint(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpointId]);

  useEffect(() => {
    if (endpointId) {
      fetchEndpoint().catch(() => {});
    } else {
      setEndpoint(null);
    }
  }, [endpointId, fetchEndpoint]);

  return { endpoint, loading, error, fetchEndpoint };
};
