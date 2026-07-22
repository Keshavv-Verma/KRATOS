import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';
import MonitoringResult from '../models/MonitoringResult.js';
import { executeRequest } from './requestExecutor.service.js';
import AppError from '../utils/AppError.js';
import mongoose from 'mongoose';

const ALLOWED_INTERVALS = [60, 300, 900, 1800, 3600];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Build a flat { name: value } map from project variables.
 */
const projectVariablesToMap = (variables = []) => {
  const map = {};
  for (const variable of variables) {
    if (variable?.name) {
      map[variable.name] = variable.value ?? '';
    }
  }
  return map;
};

/**
 * Format monitoring config for API responses.
 */
export const formatMonitoringConfig = (config = {}) => ({
  enabled: Boolean(config.enabled),
  interval: config.interval ?? 300,
  timeout: config.timeout ?? 30000,
  retryCount: config.retryCount ?? 0,
  retryDelay: config.retryDelay ?? 1000,
  expectedStatusCodes: Array.isArray(config.expectedStatusCodes) && config.expectedStatusCodes.length > 0
    ? config.expectedStatusCodes
    : [200],
  followRedirects: config.followRedirects !== false,
});

/**
 * Format lightweight monitoring status summary for API responses.
 */
export const formatMonitoringStatus = (status = {}) => ({
  currentStatus: status.currentStatus || 'unknown',
  lastCheckedAt: status.lastCheckedAt || null,
  lastResponseTime: status.lastResponseTime ?? null,
  lastSuccessAt: status.lastSuccessAt || null,
  lastFailureAt: status.lastFailureAt || null,
  consecutiveFailures: status.consecutiveFailures ?? 0,
  consecutiveSuccesses: status.consecutiveSuccesses ?? 0,
  nextCheckAt: status.nextCheckAt || null,
});

/**
 * Format a monitoring history record.
 */
export const formatMonitoringResult = (result) => ({
  id: result._id,
  endpointId: result.endpointId,
  projectId: result.projectId,
  timestamp: result.timestamp,
  statusCode: result.statusCode,
  success: result.success,
  responseTime: result.responseTime,
  errorMessage: result.errorMessage || null,
  responseSize: result.responseSize ?? 0,
  attemptNumber: result.attemptNumber ?? 1,
});

/**
 * Verify endpoint ownership and return { endpoint, project }.
 */
const getOwnedEndpointOrThrow = async (endpointId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(endpointId)) {
    throw new AppError('Endpoint not found', 404);
  }

  const endpoint = await Endpoint.findById(endpointId);
  if (!endpoint) {
    throw new AppError('Endpoint not found', 404);
  }

  const project = await Project.findById(endpoint.projectId);
  if (!project || project.owner.toString() !== userId.toString()) {
    throw new AppError('Access denied', 403);
  }

  return { endpoint, project };
};

/**
 * Validate and normalize monitoring config payload.
 */
const normalizeMonitoringConfig = (input = {}, existing = {}) => {
  const current = formatMonitoringConfig(existing);
  const next = { ...current };

  if (input.enabled !== undefined) {
    next.enabled = Boolean(input.enabled);
  }

  if (input.interval !== undefined) {
    const interval = Number(input.interval);
    if (!ALLOWED_INTERVALS.includes(interval)) {
      throw new AppError(
        `Invalid interval. Allowed values: ${ALLOWED_INTERVALS.join(', ')} seconds`,
        400
      );
    }
    next.interval = interval;
  }

  if (input.timeout !== undefined) {
    const timeout = Number(input.timeout);
    if (Number.isNaN(timeout) || timeout < 1000 || timeout > 300000) {
      throw new AppError('Timeout must be between 1000 and 300000 ms', 400);
    }
    next.timeout = timeout;
  }

  if (input.retryCount !== undefined) {
    const retryCount = Number(input.retryCount);
    if (Number.isNaN(retryCount) || retryCount < 0 || retryCount > 5) {
      throw new AppError('Retry count must be between 0 and 5', 400);
    }
    next.retryCount = retryCount;
  }

  if (input.retryDelay !== undefined) {
    const retryDelay = Number(input.retryDelay);
    if (Number.isNaN(retryDelay) || retryDelay < 0 || retryDelay > 60000) {
      throw new AppError('Retry delay must be between 0 and 60000 ms', 400);
    }
    next.retryDelay = retryDelay;
  }

  if (input.expectedStatusCodes !== undefined) {
    let codes = input.expectedStatusCodes;
    if (typeof codes === 'string') {
      codes = codes.split(',').map((c) => c.trim()).filter(Boolean);
    }
    if (!Array.isArray(codes) || codes.length === 0) {
      throw new AppError('At least one expected status code is required', 400);
    }
    next.expectedStatusCodes = codes.map((c) => {
      const code = Number(c);
      if (Number.isNaN(code) || code < 100 || code > 599) {
        throw new AppError(`Invalid status code: ${c}`, 400);
      }
      return code;
    });
  }

  if (input.followRedirects !== undefined) {
    next.followRedirects = Boolean(input.followRedirects);
  }

  return next;
};

