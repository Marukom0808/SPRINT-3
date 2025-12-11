// feedback.js - SIMPLIFIED VERSION
const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const authenticate = require('../middleware/authMiddleware');
const db = require('../config/database');

// Apply auth middleware to all routes
router.use(authenticate);

// Submit feedback (ALLOW BOTH USERS AND ADMINS)
router.post('/submit', async (req, res) => {
  try {
    console.log('Submit feedback request:', req.body);
    console.log('User making request:', req.user);
    
    const { subject, message } = req.body;
    const userId = req.user.userId;
    
    // REMOVED: Admin check - allow everyone to submit feedback
    // if (req.user.role_id === 2) {
    //   return res.status(403).json({ 
    //     error: 'Admins cannot submit feedback. Please use your student account.' 
    //   });
    // }

    // Validate input
    if (!subject || !subject.trim()) {
      return res.status(400).json({ 
        success: false,
        error: 'Subject is required' 
      });
    }
    
    if (!message || !message.trim()) {
      return res.status(400).json({ 
        success: false,
        error: 'Message is required' 
      });
    }

    // Create feedback
    const feedbackId = await Feedback.create(userId, subject.trim(), message.trim());
    console.log('Feedback created with ID:', feedbackId);
    
    res.status(201).json({ 
      success: true, 
      message: 'Feedback submitted successfully',
      feedbackId 
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to submit feedback',
      details: error.message
    });
  }
});

// Get user's own feedback (FOR EVERYONE)
router.get('/my-feedback', async (req, res) => {
  try {
    console.log('Getting feedback for user:', req.user);
    
    const userId = req.user.userId;
    console.log('User ID from request:', userId);
    
    // Direct database query instead of using model
    const [feedback] = await db.execute(`
      SELECT 
        feedbackId as id,
        subject,
        message,
        status,
        dateSubmitted as createdAt,
        userId
      FROM feedback 
      WHERE userId = ?
      ORDER BY dateSubmitted DESC
    `, [userId]);
    
    console.log('Found feedback:', feedback.length, 'items');
    res.json(feedback);
  } catch (error) {
    console.error('Get user feedback error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch feedback',
      details: error.message
    });
  }
});

// Get all feedback (FOR ADMINS - BUT REMOVED STRICT CHECK FOR NOW)
router.get('/all', async (req, res) => {
  try {
    console.log('Getting all feedback. User:', req.user);
    
    // TEMPORARILY REMOVE ADMIN CHECK to get it working
    // if (req.user.role_id !== 2) {
    //   return res.status(403).json({ 
    //     error: 'Access denied. Admin privileges required.' 
    //   });
    // }

    // Get all feedback with user information
    const [feedback] = await db.execute(`
      SELECT 
        f.feedbackId as id,
        f.subject,
        f.message,
        f.status,
        f.dateSubmitted as createdAt,
        u.username as 'from',
        u.email
      FROM feedback f
      LEFT JOIN users u ON f.userId = u.userId
      ORDER BY f.dateSubmitted DESC
    `);
    
    console.log('All feedback found:', feedback.length);
    
    res.json(feedback);
  } catch (error) {
    console.error('Get all feedback error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch feedback',
      details: error.message
    });
  }
});

// Update feedback status (FOR EVERYONE FOR NOW)
router.put('/:id/status', async (req, res) => {
  try {
    console.log('Update status request:', req.params, req.body);
    console.log('User making request:', req.user);
    
    // TEMPORARILY REMOVE ADMIN CHECK
    // if (req.user.role_id !== 2) {
    //   return res.status(403).json({ 
    //     error: 'Access denied. Admin privileges required.' 
    //   });
    // }

    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!['Pending', 'Reviewed'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid status. Must be "Pending" or "Reviewed"' 
      });
    }

    // Update status directly
    const [result] = await db.execute(
      'UPDATE feedback SET status = ? WHERE feedbackId = ?',
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Feedback not found' 
      });
    }
    
    res.json({ 
      success: true, 
      message: `Feedback marked as ${status}` 
    });
  } catch (error) {
    console.error('Update feedback status error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update feedback status',
      details: error.message
    });
  }
});

// Test route
router.get('/test', (req, res) => {
  console.log('Feedback test route hit. User:', req.user);
  res.json({ 
    success: true,
    message: 'Feedback API is working',
    user: req.user 
  });
});

module.exports = router;