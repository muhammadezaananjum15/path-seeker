import express from 'express';
import { getCareers, getCareerById, getTrendingCareers } from '../controllers/careerController.js';

const router = express.Router();

// Public job-position API. Admin writes stay behind /api/admin/careers.
router.get('/', getCareers);
router.get('/trending', getTrendingCareers);
router.get('/:id', getCareerById);

export default router;
