import express from 'express';
import {
  getEndpointDetails,
  updateEndpointConfig,
  testEndpoint,
  resetEndpointConfig,
} from '../controllers/endpointConfiguration.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All endpoint configuration routes require authentication
router.use(authenticate);

router.get('/:id', getEndpointDetails);
router.put('/:id/config', updateEndpointConfig);
router.post('/:id/test', testEndpoint);
router.post('/:id/reset', resetEndpointConfig);

export default router;
