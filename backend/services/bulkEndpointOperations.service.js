import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';

/**
 * Bulk enable/disable endpoints
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {boolean} enabled - Enable or disable
 * @param {Object} filters - Optional filters (method, tag, search)
 * @returns {Object} - Result with count of updated endpoints
 */
export const bulkToggleEndpointMonitoringService = async (projectId, userId, enabled, filters = {}) => {
  console.log('bulkToggleEndpointMonitoringService called:', { projectId, userId, enabled, filters });
  
  // Verify project ownership
  const project = await Project.findById(projectId);
  
  if (!project) {
    console.log('Project not found:', projectId);
    throw new Error('Project not found');
  }

  console.log('Project found, owner:', project.owner.toString(), 'userId:', userId.toString());
  
  if (project.owner.toString() !== userId.toString()) {
    console.log('Access denied - owner mismatch');
    throw new Error('Access denied');
  }

  // Build query
  const query = { projectId };

  // Apply filters
  if (filters.method) {
    query.method = filters.method.toUpperCase();
  }

  if (filters.tag) {
    query.tags = { $in: [filters.tag] };
  }

  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    query.$or = [
      { path: searchRegex },
      { summary: searchRegex },
      { description: searchRegex },
    ];
  }

  // Update matching endpoints
  const result = await Endpoint.updateMany(
    query,
    { 'monitoringConfig.enabled': enabled }
  );

  return {
    success: true,
    count: result.modifiedCount,
    enabled,
  };
};

/**
 * Get endpoints summary for bulk operations
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (for ownership verification)
 * @param {Object} filters - Optional filters (method, tag, search)
 * @returns {Object} - Summary of endpoints
 */
export const getEndpointsSummaryService = async (projectId, userId, filters = {}) => {
  console.log('getEndpointsSummaryService called with:', { projectId, userId, filters });
  
  // Verify project ownership
  const project = await Project.findById(projectId);
  
  if (!project) {
    console.log('Project not found:', projectId);
    throw new Error('Project not found');
  }

  console.log('Project found, owner:', project.owner.toString(), 'userId:', userId.toString());
  
  if (project.owner.toString() !== userId.toString()) {
    console.log('Access denied - owner mismatch');
    throw new Error('Access denied');
  }

  // Build query
  const query = { projectId };

  console.log('Base query:', query);

  // Apply filters
  if (filters.method) {
    query.method = filters.method.toUpperCase();
  }

  if (filters.tag) {
    query.tags = { $in: [filters.tag] };
  }

  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    query.$or = [
      { path: searchRegex },
      { summary: searchRegex },
      { description: searchRegex },
    ];
  }

  console.log('Final query:', query);

  const total = await Endpoint.countDocuments(query);
  console.log('Total endpoints count:', total);
  
  const enabled = await Endpoint.countDocuments({ ...query, 'monitoringConfig.enabled': true });
  console.log('Enabled endpoints count:', enabled);
  
  const disabled = total - enabled;

  const result = {
    total,
    enabled,
    disabled,
  };
  
  console.log('Returning summary:', result);
  return result;
};
