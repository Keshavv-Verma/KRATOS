import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { validateCreateProject, validateUpdateProject } from '../validations/projectValidation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All project routes require authentication
router.use(authenticate);

router.post('/', validateCreateProject, createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.patch('/:id', validateUpdateProject, updateProject);
router.delete('/:id', deleteProject);

export default router;
