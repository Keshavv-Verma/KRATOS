import Project from '../models/Project.js';

/**
 * Get project variables
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (for ownership verification)
 * @returns {Array} - Project variables
 */
export const getProjectVariablesService = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  
  if (!project) {
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  return project.variables || [];
};

/**
 * Add project variable
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {Object} variableData - Variable data (name, value, description)
 * @returns {Object} - Updated project
 */
export const addProjectVariableService = async (projectId, userId, variableData) => {
  const project = await Project.findById(projectId);
  
  if (!project) {
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  // Check for duplicate variable name
  const existingVariable = project.variables?.find(v => v.name === variableData.name);
  if (existingVariable) {
    throw new Error('Variable with this name already exists');
  }

  if (!project.variables) {
    project.variables = [];
  }

  project.variables.push(variableData);
  await project.save();
  return project;
};

/**
 * Update project variable
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {string} variableName - Variable name
 * @param {Object} variableData - Updated variable data
 * @returns {Object} - Updated project
 */
export const updateProjectVariableService = async (projectId, userId, variableName, variableData) => {
  const project = await Project.findById(projectId);
  
  if (!project) {
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  const variableIndex = project.variables?.findIndex(v => v.name === variableName);
  if (variableIndex === -1) {
    throw new Error('Variable not found');
  }

  // If changing name, check for duplicates
  if (variableData.name && variableData.name !== variableName) {
    const existingVariable = project.variables?.find(v => v.name === variableData.name && v.name !== variableName);
    if (existingVariable) {
      throw new Error('Variable with this name already exists');
    }
  }

  project.variables[variableIndex] = {
    ...project.variables[variableIndex],
    ...variableData,
  };

  await project.save();
  return project;
};

/**
 * Delete project variable
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {string} variableName - Variable name
 * @returns {Object} - Updated project
 */
export const deleteProjectVariableService = async (projectId, userId, variableName) => {
  const project = await Project.findById(projectId);
  
  if (!project) {
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== userId) {
    throw new Error('Access denied');
  }

  const variableIndex = project.variables?.findIndex(v => v.name === variableName);
  if (variableIndex === -1) {
    throw new Error('Variable not found');
  }

  project.variables.splice(variableIndex, 1);
  await project.save();
  return project;
};
