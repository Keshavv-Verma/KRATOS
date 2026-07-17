import Endpoint from '../models/Endpoint.js';
import AppError from '../utils/AppError.js';
import { getOwnedProjectOrThrow } from './projectService.js';
import { formatEndpoint } from './specification.service.js';
import mongoose from 'mongoose';

/**
 * List endpoints for a project with optional search, method/tag filters, and sorting.
 */
export const getProjectEndpointsService = async (projectId, ownerId, options = {}) => {
  await getOwnedProjectOrThrow(projectId, ownerId);

  const {
    search = '',
    method = '',
    tag = '',
    sortBy = 'path',
    sortOrder = 'asc',
  } = options;

  const query = { projectId };

  if (method) {
    query.method = method.toUpperCase();
  }

  if (tag) {
    query.tags = tag;
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    query.$or = [
      { path: regex },
      { summary: regex },
      { operationId: regex },
    ];
  }

  const sortFieldMap = {
    method: 'method',
    path: 'path',
    name: 'summary',
    summary: 'summary',
    operationId: 'operationId',
  };

  const sortField = sortFieldMap[sortBy] || 'path';
  const sortDirection = sortOrder === 'desc' ? -1 : 1;

  const endpoints = await Endpoint.find(query)
    .sort({ [sortField]: sortDirection, path: 1, method: 1 })
    .lean();

  return {
    endpoints: endpoints.map(formatEndpoint),
    total: endpoints.length,
  };
};

/**
 * Get a single endpoint by ID, verifying the parent project belongs to the user.
 */
export const getEndpointByIdService = async (endpointId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(endpointId)) {
    throw new AppError('Endpoint not found', 404);
  }

  const endpoint = await Endpoint.findById(endpointId);
  if (!endpoint) {
    throw new AppError('Endpoint not found', 404);
  }

  // Ownership via parent project
  await getOwnedProjectOrThrow(endpoint.projectId, ownerId);

  return formatEndpoint(endpoint);
};
