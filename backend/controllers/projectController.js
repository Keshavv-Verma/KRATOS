import {
  createProjectService,
  getProjectsService,
  getProjectByIdService,
  updateProjectService,
  deleteProjectService,
} from '../services/projectService.js';

const getErrorStatus = (error) => error.statusCode || 500;

export const createProject = async (req, res) => {
  try {
    const { name, description, baseUrl } = req.body;
    const ownerId = req.user._id;

    const project = await createProjectService(ownerId, {
      name,
      description,
      baseUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProjects = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const { search } = req.query;

    const projects = await getProjectsService(ownerId, search);

    res.status(200).json({
      success: true,
      message: 'Projects fetched successfully',
      data: { projects },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
    });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const project = await getProjectByIdService(id, ownerId);

    res.status(200).json({
      success: true,
      message: 'Project fetched successfully',
      data: project,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;
    const { name, description, baseUrl } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (baseUrl !== undefined) updateData.baseUrl = baseUrl;

    const project = await updateProjectService(id, ownerId, updateData);

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const result = await deleteProjectService(id, ownerId);

    res.status(200).json({
      success: true,
      message: result.message,
      data: null,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};
