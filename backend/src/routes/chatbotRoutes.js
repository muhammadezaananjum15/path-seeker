import express from 'express';
import rateLimit from 'express-rate-limit';
import { askWebsite, sendMessage, getChatHistory, clearChatHistory } from '../controllers/chatbotController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const publicAssistantLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 16,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'You have reached the short-term question limit. Please try again in a few minutes.' },
});
const signedInAssistantLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 24,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'You have reached the short-term question limit. Please try again in a few minutes.' },
});

// The public site helper is available before sign-in. Its requests are limited per IP.
router.post('/', publicAssistantLimit, askWebsite);
router.post('/ask', publicAssistantLimit, askWebsite);

router.use(authMiddleware);

router.post('/message', signedInAssistantLimit, sendMessage);
router.get('/history', getChatHistory);
router.delete('/history', clearChatHistory);

export default router;
