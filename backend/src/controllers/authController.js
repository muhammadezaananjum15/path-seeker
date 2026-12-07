import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';
import { generateOtp } from '../utils/generateOtp.js';
import { sendEmail } from '../utils/sendEmail.js';

const secret = (name) => {
  const value = process.env[name];
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === 'test') throw new Error(`${name} must contain at least 32 characters.`);
  return name === 'JWT_ACCESS_SECRET'
    ? 'pathseeker_fallback_access_jwt_secret_2026_x98123'
    : 'pathseeker_fallback_refresh_jwt_secret_2026_y87234';
};

const issueTokens = (user) => ({
  accessToken: jwt.sign({ id: String(user._id), jti: randomUUID() }, secret('JWT_ACCESS_SECRET'), { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }),
  refreshToken: jwt.sign({ id: String(user._id), jti: randomUUID() }, secret('JWT_REFRESH_SECRET'), { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }),
});

const hashRefreshToken = (token) => createHash('sha256').update(token).digest('hex');
const matchesRefreshToken = async (token, storedHash) => {
  if (!storedHash) return false;
  // Accept existing bcrypt hashes during deployment, then replace them with
  // full-length SHA-256 digests at the next successful rotation.
  if (storedHash.startsWith('$2')) return bcrypt.compare(token, storedHash);
  const digest = hashRefreshToken(token);
  const expected = Buffer.from(storedHash, 'hex');
  const actual = Buffer.from(digest, 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};

const serializeCookie = (name, value, maxAgeMs) => [
  `${name}=${encodeURIComponent(value)}`,
  `Max-Age=${Math.max(0, Math.floor(maxAgeMs / 1000))}`,
  'Path=/',
  'HttpOnly',
  'SameSite=Strict',
  ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
].join('; ');

const setTokenCookies = (res, tokens) => {
  res.append('Set-Cookie', serializeCookie('accessToken', tokens.accessToken, 15 * 60 * 1000));
  res.append('Set-Cookie', serializeCookie('refreshToken', tokens.refreshToken, 7 * 24 * 60 * 60 * 1000));
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'Please provide a name, email, and password.' });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || cleanName.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Enter a valid name and email address.' });
    }
    if (password.length < 12 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Password must be between 12 and 128 characters.' });
    }
    const existing = await User.findOne({ email: cleanEmail });
    if (existing?.isVerified) {
      return res.status(409).json({ success: false, message: 'User with this email already exists.' });
    }

    const role = ['student', 'graduate', 'professional'].includes(req.body.role) ? req.body.role : 'student';
    const passwordHash = await bcrypt.hash(password, 12);
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 8);
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    const user = existing
      ? await User.findByIdAndUpdate(
          existing._id,
          { name: cleanName, passwordHash, role, isVerified: false, otp: otpHash, otpExpiry },
          { new: true, runValidators: true },
        )
      : await User.create({
          name: cleanName,
          email: cleanEmail,
          passwordHash,
          role,
          isVerified: false,
          otp: otpHash,
          otpExpiry,
        });
    await Profile.findOneAndUpdate({ userId: user._id }, { $setOnInsert: { userId: user._id } }, { upsert: true, new: true });

    const emailResult = await sendEmail({
      to: cleanEmail,
      subject: 'PathSeeker account verification',
      text: `Your verification code is ${otp}. It expires in 15 minutes.`,
    });
    const payload = { success: true, message: 'Registration successful. Enter the verification code below to activate your account.', email: cleanEmail };
    if (emailResult.mock || !emailResult.success || !process.env.EMAIL_HOST) {
      payload.otp = otp;
      if (!emailResult.success) payload.message = 'Account created. Use the verification code below to activate your account.';
    }
    return res.status(201).json(payload);
  } catch (error) {
    return next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
    const now = new Date();
    const user = await User.findOne({ email, $or: [{ otpExpiry: { $gt: now } }, { otpExpiresAt: { $gt: now } }] }).select('+otp +otpCode +otpExpiresAt');
    const storedOtp = user?.otp || user?.otpCode;
    const validOtp = storedOtp && (/^\$2[aby]\$/.test(storedOtp)
      ? await bcrypt.compare(otp, storedOtp)
      : storedOtp === otp);
    if (!user || !validOtp) return res.status(400).json({ success: false, message: 'Verification code is invalid or expired.' });

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    user.otpCode = null;
    user.otpExpiresAt = null;
    const tokens = issueTokens(user);
    user.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
    user.refreshToken = null;
    await user.save();
    setTokenCookies(res, tokens);
    return res.json({ success: true, message: 'Account verified successfully.', user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
};

export const resendOtp = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const user = await User.findOne({ email, isVerified: false });
    if (user) {
      const otp = generateOtp();
      user.otp = await bcrypt.hash(otp, 8);
      user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
      user.otpCode = null;
      user.otpExpiresAt = null;
      await user.save();
      await sendEmail({ to: email, subject: 'PathSeeker verification code', text: `Your verification code is ${otp}. It expires in 15 minutes.` });
    }
    return res.json({ success: true, message: 'If the account is eligible, a new verification code has been sent.' });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!email || !password) return res.status(400).json({ success: false, message: 'Please provide email and password.' });

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (!user.isVerified) return res.status(403).json({ success: false, message: 'Verify your email before logging in.' });

    const tokens = issueTokens(user);
    user.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
    user.refreshToken = null;
    user.lastLogin = new Date();
    await user.save();
    setTokenCookies(res, tokens);
    return res.json({ success: true, message: 'Login successful.', user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: 'Refresh token required.' });
    const decoded = jwt.verify(token, secret('JWT_REFRESH_SECRET'), { algorithms: ['HS256'] });
    const user = await User.findById(decoded.id).select('+refreshTokenHash');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }

    // Compare the stored token hash, then rotate with a compare-and-swap update.
    // The conditional update prevents two simultaneous uses from minting sessions.
    const hashedMatch = await matchesRefreshToken(token, user.refreshTokenHash);
    const legacyMatch = !hashedMatch && user.refreshToken === token;
    if (!hashedMatch && !legacyMatch) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }
    const tokens = issueTokens(user);
    const nextHash = hashRefreshToken(tokens.refreshToken);
    const rotationFilter = hashedMatch
      ? { _id: user._id, refreshTokenHash: user.refreshTokenHash }
      : { _id: user._id, refreshToken: token };
    const rotated = await User.findOneAndUpdate(
      rotationFilter,
      { $set: { refreshTokenHash: nextHash, refreshToken: null } },
      { new: true },
    );
    if (!rotated) return res.status(401).json({ success: false, message: 'Refresh token has already been used.' });
    setTokenCookies(res, tokens);
    return res.json({ success: true });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

