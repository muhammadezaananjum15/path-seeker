import './config/env.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import bcrypt from 'bcryptjs';
import { User } from './models/User.js';

// ─── Route Imports ────────────────────────────────────────────────────────────
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import multimediaRoutes from './routes/multimediaRoutes.js';
import storyRoutes from './routes/storyRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import articleRoutes from './routes/articleRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import youtubeRoutes from './routes/youtubeRoutes.js';
import geminiRoutes from './routes/geminiRoutes.js';
import claudeRoutes from './routes/claudeRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import publicApiRoutes from './routes/publicApiRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
// ─────────────────────────────────────────────────────────────────────────────

const app = express();
const PORT = Number(process.env.PORT || 5000);
if (process.env.TRUST_PROXY === 'true') app.set('trust proxy', 1);

const validateStartupConfig = () => {
  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    if (!process.env[key] || process.env[key].length < 32) {
      throw new Error(`${key} must be configured with at least 32 characters.`);
    }
  }
};

const bootstrapAdmin = async () => {
  if (process.env.ADMIN_BOOTSTRAP_ENABLED !== 'true') return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 16) {
    throw new Error('Admin bootstrap requires ADMIN_EMAIL and an ADMIN_PASSWORD of at least 16 characters.');
  }
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') throw new Error('The configured admin email already belongs to a non-admin account.');
    return;
  }
  if (await User.exists({ role: 'admin' })) return;
  await User.create({
    name: 'PathSeeker Administrator',
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'admin',
    isVerified: true,
  });
  console.log('[PathSeeker] Initial admin account created. Disable ADMIN_BOOTSTRAP_ENABLED after setup.');
};

// ─── Middleware ───────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000,http://localhost:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  credentials: true,
}));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use((req, _res, next) => {
  const header = req.headers.cookie;
  req.cookies = Object.fromEntries((header || '').split(';').filter(Boolean).map((part) => {
    const index = part.indexOf('=');
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try { return [key, decodeURIComponent(value)]; } catch { return [key, '']; }
  }));
  next();
});

// ─── Support navigator.sendBeacon (which may send text/plain or blob JSON) ────
app.use(express.text({ type: ['text/plain', 'application/json'] }));

// Serve uploaded files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
// ─────────────────────────────────────────────────────────────────────────────

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date(),
    database: 'connected',
  });
});
// ─────────────────────────────────────────────────────────────────────────────

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/careers', careerRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/multimedia', multimediaRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/claude', claudeRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/public-apis', publicApiRoutes);
// Serve Frontend Static Build in Production (Single Service on Railway)
const distPath = path.resolve(__dirname, '..', '..', 'dist');
try {
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('[PathSeeker] Production static frontend attached from:', distPath);
  }
} catch (e) {
  console.warn('[PathSeeker Warning] Could not attach static frontend dist:', e.message);
}

// Centralized Error Handler
app.use(errorHandler);

const start = async () => {
  validateStartupConfig();
  await connectDB();
  await bootstrapAdmin();
  app.listen(PORT, () => console.log(`[PathSeeker] API listening on port ${PORT}.`));
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  start().catch((error) => {
    console.error(`[PathSeeker] Startup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

export { app, start };
