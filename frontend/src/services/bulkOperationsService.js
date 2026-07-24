import api from './api';

export const bulkToggleEndpointMonitoring = async (projectId, enabled, filters = {}) => {
  const params = new URLSearchParams();
  if (filters.method) params.append('method', filters.method);
  if (filters.tag) params.append('tag', filters.tag);
  if (filters.search) params.append('search', filters.search);

  const response = await api.put(`/bulk/${projectId}/bulk-toggle?${params.toString()}`, { enabled });
  return response.data;
};

export const getEndpointsSummary = async (projectId, filters = {}) => {
  const params = new URLSearchParams();
  if (filters.method) params.append('method', filters.method);
  if (filters.tag) params.append('tag', filters.tag);
  if (filters.search) params.append('search', filters.search);

  const response = await api.get(`/bulk/${projectId}/summary?${params.toString()}`);
  return response.data;
};
