import api from './api';

export const getEndpointDetails = async (id) => {
  const response = await api.get(`/endpoints/${id}`);
  return response.data;
};

export const updateEndpointConfig = async (id, config) => {
  const response = await api.put(`/endpoints/${id}/config`, config);
  return response.data;
};

export const testEndpoint = async (id, variables = {}) => {
  const response = await api.post(`/endpoints/${id}/test`, { variables });
  return response.data;
};

export const resetEndpointConfig = async (id) => {
  const response = await api.post(`/endpoints/${id}/reset`);
  return response.data;
};
