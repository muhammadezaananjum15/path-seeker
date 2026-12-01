import express from 'express';
import rateLimit from 'express-rate-limit';
import { authMiddleware, optionalAuth } from '../middleware/auth.js';
import {
  createCareerPath,
  deleteCareerPath,
  getCareerPath,
  listCareerPaths,
  updateCareerPath,
} from '../controllers/careerPathController.js';

const router = express.Router();
const assessmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many career check-ins. Please try again later.' },
});
router.post('/', assessmentLimiter, optionalAuth, createCareerPath);
router.use(authMiddleware);
router.get('/', listCareerPaths);
router.get('/:id', getCareerPath);
router.patch('/:id', updateCareerPath);
router.delete('/:id', deleteCareerPath);

export default router;
