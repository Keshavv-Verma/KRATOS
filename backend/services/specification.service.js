import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';
import AppError from '../utils/AppError.js';
import { getOwnedProjectOrThrow } from './projectService.js';
import { parseOpenApiSpecification } from './openapiParser.service.js';

const ALLOWED_EXTENSIONS = ['.json', '.yaml', '.yml'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const assertValidSpecFile = (file) => {
  if (!file) {
    throw new AppError('No specification file uploaded', 400);
  }

  if (file.size === 0) {
    throw new AppError('Uploaded file is empty', 400);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new AppError('File is too large. Maximum size is 5MB', 400);
  }

  const filename = file.originalname || '';
  const lower = filename.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));

  if (!hasValidExt) {
    throw new AppError(
      'Unsupported file type. Please upload a .json, .yaml, or .yml file',
      400
    );
  }
};

const formatEndpoint = (endpoint) => ({
  id: endpoint._id,
  projectId: endpoint.projectId,
  method: endpoint.method,
  path: endpoint.path,
  summary: endpoint.summary,
  description: endpoint.description,
  operationId: endpoint.operationId,
  tags: endpoint.tags,
  parameters: endpoint.parameters,
  requestBody: endpoint.requestBody,
  responses: endpoint.responses,
  security: endpoint.security,
  deprecated: endpoint.deprecated,
  createdAt: endpoint.createdAt,
  updatedAt: endpoint.updatedAt,
});

/**
 * Upload & sync specification endpoints for a project.
 * Upserts by (projectId, method, path) and removes stale endpoints.
 */
export const uploadSpecificationService = async (projectId, ownerId, file) => {
  await getOwnedProjectOrThrow(projectId, ownerId);
  assertValidSpecFile(file);

  const { info, endpoints, endpointCount } = await parseOpenApiSpecification(
    file.buffer,
    file.originalname
  );

  if (endpointCount === 0) {
    throw new AppError(
      'No API endpoints found in the specification. Ensure the document contains paths.',
      400
    );
  }

  const keepKeys = new Set(endpoints.map((e) => `${e.method}:${e.path}`));
  const upsertedIds = [];

  for (const endpointData of endpoints) {
    const endpoint = await Endpoint.findOneAndUpdate(
      {
        projectId,
        method: endpointData.method,
        path: endpointData.path,
      },
      {
        $set: {
          ...endpointData,
          projectId,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    );
    upsertedIds.push(endpoint._id);
  }

  // Remove endpoints that no longer exist in the uploaded specification
  const existing = await Endpoint.find({ projectId }).select('method path _id').lean();
  const toDelete = existing
    .filter((e) => !keepKeys.has(`${e.method}:${e.path}`))
    .map((e) => e._id);

  if (toDelete.length > 0) {
    await Endpoint.deleteMany({ _id: { $in: toDelete }, projectId });
  }

  await Project.findByIdAndUpdate(projectId, {
    endpoints: upsertedIds,
  });

  const saved = await Endpoint.find({ projectId }).sort({ path: 1, method: 1 });

  return {
    info,
    summary: {
      total: saved.length,
      createdOrUpdated: upsertedIds.length,
      removed: toDelete.length,
    },
    endpoints: saved.map(formatEndpoint),
  };
};

/**
 * Delete all discovered endpoints for a project (clear uploaded specification).
 */
export const deleteSpecificationService = async (projectId, ownerId) => {
  await getOwnedProjectOrThrow(projectId, ownerId);

  const result = await Endpoint.deleteMany({ projectId });
  await Project.findByIdAndUpdate(projectId, { endpoints: [] });

  return {
    message: 'Specification and discovered endpoints deleted successfully',
    deletedCount: result.deletedCount,
  };
};

export { formatEndpoint };
