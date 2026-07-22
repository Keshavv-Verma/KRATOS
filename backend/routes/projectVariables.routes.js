import express from 'express';
import {
  getProjectVariables,
  addProjectVariable,
  updateProjectVariable,
  deleteProjectVariable,
} from '../controllers/projectVariables.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All project variables routes require authentication
router.use(authenticate);

router.get('/:projectId', getProjectVariables);
router.post('/:projectId', addProjectVariable);
router.put('/:projectId/:variableName', updateProjectVariable);
router.delete('/:projectId/:variableName', deleteProjectVariable);

export default router;
