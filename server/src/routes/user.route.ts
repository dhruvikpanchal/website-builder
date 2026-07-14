import express from 'express';
import { protect } from '../middleware/auth.middleware';
import {
  getUserCredits,
  createUserProject,
  getUserProject,
  getAllUserProjects,
  togglePublish,
  purchaseCredits,
  verifyPayment,
} from '../controllers/user.controller';

const userRouter = express.Router();

userRouter.get('/credits', protect, getUserCredits);
userRouter.post('/project', protect, createUserProject);
userRouter.get('/project/:projectId', protect, getUserProject);
userRouter.get('/projects', protect, getAllUserProjects);
userRouter.put('/publish-toggle/:projectId', protect, togglePublish);
userRouter.post('/purchase-credits', protect, purchaseCredits);
userRouter.post('/verify-payment', protect, verifyPayment);

export default userRouter;
