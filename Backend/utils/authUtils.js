// utils/authUtils.js
import { auth } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

// Re-export the auth function
export { auth };

// Generate JWT token
export const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { 
    expiresIn: '30d' 
  });
};

// Simple token verification
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Helper function for controllers
export const protect = async (req) => {
  return await auth(req);
};