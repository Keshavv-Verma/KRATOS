import {
  getProjectVariablesService,
  addProjectVariableService,
  updateProjectVariableService,
  deleteProjectVariableService,
} from '../services/projectVariables.service.js';
import { maskProjectVariables } from '../utils/credentialMasker.js';

/**
 * Get project variables
 */
export const getProjectVariables = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user._id;

    const variables = await getProjectVariablesService(projectId, userId);

    // Mask sensitive data before sending response
    const maskedVariables = maskProjectVariables(variables);

    res.status(200).json({
      success: true,
      data: maskedVariables,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Add project variable
 */
export const addProjectVariable = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user._id;
    const variableData = req.body;

    const project = await addProjectVariableService(projectId, userId, variableData);

    res.status(201).json({
      success: true,
      message: 'Variable added successfully',
      data: project.variables,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Update project variable
 */
export const updateProjectVariable = async (req, res) => {
  try {
    const { projectId, variableName } = req.params;
    const userId = req.user._id;
    const variableData = req.body;

    const project = await updateProjectVariableService(projectId, userId, variableName, variableData);

    res.status(200).json({
      success: true,
      message: 'Variable updated successfully',
      data: project.variables,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Delete project variable
 */
export const deleteProjectVariable = async (req, res) => {
  try {
    const { projectId, variableName } = req.params;
    const userId = req.user._id;

    const project = await deleteProjectVariableService(projectId, userId, variableName);

    res.status(200).json({
      success: true,
      message: 'Variable deleted successfully',
      data: project.variables,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};
