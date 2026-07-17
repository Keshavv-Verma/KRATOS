import {
  createProjectService,
  getProjectsService,
  getProjectByIdService,
  updateProjectService,
  deleteProjectService,
} from '../services/projectService.js';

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
    res.status(400).json({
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
      data: project,
    });
  } catch (error) {
    res.status(404).json({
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

    const project = await updateProjectService(id, ownerId, {
      name,
      description,
      baseUrl,
    });

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    res.status(404).json({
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
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};
