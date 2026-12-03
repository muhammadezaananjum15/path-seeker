import express from 'express';
import { getPublicPublishedArticles, getContentById } from '../controllers/contentController.js';

const router = express.Router();

// Public blog API exposes published MongoDB content only.
router.get('/', getPublicPublishedArticles);
router.get('/:id', getContentById);

export default router;
