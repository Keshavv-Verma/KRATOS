import api from './api';

export const getProjectVariables = async (projectId) => {
  const response = await api.get(`/variables/${projectId}`);
  return response.data;
};

export const addProjectVariable = async (projectId, variableData) => {
  const response = await api.post(`/variables/${projectId}`, variableData);
  return response.data;
};

export const updateProjectVariable = async (projectId, variableName, variableData) => {
  const response = await api.put(`/variables/${projectId}/${variableName}`, variableData);
  return response.data;
};

export const deleteProjectVariable = async (projectId, variableName) => {
  const response = await api.delete(`/variables/${projectId}/${variableName}`);
  return response.data;
};
