import {
  bulkToggleEndpointMonitoringService,
  getEndpointsSummaryService,
} from '../services/bulkEndpointOperations.service.js';

/**
 * Bulk enable/disable endpoint monitoring
 */
export const bulkToggleEndpointMonitoring = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { enabled } = req.body;
    const userId = req.user._id;
    console.log('bulkToggleEndpointMonitoring called:', { projectId, userId, enabled, user: req.user });
    
    const filters = {
      method: req.query.method,
      tag: req.query.tag,
      search: req.query.search,
    };

    const result = await bulkToggleEndpointMonitoringService(projectId, userId, enabled, filters);

    res.status(200).json({
      success: true,
      message: enabled 
        ? `${result.count} endpoint(s) enabled for monitoring`
        : `${result.count} endpoint(s) disabled from monitoring`,
      data: result,
    });
  } catch (error) {
    console.error('bulkToggleEndpointMonitoring error:', error);
    res.status(error.message === 'Access denied' ? 403 : 400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get endpoints summary for bulk operations
 */
export const getEndpointsSummary = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user._id;
    const filters = {
      method: req.query.method,
      tag: req.query.tag,
      search: req.query.search,
    };

    const summary = await getEndpointsSummaryService(projectId, userId, filters);

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(error.message === 'Access denied' ? 403 : 404).json({
      success: false,
      message: error.message,
    });
  }
};