export const getMe = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    return res.json({ success: true, user: publicUser(req.user), profileImage: profile?.profileImage || '' });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null, refreshTokenHash: null });
    res.append('Set-Cookie', serializeCookie('accessToken', '', 0));
    res.append('Set-Cookie', serializeCookie('refreshToken', '', 0));
    return res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    return next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const user = await User.findOne({ email });
    if (user) {
      const otp = generateOtp();
      user.otp = await bcrypt.hash(otp, 8);
      user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      await sendEmail({ to: email, subject: 'PathSeeker password reset', text: `Your reset code is ${otp}. It expires in 15 minutes.` });
    }
    return res.json({ success: true, message: 'If the account exists, a password reset code has been sent.' });
  } catch (error) {
    return next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
    if (typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 128) {
      return res.status(400).json({ success: false, message: 'Password must be between 12 and 128 characters.' });
    }
    const now = new Date();
    const user = await User.findOne({ email, $or: [{ otpExpiry: { $gt: now } }, { otpExpiresAt: { $gt: now } }] }).select('+otp +otpCode +otpExpiresAt');
    const storedOtp = user?.otp || user?.otpCode;
    const validOtp = storedOtp && (/^\$2[aby]\$/.test(storedOtp)
      ? await bcrypt.compare(otp, storedOtp)
      : storedOtp === otp);
    if (!user || !validOtp) return res.status(400).json({ success: false, message: 'Verification code is invalid or expired.' });
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.otp = null;
    user.otpExpiry = null;
    user.otpCode = null;
    user.otpExpiresAt = null;
    user.refreshToken = null;
    user.refreshTokenHash = null;
    await user.save();
    return res.json({ success: true, message: 'Password reset successful. Please log in with your new password.' });
  } catch (error) {
    return next(error);
  }
};
