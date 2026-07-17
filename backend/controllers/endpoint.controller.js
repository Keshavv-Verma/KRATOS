import {
  getProjectEndpointsService,
  getEndpointByIdService,
} from '../services/endpoint.service.js';

const getErrorStatus = (error) => error.statusCode || 500;

export const getProjectEndpoints = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;
    const { search, method, tag, sortBy, sortOrder } = req.query;

    const result = await getProjectEndpointsService(id, ownerId, {
      search,
      method,
      tag,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      success: true,
      message: 'Endpoints fetched successfully',
      data: result,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEndpointById = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const endpoint = await getEndpointByIdService(id, ownerId);

    res.status(200).json({
      success: true,
      message: 'Endpoint fetched successfully',
      data: endpoint,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.message,
    });
  }
};
