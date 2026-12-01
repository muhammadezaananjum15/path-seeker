import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose, { Model, Schema } from 'mongoose';
import { NextRequest } from 'next/server';
import { PATHS, PathKey, scoreAssessment } from './assessment';

type UserDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'graduate' | 'professional' | 'admin';
  isVerified: boolean;
  isBanned?: boolean;
  otpCode?: string | null;
  otpExpiresAt?: Date | null;
  refreshTokenHash?: string | null;
};

type AssessmentDoc = {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  answers: number[];
  scores: Record<PathKey, number>;
  priorities: PathKey[];
  guidance: string;
  guidanceProvider: string;
  recommendedCareers?: Array<{
    title: string;
    fitReason: string;
    salaryRange?: string;
    demandLevel?: string;
    keySkills?: string[];
    firstProject?: string;
  }>;
  roadmap?: Array<{ phase: string; focus: string; action: string }>;
  title: string;
  reflection: string;
};

const globalCache = globalThis as unknown as {
  __pathseekerConn?: Promise<typeof mongoose>;
  __pathseekerAdminBootstrapped?: boolean;
};

async function ensureDb(): Promise<boolean> {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
  if (!uri) return false;

  if (mongoose.connection.readyState === 1) return true;
  if (!globalCache.__pathseekerConn) {
    globalCache.__pathseekerConn = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
  }
  try {
    await globalCache.__pathseekerConn;
    await bootstrapAdminIfEnabled();
    return true;
  } catch {
    globalCache.__pathseekerConn = undefined;
    return false;
  }
}

function getUserModel(): Model<UserDoc> {
  if (mongoose.models.User) return mongoose.models.User as Model<UserDoc>;
  const schema = new Schema<UserDoc>(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      passwordHash: { type: String, required: true, select: false },
      role: { type: String, enum: ['student', 'graduate', 'professional', 'admin'], default: 'student' },
      isVerified: { type: Boolean, default: false },
      isBanned: { type: Boolean, default: false },
      otpCode: { type: String, select: false },
      otpExpiresAt: { type: Date, select: false },
      refreshTokenHash: { type: String, select: false },
    },
    { timestamps: true },
  );
  return mongoose.model<UserDoc>('User', schema);
}

function getAssessmentModel(): Model<AssessmentDoc> {
  if (mongoose.models.CareerPathAssessment) return mongoose.models.CareerPathAssessment as Model<AssessmentDoc>;
  const schema = new Schema<AssessmentDoc>(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      answers: { type: [Number], required: true },
      scores: { type: Schema.Types.Mixed, required: true },
      priorities: { type: [String], required: true },
      guidance: { type: String, required: true },
      guidanceProvider: { type: String, default: 'rules' },
      recommendedCareers: { type: [Schema.Types.Mixed], default: [] },
      roadmap: { type: [Schema.Types.Mixed], default: [] },
      title: { type: String, default: 'My career map' },
      reflection: { type: String, default: '' },
    },
    { timestamps: true },
  );
  return mongoose.model<AssessmentDoc>('CareerPathAssessment', schema);
}

async function bootstrapAdminIfEnabled() {
  if (globalCache.__pathseekerAdminBootstrapped) return;
  globalCache.__pathseekerAdminBootstrapped = true;
  if (process.env.ADMIN_BOOTSTRAP_ENABLED !== 'true') return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 16) return;
  const User = getUserModel();
  const exists = await User.findOne({ email }).lean();
  if (exists) return;
  if (await User.exists({ role: 'admin' })) return;
  await User.create({
    name: 'PathSeeker Administrator',
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'admin',
    isVerified: true,
  });
}

function accessSecret() {
  return process.env.JWT_ACCESS_SECRET || 'pathseeker_serverless_access_secret_fallback_2026';
}

function refreshSecret() {
  return process.env.JWT_REFRESH_SECRET || 'pathseeker_serverless_refresh_secret_fallback_2026';
}

function signTokens(userId: string) {
  return {
    accessToken: jwt.sign({ id: userId }, accessSecret(), { expiresIn: '15m' }),
    refreshToken: jwt.sign({ id: userId }, refreshSecret(), { expiresIn: '7d' }),
  };
}

async function authenticateRequest(request: NextRequest): Promise<UserDoc | null> {
  const auth = request.headers.get('authorization');
  const token = auth?.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, accessSecret()) as { id?: string };
    if (!decoded.id) return null;
    const User = getUserModel();
    const user = await User.findById(decoded.id);
    if (!user || user.isBanned) return null;
    return user;
  } catch {
    return null;
  }
}

