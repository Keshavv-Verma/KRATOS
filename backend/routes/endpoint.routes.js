import express from 'express';
import { getEndpointById } from '../controllers/endpoint.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// GET /endpoints/:id
router.get('/:id', getEndpointById);

export default router;
