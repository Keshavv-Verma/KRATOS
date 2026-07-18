import express from 'express';
import {
  uploadSpecification,
  deleteSpecification,
  getProbableEndpoints,
  reviewProbableEndpoint,
} from '../controllers/specification.controller.js';
import { getProjectEndpoints } from '../controllers/endpoint.controller.js';
import { authenticate } from '../middleware/auth.js';
import { uploadSpecification as uploadMiddleware, handleMulterError } from '../middleware/upload.js';

const router = express.Router({ mergeParams: true });

router.use(authenticate);

router.post(
  '/:id/specification',
  (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) return handleMulterError(err, req, res, next);
      next();
    });
  },
  uploadSpecification
);

router.delete('/:id/specification', deleteSpecification);

router.get('/:id/endpoints', getProjectEndpoints);
router.get('/:id/endpoints/probable', getProbableEndpoints);
router.post('/:id/endpoints/:endpointId/review', reviewProbableEndpoint);

export default router;
