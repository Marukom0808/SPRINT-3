// routes/user.js
const express = require('express');
const authenticate = require('../middleware/authMiddleware');
const User = require('../models/User');

const router = express.Router();

// Profile update route - ENHANCED DEBUGGING
router.put('/update', authenticate, async (req, res) => {
  console.log('🔥 UPDATE ROUTE HIT!');
  console.log('📦 Headers:', req.headers);
  console.log('👤 User ID from token:', req.userId);
  console.log('📝 Request body:', req.body);
  
  const { username, email } = req.body;
  const userId = req.userId;

  try {
    // 1. Validate input
    if (!username || !email) {
      console.log('❌ Validation failed: Missing fields');
      return res.status(400).json({ error: 'Username and email are required' });
    }

    // 2. Check if user exists
    console.log(`🔍 Looking for user with ID: ${userId}`);
    const currentUser = await User.findById(userId);
    console.log('👤 Current user from DB:', currentUser);
    
    if (!currentUser) {
      console.log('❌ User not found in database');
      return res.status(404).json({ error: 'User not found' });
    }

    // 3. Check for duplicates (only if changing)
    console.log(`🔍 Checking for username duplicate: ${username} vs ${currentUser.username}`);
    if (username !== currentUser.username) {
      const existingUser = await User.findByUsername(username);
      if (existingUser) {
        console.log('❌ Username already taken');
        return res.status(400).json({ error: 'Username is already taken' });
      }
    }

    console.log(`🔍 Checking for email duplicate: ${email} vs ${currentUser.email}`);
    if (email !== currentUser.email) {
      const existingEmail = await User.findByEmail(email);
      if (existingEmail) {
        console.log('❌ Email already in use');
        return res.status(400).json({ error: 'Email is already in use' });
      }
    }

    // 4. Update the user
    console.log(`🔄 Updating user ${userId} with:`, { username, email });
    const updatedUser = await User.update(userId, { username, email });
    console.log('✅ Update successful! Updated user:', updatedUser);

    // 5. Send response
    res.json({ 
      message: 'Profile updated successfully', 
      user: updatedUser 
    });

  } catch (error) {
    console.error('💥 CRITICAL ERROR in update route:');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    
    // MySQL specific errors
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ 
        error: 'Duplicate entry error', 
        details: 'Username or email already exists' 
      });
    }
    
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(500).json({ 
        error: 'Database table missing', 
        details: 'Users table does not exist' 
      });
    }
    
    res.status(500).json({ 
      error: 'Internal server error during profile update',
      details: error.message 
    });
  }
});

module.exports = router;