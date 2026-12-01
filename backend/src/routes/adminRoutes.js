import express from 'express';
import {
  getAnalyticsOverview,
  getUsers,
  updateUserRole,
  deleteUser,
  toggleBanUser,
  approveStory,
  rejectStory,
  getAllFeedback,
  updateFeedbackStatus,
  getServiceKeys,
  upsertServiceKey,
  deleteServiceKey,
} from '../controllers/adminController.js';
import {
  getCareers,
  createCareer,
  updateCareer,
  deleteCareer,
} from '../controllers/careerController.js';
import {
  createContent,
  getAllContent,
  getContentById,
  updateContent,
  deleteContent,
} from '../controllers/contentController.js';
import { authMiddleware } from '../middleware/auth.js';
import { roleMiddleware } from '../middleware/role.js';

const router = express.Router();

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/analytics', getAnalyticsOverview);
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/toggle-ban', toggleBanUser);

// ── Content CRUD Routes (Articles / Blog Posts / Guides) ──────────────────────
router.route('/content')
  .post(createContent)
  .get(getAllContent);

router.route('/content/:id')
  .get(getContentById)
  .put(updateContent)
  .delete(deleteContent);

// Story approval
router.patch('/stories/:id/approve', approveStory);
router.patch('/stories/:id/reject', rejectStory);

// Feedback management
router.get('/feedback', getAllFeedback);
router.patch('/feedback/:id/status', updateFeedbackStatus);

// Careers CRUD
router.route('/careers')
  .get(getCareers)
  .post(createCareer);
router.route('/careers/:id')
  .put(updateCareer)
  .delete(deleteCareer);

// Encrypted API Key Vault (MongoDB AES-256-GCM)
router.get('/keys', getServiceKeys);
router.put('/keys/:service', upsertServiceKey);
router.delete('/keys/:service', deleteServiceKey);

export default router;

