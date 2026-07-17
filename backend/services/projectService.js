import Project from '../models/Project.js';
import Endpoint from '../models/Endpoint.js';
import AppError from '../utils/AppError.js';
import mongoose from 'mongoose';

const formatProject = (project) => ({
  id: project._id,
  name: project.name,
  description: project.description,
  baseUrl: project.baseUrl,
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

const assertValidObjectId = (projectId) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError('Project not found', 404);
  }
};

export const getOwnedProjectOrThrow = async (projectId, ownerId) => {
  assertValidObjectId(projectId);

  const project = await Project.findById(projectId);

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (project.owner.toString() !== ownerId.toString()) {
    throw new AppError('You do not have permission to access this project', 403);
  }

  return project;
};

export const createProjectService = async (ownerId, projectData) => {
  try {
    const project = await Project.create({
      owner: ownerId,
      ...projectData,
    });

    return formatProject(project);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A project with this name already exists', 400);
    }
    throw error;
  }
};

export const getProjectsService = async (ownerId, searchQuery = '') => {
  const query = { owner: ownerId };

  if (searchQuery) {
    query.name = { $regex: searchQuery, $options: 'i' };
  }

  const projects = await Project.find(query)
    .sort({ createdAt: -1 })
    .lean();

  return projects.map(formatProject);
};

export const getProjectByIdService = async (projectId, ownerId) => {
  const project = await getOwnedProjectOrThrow(projectId, ownerId);
  return formatProject(project);
};

export const updateProjectService = async (projectId, ownerId, updateData) => {
  await getOwnedProjectOrThrow(projectId, ownerId);

  try {
    const project = await Project.findOneAndUpdate(
      { _id: projectId, owner: ownerId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    return formatProject(project);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A project with this name already exists', 400);
    }
    throw error;
  }
};

export const deleteProjectService = async (projectId, ownerId) => {
  await getOwnedProjectOrThrow(projectId, ownerId);

  const project = await Project.findOneAndDelete({
    _id: projectId,
    owner: ownerId,
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Cascade delete discovered endpoints
  await Endpoint.deleteMany({ projectId });

  return { message: 'Project deleted successfully' };
};
