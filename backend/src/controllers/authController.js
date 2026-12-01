import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';
import { generateOtp } from '../utils/generateOtp.js';
import { sendEmail } from '../utils/sendEmail.js';

const secret = (name) => {
  const value = process.env[name];
  if (!value || value.length < 32) throw new Error(`${name} must contain at least 32 characters.`);
  return value;
};

const issueTokens = (user) => ({
  accessToken: jwt.sign({ id: String(user._id) }, secret('JWT_ACCESS_SECRET'), { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }),
  refreshToken: jwt.sign({ id: String(user._id) }, secret('JWT_REFRESH_SECRET'), { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }),
});

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge,
  path: '/',
});

const setTokenCookies = (res, tokens) => {
  res.cookie('accessToken', tokens.accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', tokens.refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000));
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
    if (await User.exists({ email: cleanEmail, isVerified: true })) {
      return res.status(409).json({ success: false, message: 'User with this email already exists.' });
    }

    const role = ['student', 'graduate', 'professional'].includes(req.body.role) ? req.body.role : 'student';
    const passwordHash = await bcrypt.hash(password, 12);
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    const user = await User.findOneAndUpdate(
      { email: cleanEmail, isVerified: false },
      { name: cleanName, passwordHash, role, otp, otpExpiry },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    await Profile.findOneAndUpdate({ userId: user._id }, { $setOnInsert: { userId: user._id } }, { upsert: true, new: true });

    const emailResult = await sendEmail({
      to: cleanEmail,
      subject: 'PathSeeker account verification',
      text: `Your verification code is ${otp}. It expires in 15 minutes.`,
    });
    const payload = { success: true, message: 'Registration successful. Check your email for a verification code.', email: cleanEmail };
    if (process.env.NODE_ENV !== 'production' && (emailResult.mock || !process.env.EMAIL_HOST)) payload.otp = otp;
    return res.status(201).json(payload);
  } catch (error) {
    return next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
    const user = await User.findOne({ email, otp, otpExpiry: { $gt: new Date() } });
    if (!user) return res.status(400).json({ success: false, message: 'Verification code is invalid or expired.' });

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    const tokens = issueTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    setTokenCookies(res, tokens);
    return res.json({ success: true, message: 'Account verified successfully.', ...tokens, user: publicUser(user) });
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
      user.otp = otp;
      user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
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
    user.refreshToken = tokens.refreshToken;
    user.lastLogin = new Date();
    await user.save();
    setTokenCookies(res, tokens);
    return res.json({ success: true, message: 'Login successful.', ...tokens, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
};

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: 'Refresh token required.' });
    const decoded = jwt.verify(token, secret('JWT_REFRESH_SECRET'), { algorithms: ['HS256'] });
    const user = await User.findById(decoded.id);
    if (!user?.refreshToken || user.refreshToken !== token) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }
    const tokens = issueTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    setTokenCookies(res, tokens);
    return res.json({ success: true, ...tokens });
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
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    res.clearCookie('accessToken', cookieOptions(0));
    res.clearCookie('refreshToken', cookieOptions(0));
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
      user.otp = generateOtp();
      user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      await sendEmail({ to: email, subject: 'PathSeeker password reset', text: `Your reset code is ${user.otp}. It expires in 15 minutes.` });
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
    const user = await User.findOne({ email, otp, otpExpiry: { $gt: new Date() } });
    if (!user) return res.status(400).json({ success: false, message: 'Verification code is invalid or expired.' });
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.otp = null;
    user.otpExpiry = null;
    user.refreshToken = null;
    await user.save();
    return res.json({ success: true, message: 'Password reset successful. Please log in with your new password.' });
  } catch (error) {
    return next(error);
  }
};
