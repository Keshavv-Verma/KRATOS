import express from 'express';
import {
  enableMonitoring,
  disableMonitoring,
  updateMonitoringConfig,
  getMonitoringStatus,
  getMonitoringHistory,
} from '../controllers/monitoring.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/:endpointId/enable', enableMonitoring);
router.post('/:endpointId/disable', disableMonitoring);
router.put('/:endpointId/config', updateMonitoringConfig);
router.get('/:endpointId/status', getMonitoringStatus);
router.get('/:endpointId/history', getMonitoringHistory);

export default router;
