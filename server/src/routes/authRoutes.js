import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  register,
  verifyOtp,
  resendOtp,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
} from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many sign-in attempts. Try again later.' },
});
const verificationLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many verification attempts. Try again later.' },
});
const passwordResetLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many password recovery attempts. Try again later.' },
});

router.post('/register', verificationLimit, register);
router.post('/verify-otp', verificationLimit, verifyOtp);
router.post('/resend-otp', verificationLimit, resendOtp);
router.post('/login', loginLimit, login);
router.post('/refresh', refreshToken);
router.post('/logout', authMiddleware, logout);
router.post('/forgot-password', passwordResetLimit, forgotPassword);
router.post('/reset-password', passwordResetLimit, resetPassword);
router.get('/me', authMiddleware, getMe);

export default router;
