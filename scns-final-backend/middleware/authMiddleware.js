// /middleware/authMiddleware.js - FIXED VERSION
const jwt = require('jsonwebtoken');
const db = require('../config/database'); // Make sure this is imported

const authenticate = async (req, res, next) => {
  const authHeader = req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      success: false,
      error: 'No token provided' 
    });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      success: false,
      error: 'No token provided' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔑 DECODED TOKEN:', decoded);

    // Extract user ID from token
    const userId = decoded.userId || decoded.id || decoded.user_id;
    
    if (!userId) {
      console.error('❌ No user ID found in token');
      return res.status(401).json({ 
        success: false,
        error: 'User ID not found in authentication' 
      });
    }

    console.log('✅ User ID extracted:', userId);

    // Set basic user info from token (NO DATABASE QUERY for now)
    req.userId = userId;
    req.user = {
      userId: userId,
      id: userId,
      username: decoded.username || '',
      email: decoded.email || '',
      role_id: decoded.role_id || decoded.roleId || 1 // Default to user role
    };

    console.log('✅ User set in request (from token):', req.user);
    next();
  } catch (error) {
    console.error('❌ Token verification error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        error: 'Token expired',
        message: 'Please login again' 
      });
    }
    
    return res.status(401).json({ 
      success: false,
      error: 'Invalid token',
      message: error.message 
    });
  }
};

module.exports = authenticate;