/**
 * Enable monitoring for an endpoint.
 */
export const enableMonitoringService = async (endpointId, userId, config = {}) => {
  const { endpoint } = await getOwnedEndpointOrThrow(endpointId, userId);

  const monitoringConfig = normalizeMonitoringConfig(
    { ...config, enabled: true },
    endpoint.monitoringConfig
  );

  const monitoringStatus = {
    ...formatMonitoringStatus(endpoint.monitoringStatus),
    nextCheckAt: new Date(), // schedule immediately
  };

  // Use $set so nested monitoringConfig.interval always persists
  const updated = await Endpoint.findByIdAndUpdate(
    endpointId,
    { $set: { monitoringConfig, monitoringStatus } },
    { new: true, runValidators: true }
  );

  return {
    monitoringConfig: formatMonitoringConfig(updated.monitoringConfig),
    monitoringStatus: formatMonitoringStatus(updated.monitoringStatus),
  };
};

/**
 * Disable monitoring for an endpoint.
 */
export const disableMonitoringService = async (endpointId, userId) => {
  await getOwnedEndpointOrThrow(endpointId, userId);

  const updated = await Endpoint.findByIdAndUpdate(
    endpointId,
    {
      $set: {
        'monitoringConfig.enabled': false,
        'monitoringStatus.nextCheckAt': null,
      },
    },
    { new: true, runValidators: true }
  );

  return {
    monitoringConfig: formatMonitoringConfig(updated.monitoringConfig),
    monitoringStatus: formatMonitoringStatus(updated.monitoringStatus),
  };
};

/**
 * Compute the next check time after an interval change.
 * Uses lastCheckedAt + new interval, or now if that time is already past.
 */
const computeNextCheckAt = (monitoringStatus, intervalSeconds) => {
  const now = new Date();
  const lastCheckedAt = monitoringStatus?.lastCheckedAt;

  if (!lastCheckedAt) return now;

  const candidate = new Date(
    new Date(lastCheckedAt).getTime() + intervalSeconds * 1000
  );
  return candidate <= now ? now : candidate;
};

/**
 * Update monitoring configuration (does not require enable).
 */
export const updateMonitoringConfigService = async (endpointId, userId, config = {}) => {
  const { endpoint } = await getOwnedEndpointOrThrow(endpointId, userId);

  const wasEnabled = Boolean(endpoint.monitoringConfig?.enabled);
  const previousInterval = endpoint.monitoringConfig?.interval ?? 300;
  const monitoringConfig = normalizeMonitoringConfig(config, endpoint.monitoringConfig);

  let monitoringStatus = formatMonitoringStatus(endpoint.monitoringStatus);

  if (monitoringConfig.enabled && !wasEnabled) {
    // Newly enabled — check ASAP
    monitoringStatus = { ...monitoringStatus, nextCheckAt: new Date() };
  } else if (!monitoringConfig.enabled) {
    monitoringStatus = { ...monitoringStatus, nextCheckAt: null };
  } else if (monitoringConfig.interval !== previousInterval) {
    // Interval changed while enabled — reschedule with the new cadence
    monitoringStatus = {
      ...monitoringStatus,
      nextCheckAt: computeNextCheckAt(monitoringStatus, monitoringConfig.interval),
    };
  }

  const updated = await Endpoint.findByIdAndUpdate(
    endpointId,
    { $set: { monitoringConfig, monitoringStatus } },
    { new: true, runValidators: true }
  );

  return {
    monitoringConfig: formatMonitoringConfig(updated.monitoringConfig),
    monitoringStatus: formatMonitoringStatus(updated.monitoringStatus),
  };
};

/**
 * Get monitoring configuration + latest status.
 */
export const getMonitoringStatusService = async (endpointId, userId) => {
  const { endpoint } = await getOwnedEndpointOrThrow(endpointId, userId);

  return {
    endpointId: endpoint._id,
    monitoringConfig: formatMonitoringConfig(endpoint.monitoringConfig),
    monitoringStatus: formatMonitoringStatus(endpoint.monitoringStatus),
  };
};

/**
 * Get paginated monitoring history for an endpoint.
 */
export const getMonitoringHistoryService = async (endpointId, userId, options = {}) => {
  await getOwnedEndpointOrThrow(endpointId, userId);

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const [results, total] = await Promise.all([
    MonitoringResult.find({ endpointId })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    MonitoringResult.countDocuments({ endpointId }),
  ]);

  return {
    results: results.map(formatMonitoringResult),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      hasMore: skip + results.length < total,
    },
  };
};

/**
 * Determine whether a response matches expected status codes.
 */
const isCheckSuccessful = (response, expectedStatusCodes) => {
  if (!response || response.status === 0) return false;
  const codes = expectedStatusCodes?.length ? expectedStatusCodes : [200];
  return codes.includes(response.status);
};

/**
 * Execute a monitoring check for an endpoint (with retries).
 * Designed to be callable from the in-process scheduler OR a future queue worker.
 *
 * @param {string|ObjectId} endpointId
 * @returns {Object|null} result summary, or null if skipped
 */
