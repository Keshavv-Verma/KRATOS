import api from './api';

export const getProjectEndpoints = async (projectId, params = {}) => {
  const response = await api.get(`/projects/${projectId}/endpoints`, { params });
  return response.data;
};

export const getEndpointById = async (endpointId) => {
  const response = await api.get(`/endpoints/${endpointId}`);
  return response.data;
};
