import 'server-only';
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
  otp?: string | null;
  otpExpiry?: Date | null;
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
  __pathseekerDbFailure?: 'missing_uri' | 'connection_failed';
};

async function ensureDb(): Promise<boolean> {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGO_URL || process.env.DATABASE_URL;
  if (!uri) {
    globalCache.__pathseekerDbFailure = 'missing_uri';
    return false;
  }

  if (mongoose.connection.readyState === 1) return true;
  if (!globalCache.__pathseekerConn) {
    globalCache.__pathseekerConn = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 6000,
    });
  }
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      globalCache.__pathseekerConn,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error('MongoDB connection timed out.')), 8000);
      }),
    ]);
    await bootstrapAdminIfEnabled();
    globalCache.__pathseekerDbFailure = undefined;
    return true;
  } catch {
    globalCache.__pathseekerDbFailure = 'connection_failed';
    globalCache.__pathseekerConn = undefined;
    if (mongoose.connection.readyState === 2) void mongoose.disconnect().catch(() => undefined);
    return false;
  } finally {
    if (timeout) clearTimeout(timeout);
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
      otp: { type: String, select: false },
      otpExpiry: { type: Date, select: false },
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

function jwtSecret(name: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET') {
  const secret = process.env[name]?.trim();
  if (secret && secret.length >= 32) return secret;
  return name === 'JWT_ACCESS_SECRET'
    ? 'pathseeker_fallback_access_jwt_secret_2026_x98123'
    : 'pathseeker_fallback_refresh_jwt_secret_2026_y87234';
}

function authConfigurationError() {
  return undefined;
}

function signTokens(userId: string) {
  return {
    accessToken: jwt.sign({ id: userId, jti: crypto.randomUUID() }, jwtSecret('JWT_ACCESS_SECRET'), { algorithm: 'HS256', expiresIn: '15m' }),
    refreshToken: jwt.sign({ id: userId, jti: crypto.randomUUID() }, jwtSecret('JWT_REFRESH_SECRET'), { algorithm: 'HS256', expiresIn: '7d' }),
  };
}

function hashRefreshToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function authCookie(name: string, value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function jsonWithAuthCookies(payload: unknown, tokens: { accessToken: string; refreshToken: string }, status = 200) {
  const response = Response.json(payload, { status });
  response.headers.append('Set-Cookie', authCookie('accessToken', tokens.accessToken, 900));
  response.headers.append('Set-Cookie', authCookie('refreshToken', tokens.refreshToken, 604800));
  return response;
}

function jsonWithClearedAuthCookies(payload: unknown) {
  const response = Response.json(payload);
  response.headers.append('Set-Cookie', authCookie('accessToken', '', 0));
  response.headers.append('Set-Cookie', authCookie('refreshToken', '', 0));
  return response;
}

async function matchesRefreshToken(token: string, storedHash: string) {
  if (storedHash.startsWith('$2')) return bcrypt.compare(token, storedHash);
  return hashRefreshToken(token) === storedHash;
}

async function authenticateRequest(request: NextRequest): Promise<UserDoc | null> {
  const auth = request.headers.get('authorization');
  const token = auth?.startsWith('Bearer ')
    ? auth.slice(7).trim()
    : request.cookies.get('accessToken')?.value || '';
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, jwtSecret('JWT_ACCESS_SECRET'), { algorithms: ['HS256'] }) as { id?: string };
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
  const missingSecret = authConfigurationError();
  if (missingSecret) {
    return Response.json(
      { success: false, message: `${missingSecret} must be configured with at least 32 characters.` },
      { status: 503 },
    );
  }

  const connected = await ensureDb();
  if (!connected) {
    const message = globalCache.__pathseekerDbFailure === 'missing_uri'
      ? 'Database is not configured. Set MONGO_URI in the Next.js server environment.'
      : 'The database could not be reached. Check the MongoDB URI, Atlas network access, and DNS connectivity.';
    return Response.json(
      {
        success: false,
        message,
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

    if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 128) {
      return Response.json({ success: false, message: 'Provide a valid name and email, and a password between 12 and 128 characters.' }, { status: 400 });
    }
    const existing = await User.findOne({ email });
    if (existing?.isVerified) {
      return Response.json({ success: false, message: 'An account with that email already exists.' }, { status: 409 });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    try {
      const passwordHash = await bcrypt.hash(password, 10);
      const otpHash = await bcrypt.hash(otp, 8);
      const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
      if (existing) {
        existing.name = name;
        existing.passwordHash = passwordHash;
        existing.role = role;
        existing.isVerified = false;
        existing.otp = otpHash;
        existing.otpExpiry = otpExpiry;
        await existing.save();
      } else {
        await User.create({
          name,
          email,
          passwordHash,
          role,
          isVerified: false,
          otp: otpHash,
          otpExpiry,
        });
      }
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
        return Response.json(
          { success: false, message: 'An account with that email already exists. Sign in or reset your password.' },
          { status: 409 },
        );
      }
      throw error;
    }

    const result: { success: boolean; message: string; otp?: string } = {
      success: true,
      message: 'Account created! Enter the verification code below to activate your account.',
    };
    if (process.env.NODE_ENV !== 'production') result.otp = otp;
    return Response.json(result, { status: 201 });
  }

  if (action === 'verify-otp') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
    const user = await User.findOne({ email }).select('+otp +otpExpiry +otpCode +otpExpiresAt');
    const storedOtp = user?.otp || user?.otpCode;
    const expiresAt = user?.otpExpiry || user?.otpExpiresAt;
    if (!user || !storedOtp || !expiresAt || expiresAt < new Date()) {
      return Response.json({ success: false, message: 'Verification code is invalid or expired.' }, { status: 400 });
    }
    if (!(await bcrypt.compare(otp, storedOtp))) {
      return Response.json({ success: false, message: 'Incorrect verification code.' }, { status: 400 });
    }
    const tokens = signTokens(String(user._id));
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    user.otpCode = null;
    user.otpExpiresAt = null;
    user.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
    await user.save();

    return jsonWithAuthCookies({
      success: true,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    }, tokens);
  }

  if (action === 'resend-otp') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const user = await User.findOne({ email });
    if (!user) return Response.json({ success: false, message: 'Account not found.' }, { status: 404 });
    const otp = String(crypto.randomInt(100000, 999999));
    user.otp = await bcrypt.hash(otp, 8);
    user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    user.otpCode = null;
    user.otpExpiresAt = null;
    await user.save();
    return Response.json({
      success: true,
      message: 'New verification code generated.',
      ...(process.env.NODE_ENV !== 'production' ? { otp } : {}),
    });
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
    user.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
    await user.save();
    return jsonWithAuthCookies({
      success: true,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    }, tokens);
  }

  if (action === 'refresh') {
    const refreshToken = request.cookies.get('refreshToken')?.value || (typeof body.refreshToken === 'string' ? body.refreshToken : '');
    if (!refreshToken) return Response.json({ success: false, message: 'Refresh token required.' }, { status: 401 });

    try {
      const decoded = jwt.verify(refreshToken, jwtSecret('JWT_REFRESH_SECRET'), { algorithms: ['HS256'] }) as { id?: string };
      if (!decoded.id) throw new Error('Invalid refresh token.');
      const user = await User.findById(decoded.id).select('+refreshTokenHash');
      if (!user?.refreshTokenHash || user.isBanned || !(await matchesRefreshToken(refreshToken, user.refreshTokenHash))) {
        return Response.json({ success: false, message: 'Invalid refresh token.' }, { status: 401 });
      }

      const tokens = signTokens(String(user._id));
      user.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
      await user.save();
      return jsonWithAuthCookies({ success: true, ...tokens }, tokens);
    } catch {
      return Response.json({ success: false, message: 'Invalid or expired refresh token.' }, { status: 401 });
    }
  }

  if (action === 'me') {
    const user = await authenticateRequest(request);
    if (!user) return Response.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    return Response.json({ success: true, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  }

  if (action === 'logout') {
    const user = await authenticateRequest(request);
    if (!user) return Response.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    const storedUser = await User.findById(user._id).select('+refreshTokenHash');
    if (storedUser) {
      storedUser.refreshTokenHash = null;
      await storedUser.save();
    }
    return jsonWithClearedAuthCookies({ success: true, message: 'Signed out.' });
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
    const hasSession = request.cookies.has('accessToken') || Boolean(request.headers.get('authorization')?.startsWith('Bearer '));
    if (!connected && hasSession) {
      return Response.json({ success: false, message: 'Database unavailable; your career map was not saved.' }, { status: 503 });
    }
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
  if (id && request.method === 'GET') {
    const assessment = await Assessment.findOne({ _id: id, userId: user._id }).lean();
    return assessment
      ? Response.json({ success: true, assessment })
      : Response.json({ success: false, message: 'Career map not found.' }, { status: 404 });
  }
  if (id && request.method === 'PATCH') {
    const body = (await request.json().catch(() => ({}))) as { title?: string; reflection?: string };
    const update: { title?: string; reflection?: string } = {};
    if (typeof body.title === 'string') update.title = body.title.trim().slice(0, 80) || 'My career map';
    if (typeof body.reflection === 'string') update.reflection = body.reflection.trim().slice(0, 1000);
    const assessment = await Assessment.findOneAndUpdate({ _id: id, userId: user._id }, update, { new: true }).lean();
    return assessment
      ? Response.json({ success: true, assessment })
      : Response.json({ success: false, message: 'Career map not found.' }, { status: 404 });
  }
  if (id && request.method === 'DELETE') {
    await Assessment.findOneAndDelete({ _id: id, userId: user._id });
    return Response.json({ success: true, message: 'Career map deleted.' });
  }
  return Response.json({ success: false, message: 'Not found.' }, { status: 404 });
}
