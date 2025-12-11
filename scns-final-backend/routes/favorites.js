// favorites.js - SIMPLIFIED VERSION
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const authenticate = require('../middleware/authMiddleware');

// Add room to favorites
// In favorites.js - Update the POST route
router.post('/:roomId', authenticate, async (req, res) => {
  try {
    console.log('🎯 === FAVORITES POST START ===');
    
    const userId = req.user.userId;
    const roomId = req.params.roomId;
    
    console.log(`User ${userId} adding room ${roomId} to favorites`);
    
    // Check if room exists - simplified query
    const [roomExists] = await db.query(
      'SELECT roomId, name, type FROM rooms WHERE roomId = ?',
      [roomId]
    );

    if (roomExists.length === 0) {
      console.log(`❌ Room ${roomId} not found`);
      return res.status(404).json({ 
        success: false,
        error: 'Room not found'
      });
    }

    console.log(`✅ Room exists: ${roomExists[0].name}`);

    // Check if already favorited
    const [existing] = await db.query(
      'SELECT favoriteId FROM user_favorites WHERE userId = ? AND roomId = ?',
      [userId, roomId]
    );

    if (existing.length > 0) {
      console.log(`ℹ️ Room ${roomId} already in favorites`);
      return res.status(200).json({
        success: true,
        message: 'Already in favorites',
        favoriteId: existing[0].favoriteId
      });
    }

    // Add to favorites
    console.log(`📝 Inserting into favorites...`);
    const [result] = await db.query(
      'INSERT INTO user_favorites (userId, roomId, dateAdded) VALUES (?, ?, NOW())',
      [userId, roomId]
    );

    console.log(`✅ Added favorite ID: ${result.insertId}`);
    
    res.status(201).json({
      success: true,
      message: 'Room added to favorites',
      favoriteId: result.insertId,
      roomId: roomId,
      roomName: roomExists[0].name,
      userId: userId
    });
    
  } catch (err) {
    console.error('❌ ERROR adding to favorites:', err.message);
    
    // Check for duplicate entry error
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        success: false,
        error: 'Duplicate entry',
        message: 'Room already in favorites'
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Database error',
      message: err.message,
      sqlMessage: err.sqlMessage
    });
  }
});

// Get user's favorites (SIMPLIFIED)
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    console.log(`Fetching favorites for user ${userId}`);
    
    const [favorites] = await db.query(`
      SELECT 
        uf.favoriteId,
        uf.roomId,
        uf.dateAdded,
        r.name as roomName,
        r.type as roomType,
        r.floorId as floor
      FROM user_favorites uf
      JOIN rooms r ON uf.roomId = r.roomId
      WHERE uf.userId = ?
      ORDER BY uf.dateAdded DESC
    `, [userId]);
    
    console.log(`✅ Found ${favorites.length} favorites for user ${userId}`);
    
    res.json({
      success: true,
      count: favorites.length,
      favorites: favorites
    });
    
  } catch (err) {
    console.error('❌ ERROR getting favorites:', err.message);
    res.status(500).json({ 
      success: false,
      error: 'Database error',
      message: err.message
    });
  }
});

// Remove from favorites
router.delete('/:roomId', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const roomId = req.params.roomId;
    
    console.log(`User ${userId} removing room ${roomId} from favorites`);
    
    const [result] = await db.query(
      'DELETE FROM user_favorites WHERE userId = ? AND roomId = ?',
      [userId, roomId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Favorite not found'
      });
    }
    
    console.log(`✅ Removed favorite for user ${userId}, room ${roomId}`);
    
    res.json({
      success: true,
      message: 'Removed from favorites',
      removed: true
    });
    
  } catch (err) {
    console.error('❌ ERROR removing favorite:', err.message);
    res.status(500).json({ 
      success: false,
      error: 'Database error',
      message: err.message
    });
  }
});

module.exports = router;