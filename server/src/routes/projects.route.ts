import express from 'express';
import { protect } from '../middleware/auth.middleware';
import {
  makeRevision,
  rollbackToVersion,
  deleteProject,
  getProjectPreview,
  getPublishedProject,
  getProjectById,
  saveProjectCode,
  stopGeneration,
} from '../controllers/project.controller';

const projectRouter = express.Router();

projectRouter.post('/revision/:projectId', protect, makeRevision);
projectRouter.post('/stop/:projectId', protect, stopGeneration);
projectRouter.post('/rollback/:projectId/:versionId', protect, rollbackToVersion);
projectRouter.delete('/:projectId', protect, deleteProject);
projectRouter.get('/preview/:projectId', protect, getProjectPreview);
projectRouter.get('/published', protect, getPublishedProject);
projectRouter.get('/published/:projectId', protect, getProjectById);
projectRouter.post('/save/:projectId', protect, saveProjectCode);

export default projectRouter;
