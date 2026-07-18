import api from './api';

export const uploadSpecification = async (projectId, file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('specification', file);

  const response = await api.post(`/projects/${projectId}/specification`, formData, {
    onUploadProgress,
  });

  return response.data;
};

export const deleteSpecification = async (projectId) => {
  const response = await api.delete(`/projects/${projectId}/specification`);
  return response.data;
};

export const getProbableEndpoints = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/endpoints/probable`);
  return response.data;
};

export const reviewProbableEndpoint = async (projectId, endpointId, action) => {
  const response = await api.post(`/projects/${projectId}/endpoints/${endpointId}/review`, {
    action,
  });
  return response.data;
};
