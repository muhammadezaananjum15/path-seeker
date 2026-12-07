import './config/env.js';
import path from 'path';
import { pathToFileURL } from 'url';

import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from './models/User.js';
import { syncVaultKeysToEnv } from './controllers/adminController.js';
import { getCareerVideos, getHotTopicBlogs, getTrendingGithubRepos } from './services/discoveryService.js';
import { ingestResourceDirectory } from './services/resourceIngestion.js';
import { seedCuratedCatalog } from './utils/seedCuratedCatalog.js';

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
import careerPathRoutes from './routes/careerPathRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
// ─────────────────────────────────────────────────────────────────────────────

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.PORT || 5000);
if (process.env.TRUST_PROXY === 'true' || process.env.VERCEL || process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

const sanitizeObject = (value) => {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(sanitizeObject);
  const clean = {};
  for (const [key, val] of Object.entries(value)) {
    if (key.startsWith('$') || key.includes('.')) continue;
    clean[key] = sanitizeObject(val);
  }
  return clean;
};

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  skip: () => process.env.NODE_ENV === 'test',
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  skip: () => process.env.NODE_ENV === 'test',
});

const validateStartupConfig = () => {
  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    if (!process.env[key] || process.env[key].length < 32) {
      if (process.env.NODE_ENV === 'test') {
        throw new Error(`${key} must be configured with at least 32 characters.`);
      }
      process.env[key] = key === 'JWT_ACCESS_SECRET'
        ? 'pathseeker_fallback_access_jwt_secret_2026_x98123'
        : 'pathseeker_fallback_refresh_jwt_secret_2026_y87234';
      console.warn(`[PathSeeker] ${key} was missing or short; using fallback secret.`);
    }
  }
};

const bootstrapAdmin = async () => {
  if (process.env.ADMIN_BOOTSTRAP_ENABLED !== 'true' || process.env.NODE_ENV === 'test') return;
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

let resourceBootstrapPromise = null;
const bootstrapResources = async () => {
  if (process.env.NODE_ENV === 'test' || process.env.PATHSEEKER_AUTO_BOOTSTRAP_RESOURCES === 'false') return;
  if (!resourceBootstrapPromise) {
    resourceBootstrapPromise = (async () => {
      try {
        const catalogCount = await seedCuratedCatalog();
        let imported = 0;
        let failed = 0;
        try {
          const results = await ingestResourceDirectory({ force: false });
          imported = results.filter((item) => !item.error && !item.skipped).length;
          failed = results.filter((item) => item.error).length;
        } catch (error) {
          failed = 1;
          console.warn(`[PathSeeker] Supplied resource import skipped: ${error.message}`);
        }
        console.log(`[PathSeeker] Resource catalog ready (${catalogCount} curated links, ${imported} documents imported${failed ? `, ${failed} document errors` : ''}).`);
      } catch (error) {
        // Resource indexing must not prevent the account API from starting.
        console.warn(`[PathSeeker] Resource catalog bootstrap skipped: ${error.message}`);
      }
    })();
  }
  await resourceBootstrapPromise;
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
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') req.body = sanitizeObject(req.body);
  if (req.params && typeof req.params === 'object') req.params = sanitizeObject(req.params);
  next();
});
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
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
// ─────────────────────────────────────────────────────────────────────────────

// Ensure DB connection in serverless environments (e.g. Vercel Express)
let initPromise = null;
app.use(async (req, res, next) => {
  if (req.path === '/api/health' || mongoose.connection.readyState === 1) return next();
  try {
    if (!initPromise) {
      initPromise = (async () => {
        validateStartupConfig();
        await connectDB();
        await syncVaultKeysToEnv();
        await bootstrapAdmin();
        if (!process.env.VERCEL) await bootstrapResources();
      })();
    }
    await initPromise;
  } catch (err) {
    initPromise = null;
    console.error('[PathSeeker Init Error]', err.message);
    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable. Check MONGO_URI in your environment settings.',
    });
  }
  return next();
});

// Direct Next.js-compatible discovery endpoints for Vercel /api/(.*) rewrites
app.get('/api/discovery', async (req, res) => {
  const type = req.query.type === 'repos' ? 'repos' : 'blogs';
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
  const payload = type === 'repos' ? await getTrendingGithubRepos(topic) : await getHotTopicBlogs(topic);
  res.json(payload);
});

app.get('/api/media', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const category = typeof req.query.category === 'string' ? req.query.category : 'All';
  res.json(await getCareerVideos(q, category));
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', async (_req, res) => {
  try {
    // Serverless health probes can be the first request, so establish the DB connection here too.
    if (mongoose.connection.readyState !== 1) await connectDB();
    await mongoose.connection.db.admin().ping();
    return res.json({ success: true, status: 'healthy', timestamp: new Date(), database: 'connected' });
  } catch {
    return res.status(503).json({ success: false, status: 'unavailable', timestamp: new Date(), database: 'unavailable' });
  }
});
// ─────────────────────────────────────────────────────────────────────────────

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/careers', careerRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/career-path', careerPathRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/multimedia', multimediaRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/blogs', blogRoutes);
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
// Centralized Error Handler
app.use(errorHandler);

const start = async () => {
  validateStartupConfig();
  await connectDB();
  await syncVaultKeysToEnv();
  await bootstrapAdmin();
  await bootstrapResources();
  app.listen(PORT, () => console.log(`[PathSeeker] API listening on port ${PORT}.`));
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  start().catch((error) => {
    console.error(`[PathSeeker] Startup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

export { app, start };
export default app;