export async function handleAuthDirect(request: NextRequest, action: string): Promise<Response> {
  const connected = await ensureDb();
  if (!connected) {
    return Response.json(
      {
        success: false,
        message: 'Database is not configured. Set MONGO_URI (or PATHSEEKER_API_BASE_URL) in your environment variables.',
      },
      { status: 503 },
    );
  }

  const User = getUserModel();
  const body = ['GET', 'HEAD'].includes(request.method)
    ? {}
    : ((await request.json().catch(() => ({}))) as Record<string, unknown>);

  if (action === 'register') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const role = ['student', 'graduate', 'professional'].includes(String(body.role))
      ? (String(body.role) as UserDoc['role'])
      : 'student';

    if (!name || !email || password.length < 8) {
      return Response.json({ success: false, message: 'Provide name, valid email, and a password of at least 8 characters.' }, { status: 400 });
    }
    if (await User.findOne({ email })) {
      return Response.json({ success: false, message: 'An account with that email already exists.' }, { status: 409 });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role,
      isVerified: false,
      otpCode: await bcrypt.hash(otp, 8),
      otpExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    return Response.json(
      {
        success: true,
        message: 'Account created! Enter the verification code below to activate your account.',
        otp,
      },
      { status: 201 },
    );
  }

  if (action === 'verify-otp') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
    const user = await User.findOne({ email }).select('+otpCode +otpExpiresAt');
    if (!user || !user.otpCode || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return Response.json({ success: false, message: 'Verification code is invalid or expired.' }, { status: 400 });
    }
    if (!(await bcrypt.compare(otp, user.otpCode))) {
      return Response.json({ success: false, message: 'Incorrect verification code.' }, { status: 400 });
    }
    const tokens = signTokens(String(user._id));
    user.isVerified = true;
    user.otpCode = null;
    user.otpExpiresAt = null;
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await user.save();

    return Response.json({
      success: true,
      accessToken: tokens.accessToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }

  if (action === 'resend-otp') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const user = await User.findOne({ email });
    if (!user) return Response.json({ success: false, message: 'Account not found.' }, { status: 404 });
    const otp = String(crypto.randomInt(100000, 999999));
    user.otpCode = await bcrypt.hash(otp, 8);
    user.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    return Response.json({ success: true, message: 'New verification code generated.', otp });
  }

  if (action === 'login') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return Response.json({ success: false, message: 'Invalid email or password.' }, { status: 401 });
    }
    if (user.isBanned) {
      return Response.json({ success: false, message: 'This account has been suspended.' }, { status: 403 });
    }
    if (!user.isVerified) {
      return Response.json({ success: false, message: 'Please verify your email first.' }, { status: 403 });
    }
    const tokens = signTokens(String(user._id));
    user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await user.save();
    return Response.json({
      success: true,
      accessToken: tokens.accessToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }

  if (action === 'me') {
    const user = await authenticateRequest(request);
    if (!user) return Response.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    return Response.json({ success: true, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  }

  if (action === 'logout') {
    return Response.json({ success: true, message: 'Signed out.' });
  }

  return Response.json({ success: false, message: 'Action unavailable in serverless fallback.' }, { status: 400 });
}

export async function handleCareerPathDirect(request: NextRequest, id?: string): Promise<Response> {
  if (request.method === 'POST' && !id) {
    const body = (await request.json().catch(() => ({}))) as { answers?: number[]; title?: string };
    if (!Array.isArray(body.answers) || body.answers.length !== 12) {
      return Response.json({ success: false, message: 'Answer all 12 questions before saving your career map.' }, { status: 400 });
    }
    const calculated = scoreAssessment(body.answers);
    const topLabel = PATHS[calculated.priorities[0]].label;
    const guidance = `Your answers lean strongly toward ${topLabel}. Explore roles that blend your top three themes and test one small project this week to gather real-world evidence.`;

    const connected = await ensureDb();
    const user = connected ? await authenticateRequest(request) : null;
    if (!user) {
      return Response.json({ success: true, assessment: { ...calculated, guidance, guidanceProvider: 'rules' } });
    }
    const Assessment = getAssessmentModel();
    const doc = await Assessment.create({
      userId: user._id,
      answers: body.answers,
      ...calculated,
      guidance,
      guidanceProvider: 'rules',
      title: typeof body.title === 'string' ? body.title.trim().slice(0, 80) || 'My career map' : 'My career map',
    });
    return Response.json({ success: true, assessment: doc }, { status: 201 });
  }

  const connected = await ensureDb();
  if (!connected) return Response.json({ success: false, message: 'Database unavailable.' }, { status: 503 });
  const user = await authenticateRequest(request);
  if (!user) return Response.json({ success: false, message: 'Sign in required.' }, { status: 401 });

  const Assessment = getAssessmentModel();
  if (request.method === 'GET' && !id) {
    const assessments = await Assessment.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50).lean();
    return Response.json({ success: true, assessments });
  }
  if (id && request.method === 'DELETE') {
    await Assessment.findOneAndDelete({ _id: id, userId: user._id });
    return Response.json({ success: true, message: 'Career map deleted.' });
  }
  return Response.json({ success: false, message: 'Not found.' }, { status: 404 });
}
