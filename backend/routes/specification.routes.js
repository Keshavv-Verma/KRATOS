import express from 'express';
import { uploadSpecification, deleteSpecification } from '../controllers/specification.controller.js';
import { getProjectEndpoints } from '../controllers/endpoint.controller.js';
import { authenticate } from '../middleware/auth.js';
import { uploadSpecification as uploadMiddleware, handleMulterError } from '../middleware/upload.js';

const router = express.Router({ mergeParams: true });

router.use(authenticate);

// POST /projects/:id/specification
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

// DELETE /projects/:id/specification
router.delete('/:id/specification', deleteSpecification);

// GET /projects/:id/endpoints
router.get('/:id/endpoints', getProjectEndpoints);

export default router;
