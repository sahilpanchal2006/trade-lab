import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Reads the login cookie and loads the user from MongoDB
export async function protect(req, res, next) {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    req.user = await User.findById(id);
  } catch {
    req.user = null;
  }
  if (!req.user) return res.status(401).json({ message: 'Please log in' });
  next();
}

// Blocks Expert tools while the user is in Beginner Mode
export function expertOnly(req, res, next) {
  if (req.user.mode !== 'expert') {
    return res.status(403).json({ message: 'Switch to Expert Mode to use this tool' });
  }
  next();
}

export function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access is required' });
  next();
}
