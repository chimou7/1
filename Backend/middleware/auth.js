// middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Main auth function
export const auth = async (req) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { 
        success: false, 
        error: 'No token provided or invalid format',
        statusCode: 401 
      };
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return { 
        success: false, 
        error: 'Authentication token missing',
        statusCode: 401 
      };
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user (support both userId and id)
    const user = await User.findById(decoded.userId || decoded.id).select('-password');

    if (!user) {
      return { 
        success: false, 
        error: 'User not found',
        statusCode: 401 
      };
    }

    // Return user data
    return { 
      success: true, 
      user,
      token 
    };
    
  } catch (error) {
    console.error('Auth error:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return { 
        success: false, 
        error: 'Invalid token',
        statusCode: 401 
      };
    }
    
    if (error.name === 'TokenExpiredError') {
      return { 
        success: false, 
        error: 'Token expired',
        statusCode: 401 
      };
    }

    return { 
      success: false, 
      error: 'Authentication failed',
      statusCode: 500 
    };
  }
};

// Alternative: Express middleware style (if needed)
export const authMiddleware = async (req, res, next) => {
  const result = await auth(req);
  
  if (!result.success) {
    return res.status(result.statusCode || 401).json({
      success: false,
      message: result.error
    });
  }

  req.user = result.user;
  req.token = result.token;
  
  // Continue to next middleware/controller
  if (typeof next === 'function') {
    next();
  }
};

// Admin check
export const isAdmin = async (req) => {
  const authResult = await auth(req);
  
  if (!authResult.success) {
    return authResult;
  }

  if (!authResult.user.isAdmin) {
    return { 
      success: false, 
      error: 'Not authorized as admin',
      statusCode: 403 
    };
  }

  return authResult;
};

// Export default as well for flexibility
export default { auth , authMiddleware , isAdmin };