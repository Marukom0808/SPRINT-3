const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.getAll();
    res.status(200).json(rooms);
  } catch (err) {
    console.error('Error fetching rooms:', err);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

router.get('/search', async (req, res) => {
  const { q, floor, type } = req.query;
  try {
    const rooms = await Room.search(q, floor, type);
    res.status(200).json(rooms);
  } catch (err) {
    console.error('Error searching rooms:', err);
    res.status(500).json({ error: 'Failed to search rooms' });
  }
});

router.get('/types', async (req, res) => {
  try {
    const types = await Room.getTypes();
    res.status(200).json(types);
  } catch (err) {
    console.error('Error fetching room types:', err);
    res.status(500).json({ error: 'Failed to fetch room types' });
  }
});

router.get('/floors', async (req, res) => {
  try {
    const floors = await Room.getFloors();
    res.status(200).json(floors);
  } catch (err) {
    console.error('Error fetching floors:', err);
    res.status(500).json({ error: 'Failed to fetch floors' });
  }
});

// Apply auth middleware to admin routes
router.use(authMiddleware);

// POST create new room
router.post('/', async (req, res) => {
  try {
    const { name, type, floorId, coordinates = null } = req.body;
    
    if (!name || !type || !floorId) {
      return res.status(400).json({ error: 'Name, type, and floorId are required' });
    }

    const newRoom = await Room.create({ name, type, floorId, coordinates });
    res.status(201).json(newRoom);
  } catch (err) {
    console.error('Error creating room:', err);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

// PUT update room
router.put('/:id', async (req, res) => {
  try {
    const { name, type, floorId, coordinates = null } = req.body;
    
    if (!name || !type || !floorId) {
      return res.status(400).json({ error: 'Name, type, and floorId are required' });
    }

    const updated = await Room.update(req.params.id, { name, type, floorId, coordinates });
    if (!updated) {
      return res.status(404).json({ error: 'Room not found' });
    }
    
    res.status(200).json({ message: 'Room updated successfully' });
  } catch (err) {
    console.error('Error updating room:', err);
    res.status(500).json({ error: 'Failed to update room' });
  }
});

// DELETE room
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Room.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Room not found' });
    }
    
    res.status(200).json({ message: 'Room deleted successfully' });
  } catch (err) {
    console.error('Error deleting room:', err);
    res.status(500).json({ error: 'Failed to delete room' });
  }
});

module.exports = router;