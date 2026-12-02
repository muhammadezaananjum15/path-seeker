import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const accessSecret = () => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error('JWT_ACCESS_SECRET is not configured.');
  }
  return process.env.JWT_ACCESS_SECRET;
};

const getToken = (req) => {
  const authorization = req.headers.authorization;
  if (authorization?.startsWith('Bearer ')) return authorization.slice(7).trim();
  return req.cookies?.accessToken || null;
};

const resolveUser = async (token) => {
  const decoded = jwt.verify(token, accessSecret(), { algorithms: ['HS256'] });
  if (typeof decoded.id !== 'string') return null;
  return User.findById(decoded.id).select('-passwordHash -refreshToken -otp -otpExpiry');
};

export const authMiddleware = async (req, res, next) => {
  try {
    const token = getToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access token required. Please log in.' });
    }

    const user = await resolveUser(token);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User associated with token no longer exists.' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const token = getToken(req);
    if (!token) return next();
    const user = await resolveUser(token);
    if (!user) return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};
