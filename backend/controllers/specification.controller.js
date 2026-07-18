import {
  uploadSpecificationService,
  deleteSpecificationService,
  reviewProbableEndpointService,
  getProbableEndpointsService,
} from '../services/specification.service.js';

const getErrorStatus = (error) => error.statusCode || 500;

export const uploadSpecification = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const result = await uploadSpecificationService(id, ownerId, req.file);
    const importedCount = result.report?.imported ?? result.summary?.total ?? 0;
    const probableCount = result.report?.probable ?? 0;

    let message = `Import complete. ${importedCount} endpoint(s) saved`;
    if (probableCount > 0) {
      message += `, ${probableCount} probable endpoint(s) need review`;
    }
    message += '.';

    res.status(200).json({
      success: true,
      message,
      data: result,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteSpecification = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const result = await deleteSpecificationService(id, ownerId);

    res.status(200).json({
      success: true,
      message: result.message,
      data: { deletedCount: result.deletedCount },
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProbableEndpoints = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;
    const endpoints = await getProbableEndpointsService(id, ownerId);

    res.status(200).json({
      success: true,
      message: 'Probable endpoints fetched successfully',
      data: { endpoints, total: endpoints.length },
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};

export const reviewProbableEndpoint = async (req, res) => {
  try {
    const { id, endpointId } = req.params;
    const ownerId = req.user._id;
    const action = req.body?.action;

    const result = await reviewProbableEndpointService(id, ownerId, endpointId, action);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result.endpoint,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};