export const runEndpointCheck = async (endpointId) => {
  const endpoint = await Endpoint.findById(endpointId);
  if (!endpoint) {
    console.warn(`[monitoring] Endpoint ${endpointId} not found, skipping`);
    return null;
  }

  if (!endpoint.monitoringConfig?.enabled) {
    return null;
  }

  const project = await Project.findById(endpoint.projectId);
  if (!project) {
    console.warn(`[monitoring] Project missing for endpoint ${endpointId}, skipping`);
    return null;
  }

  const config = formatMonitoringConfig(endpoint.monitoringConfig);
  const variables = projectVariablesToMap(project.variables);
  const maxAttempts = 1 + (config.retryCount || 0);

  let lastResponse = null;
  let attemptNumber = 1;
  let success = false;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    attemptNumber = attempt;

    try {
      lastResponse = await executeRequest(endpoint, project.baseUrl, variables, {
        timeout: config.timeout,
        followRedirects: config.followRedirects,
      });
    } catch (err) {
      // executeRequest should not throw, but guard anyway
      console.error(`[monitoring] Unexpected executor error for ${endpointId}:`, err.message);
      lastResponse = {
        success: false,
        status: 0,
        responseTime: 0,
        size: 0,
        error: 'Internal execution error',
      };
    }

    success = isCheckSuccessful(lastResponse, config.expectedStatusCodes);

    if (success) break;

    if (attempt < maxAttempts && config.retryDelay > 0) {
      await sleep(config.retryDelay);
    }
  }

  const now = new Date();
  const statusCode = lastResponse?.status ?? 0;
  const responseTime = lastResponse?.responseTime ?? 0;
  const responseSize = lastResponse?.size ?? 0;
  const errorMessage = success
    ? null
    : (lastResponse?.error
      || (statusCode
        ? `Unexpected status code ${statusCode}`
        : 'Request failed'));

  // Persist history record (never store response body / credentials)
  const result = await MonitoringResult.create({
    endpointId: endpoint._id,
    projectId: endpoint.projectId,
    timestamp: now,
    statusCode,
    success,
    responseTime,
    errorMessage,
    responseSize,
    attemptNumber,
  });

  // Update lightweight status summary — always use the persisted interval
  const intervalSeconds = Number(endpoint.monitoringConfig?.interval) || 300;
  const prev = formatMonitoringStatus(endpoint.monitoringStatus);
  const nextStatus = {
    currentStatus: success ? 'up' : 'down',
    lastCheckedAt: now,
    lastResponseTime: responseTime,
    lastSuccessAt: success ? now : prev.lastSuccessAt,
    lastFailureAt: success ? prev.lastFailureAt : now,
    consecutiveFailures: success ? 0 : (prev.consecutiveFailures || 0) + 1,
    consecutiveSuccesses: success ? (prev.consecutiveSuccesses || 0) + 1 : 0,
    nextCheckAt: new Date(now.getTime() + intervalSeconds * 1000),
  };

  await Endpoint.updateOne(
    { _id: endpoint._id },
    {
      $set: {
        monitoringStatus: nextStatus,
      },
    }
  );

  // Keep project-level stub fields roughly in sync
  await Project.updateOne(
    { _id: project._id },
    {
      $set: {
        lastMonitoredAt: now,
        monitoringEnabled: true,
      },
    }
  );

  return {
    result: formatMonitoringResult(result),
    monitoringStatus: nextStatus,
  };
};

/**
 * Find endpoints that are due for a check.
 * Indexed query designed for thousands of endpoints.
 */
export const findDueEndpoints = async (limit = 100) => {
  const now = new Date();

  return Endpoint.find({
    'monitoringConfig.enabled': true,
    $or: [
      { 'monitoringStatus.nextCheckAt': null },
      { 'monitoringStatus.nextCheckAt': { $lte: now } },
      { 'monitoringStatus.nextCheckAt': { $exists: false } },
    ],
  })
    .select('_id monitoringConfig.interval')
    .limit(limit)
    .lean();
};

/**
 * Atomically claim an endpoint for checking to prevent duplicate executions.
 * Advances nextCheckAt with a short lease so other ticks skip it; the real
 * nextCheckAt (based on interval) is written after the check completes.
 */
export const claimEndpointForCheck = async (endpointId) => {
  const now = new Date();
  // Short lease — long enough for a check + retries, short enough for 1-min intervals
  const leaseUntil = new Date(now.getTime() + 30 * 1000);

  const claimed = await Endpoint.findOneAndUpdate(
    {
      _id: endpointId,
      'monitoringConfig.enabled': true,
      $or: [
        { 'monitoringStatus.nextCheckAt': null },
        { 'monitoringStatus.nextCheckAt': { $lte: now } },
        { 'monitoringStatus.nextCheckAt': { $exists: false } },
      ],
    },
    {
      $set: { 'monitoringStatus.nextCheckAt': leaseUntil },
    },
    { new: true }
  ).select('_id');

  return claimed?._id?.toString() || null;
};
