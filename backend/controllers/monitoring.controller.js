import {
  enableMonitoringService,
  disableMonitoringService,
  updateMonitoringConfigService,
  getMonitoringStatusService,
  getMonitoringHistoryService,
} from '../services/monitoring.service.js';

/**
 * Enable monitoring for an endpoint
 * POST /api/monitoring/:endpointId/enable
 */
export const enableMonitoring = async (req, res, next) => {
  try {
    const { endpointId } = req.params;
    const data = await enableMonitoringService(endpointId, req.user._id, req.body || {});

    res.status(200).json({
      success: true,
      message: 'Monitoring enabled',
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Disable monitoring for an endpoint
 * POST /api/monitoring/:endpointId/disable
 */
export const disableMonitoring = async (req, res, next) => {
  try {
    const { endpointId } = req.params;
    const data = await disableMonitoringService(endpointId, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Monitoring disabled',
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update monitoring configuration
 * PUT /api/monitoring/:endpointId/config
 */
export const updateMonitoringConfig = async (req, res, next) => {
  try {
    const { endpointId } = req.params;
    const data = await updateMonitoringConfigService(endpointId, req.user._id, req.body || {});

    res.status(200).json({
      success: true,
      message: 'Monitoring configuration updated',
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get latest monitoring status + config
 * GET /api/monitoring/:endpointId/status
 */
export const getMonitoringStatus = async (req, res, next) => {
  try {
    const { endpointId } = req.params;
    const data = await getMonitoringStatusService(endpointId, req.user._id);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get paginated monitoring history
 * GET /api/monitoring/:endpointId/history?page=1&limit=20
 */
export const getMonitoringHistory = async (req, res, next) => {
  try {
    const { endpointId } = req.params;
    const { page, limit } = req.query;
    const data = await getMonitoringHistoryService(endpointId, req.user._id, { page, limit });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};
