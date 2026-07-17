import Project from '../models/Project.js';

export const createProjectService = async (ownerId, projectData) => {
  const project = await Project.create({
    owner: ownerId,
    ...projectData,
  });

  return {
    id: project._id,
    name: project.name,
    description: project.description,
    baseUrl: project.baseUrl,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
};

export const getProjectsService = async (ownerId, searchQuery = '') => {
  const query = { owner: ownerId };
  
  if (searchQuery) {
    query.name = { $regex: searchQuery, $options: 'i' };
  }

  const projects = await Project.find(query)
    .sort({ createdAt: -1 })
    .lean();

  return projects.map(project => ({
    id: project._id,
    name: project.name,
    description: project.description,
    baseUrl: project.baseUrl,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  }));
};

export const getProjectByIdService = async (projectId, ownerId) => {
  const project = await Project.findOne({
    _id: projectId,
    owner: ownerId,
  }).lean();

  if (!project) {
    throw new Error('Project not found');
  }

  return {
    id: project._id,
    name: project.name,
    description: project.description,
    baseUrl: project.baseUrl,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
};

export const updateProjectService = async (projectId, ownerId, updateData) => {
  const project = await Project.findOneAndUpdate(
    { _id: projectId, owner: ownerId },
    updateData,
    { new: true, runValidators: true }
  );

  if (!project) {
    throw new Error('Project not found');
  }

  return {
    id: project._id,
    name: project.name,
    description: project.description,
    baseUrl: project.baseUrl,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
};

export const deleteProjectService = async (projectId, ownerId) => {
  const project = await Project.findOneAndDelete({
    _id: projectId,
    owner: ownerId,
  });

  if (!project) {
    throw new Error('Project not found');
  }

  return { message: 'Project deleted successfully' };
};
