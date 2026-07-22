import api from './api';

export const enableMonitoring = async (endpointId, config = {}) => {
  const response = await api.post(`/monitoring/${endpointId}/enable`, config);
  return response.data;
};

export const disableMonitoring = async (endpointId) => {
  const response = await api.post(`/monitoring/${endpointId}/disable`);
  return response.data;
};

export const updateMonitoringConfig = async (endpointId, config) => {
  const response = await api.put(`/monitoring/${endpointId}/config`, config);
  return response.data;
};

export const getMonitoringStatus = async (endpointId) => {
  const response = await api.get(`/monitoring/${endpointId}/status`);
  return response.data;
};

export const getMonitoringHistory = async (endpointId, { page = 1, limit = 20 } = {}) => {
  const response = await api.get(`/monitoring/${endpointId}/history`, {
    params: { page, limit },
  });
  return response.data;
};
