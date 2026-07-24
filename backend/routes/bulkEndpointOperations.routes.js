import express from 'express';
import {
  bulkToggleEndpointMonitoring,
  getEndpointsSummary,
} from '../controllers/bulkEndpointOperations.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All bulk operations routes require authentication
router.use(authenticate);

router.get('/:projectId/summary', getEndpointsSummary);
router.put('/:projectId/bulk-toggle', bulkToggleEndpointMonitoring);

export default router;
