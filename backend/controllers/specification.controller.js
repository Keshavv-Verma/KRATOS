import {
  uploadSpecificationService,
  deleteSpecificationService,
} from '../services/specification.service.js';

const getErrorStatus = (error) => error.statusCode || 500;

export const uploadSpecification = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const result = await uploadSpecificationService(id, ownerId, req.file);

    res.status(200).json({
      success: true,
      message: `Specification uploaded successfully. Discovered ${result.summary.total} endpoint(s).`,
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
