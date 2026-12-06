import express from 'express';
import {
  getResources,
  downloadResource,
  createResource,
  updateResource,
  deleteResource,
  getResource,
  searchResources,
  ingestResources,
  reprocessResource,
} from '../controllers/resourceController.js';
import { authMiddleware } from '../middleware/auth.js';
import { roleMiddleware } from '../middleware/role.js';

const router = express.Router();

router.get('/', getResources);
router.get('/search', searchResources);
router.get('/:id', getResource);
router.get('/:id/document', downloadResource);
router.post('/:id/download', downloadResource);

// Admin routes
router.post('/', authMiddleware, roleMiddleware('admin'), createResource);
router.put('/:id', authMiddleware, roleMiddleware('admin'), updateResource);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteResource);
router.post('/ingest', authMiddleware, roleMiddleware('admin'), ingestResources);
router.post('/:id/reprocess', authMiddleware, roleMiddleware('admin'), reprocessResource);

export default router;
