import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';
import AppError from '../utils/AppError.js';
import { getOwnedProjectOrThrow } from './projectService.js';
import { parseUploadedImport } from './importParser.service.js';

const ALLOWED_EXTENSIONS = ['.json', '.yaml', '.yml'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const assertValidSpecFile = (file) => {
  if (!file) {
    throw new AppError(
      'No specification file uploaded. Ensure the form field name is "specification" and the request is multipart/form-data.',
      400
    );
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
  importType: endpoint.importType || 'custom',
  importSource: endpoint.importSource || endpoint.importType || 'json',
  confidenceScore: endpoint.confidenceScore ?? 100,
  status: endpoint.status || 'active',
  // Lightweight monitoring summary for list views (no history)
  monitoringEnabled: Boolean(endpoint.monitoringConfig?.enabled),
  monitoringStatus: {
    currentStatus: endpoint.monitoringStatus?.currentStatus || 'unknown',
    lastCheckedAt: endpoint.monitoringStatus?.lastCheckedAt || null,
    lastResponseTime: endpoint.monitoringStatus?.lastResponseTime ?? null,
    consecutiveFailures: endpoint.monitoringStatus?.consecutiveFailures ?? 0,
    consecutiveSuccesses: endpoint.monitoringStatus?.consecutiveSuccesses ?? 0,
  },
  createdAt: endpoint.createdAt,
  updatedAt: endpoint.updatedAt,
});

const upsertEndpoint = async (projectId, endpointData, status) => {
  const existing = await Endpoint.findOne({
    projectId,
    method: endpointData.method,
    path: endpointData.path,
  });

  const payload = {
    ...endpointData,
    projectId,
    status,
    importSource: endpointData.importSource || 'json',
    importType: endpointData.importSource === 'swagger' ? 'swagger' : 'custom',
    confidenceScore: endpointData.confidenceScore ?? 100,
  };

  // Don't overwrite an active endpoint with a probable candidate
  if (existing && existing.status === 'active' && status === 'probable') {
    return { endpoint: existing, created: false, updated: false, skipped: true };
  }

  const endpoint = await Endpoint.findOneAndUpdate(
    {
      projectId,
      method: endpointData.method,
      path: endpointData.path,
    },
    { $set: payload },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );

  return {
    endpoint,
    created: !existing,
    updated: Boolean(existing),
    skipped: false,
  };
};

/**
 * Upload & import endpoints from OpenAPI/Swagger or any JSON structure.
 */
export const uploadSpecificationService = async (projectId, ownerId, file) => {
  await getOwnedProjectOrThrow(projectId, ownerId);
  assertValidSpecFile(file);

  const parsed = await parseUploadedImport(file.buffer, file.originalname);
  const {
    info,
    endpoints = [],
    probableEndpoints = [],
    importType,
    importSource,
    scanStats = {},
  } = parsed;

  if (endpoints.length === 0 && probableEndpoints.length === 0) {
    throw new AppError(
      'No API endpoints could be detected in the uploaded file.',
      400
    );
  }

  let imported = 0;
  let updated = 0;
  let duplicates = 0;
  const activeIds = [];
  const probableIds = [];

  for (const endpointData of endpoints) {
    const result = await upsertEndpoint(projectId, endpointData, 'active');
    if (result.created) imported += 1;
    else if (result.updated) updated += 1;
    activeIds.push(result.endpoint._id);
  }

  for (const endpointData of probableEndpoints) {
    const result = await upsertEndpoint(projectId, endpointData, 'probable');
    if (!result.skipped) {
      probableIds.push(result.endpoint._id);
      if (result.created) imported += 1;
      else if (result.updated) updated += 1;
    } else {
      duplicates += 1;
    }
  }

  // Remove stale active endpoints that were not in this high-confidence import
  // (only when we imported at least one confirmed endpoint)
  const keepActiveKeys = new Set(endpoints.map((e) => `${e.method}:${e.path}`));
  let removed = 0;
  if (endpoints.length > 0) {
    const existingActive = await Endpoint.find({
      projectId,
      status: { $in: ['active', null, undefined] },
    })
      .select('method path _id status')
      .lean();

    const toDelete = existingActive
      .filter((e) => !keepActiveKeys.has(`${e.method}:${e.path}`))
      .map((e) => e._id);

    if (toDelete.length > 0) {
      const del = await Endpoint.deleteMany({ _id: { $in: toDelete }, projectId });
      removed = del.deletedCount || 0;
    }
  }

  // Replace previous probable set from this import wave
  if (probableEndpoints.length >= 0) {
    const keepProbableKeys = new Set(probableEndpoints.map((e) => `${e.method}:${e.path}`));
    const existingProbable = await Endpoint.find({ projectId, status: 'probable' })
      .select('method path _id')
      .lean();
    const staleProbable = existingProbable
      .filter((e) => !keepProbableKeys.has(`${e.method}:${e.path}`))
      .map((e) => e._id);
    if (staleProbable.length > 0) {
      await Endpoint.deleteMany({ _id: { $in: staleProbable }, projectId });
    }
  }

  const allIds = [...activeIds, ...probableIds];
  await Project.findByIdAndUpdate(projectId, { endpoints: allIds });

  const savedActive = await Endpoint.find({ projectId, status: 'active' }).sort({
    path: 1,
    method: 1,
  });
  const savedProbable = await Endpoint.find({ projectId, status: 'probable' }).sort({
    path: 1,
    method: 1,
  });

  const source =
    importSource === 'swagger' || importType === 'swagger'
      ? 'OpenAPI/Swagger specification'
      : 'JSON file';

  const report = {
    totalObjectsScanned: scanStats.totalObjectsScanned ?? 0,
    endpointCandidates: scanStats.endpointCandidates ?? endpoints.length + probableEndpoints.length,
    imported,
    updated,
    duplicates,
    ignored: scanStats.ignored ?? 0,
    removed,
    probable: savedProbable.length,
  };

  return {
    info,
    importType: importType || 'custom',
    importSource: importSource || 'json',
    sourceLabel: source,
    summary: {
      total: savedActive.length,
      createdOrUpdated: imported + updated,
      removed,
      importType: importType || 'custom',
      importSource: importSource || 'json',
    },
    report,
    endpoints: savedActive.map(formatEndpoint),
    probableEndpoints: savedProbable.map(formatEndpoint),
  };
};

export const deleteSpecificationService = async (projectId, ownerId) => {
  await getOwnedProjectOrThrow(projectId, ownerId);

  const endpoints = await Endpoint.find({ projectId }).select('_id').lean();
  const endpointIds = endpoints.map((e) => e._id);

  if (endpointIds.length > 0) {
    const MonitoringResult = (await import('../models/MonitoringResult.js')).default;
    await MonitoringResult.deleteMany({ endpointId: { $in: endpointIds } });
  }

  const result = await Endpoint.deleteMany({ projectId });
  await Project.findByIdAndUpdate(projectId, { endpoints: [], monitoringEnabled: false, lastMonitoredAt: null });

  return {
    message: 'Imported endpoints deleted successfully',
    deletedCount: result.deletedCount,
  };
};

export const reviewProbableEndpointService = async (projectId, ownerId, endpointId, action) => {
  await getOwnedProjectOrThrow(projectId, ownerId);

  const endpoint = await Endpoint.findOne({ _id: endpointId, projectId });
  if (!endpoint) {
    throw new AppError('Endpoint not found', 404);
  }

  if (endpoint.status !== 'probable') {
    throw new AppError('Only probable endpoints can be reviewed', 400);
  }

  if (action === 'import' || action === 'accept') {
    endpoint.status = 'active';
    endpoint.confidenceScore = Math.max(endpoint.confidenceScore || 0, 101);
    await endpoint.save();
    return {
      message: 'Endpoint imported successfully',
      endpoint: formatEndpoint(endpoint),
    };
  }

  if (action === 'ignore' || action === 'reject') {
    endpoint.status = 'ignored';
    await endpoint.save();
    // Soft-ignore: keep record but hide; or delete — spec says ignore, delete is cleaner for UX
    await Endpoint.deleteOne({ _id: endpoint._id });
    return {
      message: 'Endpoint ignored',
      endpoint: null,
    };
  }

  throw new AppError('Invalid review action. Use "import" or "ignore".', 400);
};

export const getProbableEndpointsService = async (projectId, ownerId) => {
  await getOwnedProjectOrThrow(projectId, ownerId);
  const endpoints = await Endpoint.find({ projectId, status: 'probable' }).sort({
    confidenceScore: -1,
    path: 1,
  });
  return endpoints.map(formatEndpoint);
};

export { formatEndpoint };
