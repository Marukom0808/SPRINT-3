const express = require('express');
const router = express.Router();
const Floor = require('../models/Floor');
const authMiddleware = require('../middleware/authMiddleware');

// GET all floors - public for now, can add auth later
router.get('/', async (req, res) => {
  try {
    const floors = await Floor.getAll();
    res.status(200).json(floors);
  } catch (err) {
    console.error('Error fetching floors:', err);
    res.status(500).json({ error: 'Failed to fetch floors' });
  }
});

// Apply auth middleware to admin routes
router.use(authMiddleware);

// POST create new floor
router.post('/', async (req, res) => {
  try {
    const { number, buildingId = 1, mapImage = 'none' } = req.body;
    
    if (!number) {
      return res.status(400).json({ error: 'Floor number is required' });
    }

    const newFloor = await Floor.create({ number, buildingId, mapImage });
    res.status(201).json(newFloor);
  } catch (err) {
    console.error('Error creating floor:', err);
    res.status(500).json({ error: 'Failed to create floor' });
  }
});

// PUT update floor
router.put('/:id', async (req, res) => {
  try {
    const { number, buildingId = 1, mapImage = 'none' } = req.body;
    
    if (!number) {
      return res.status(400).json({ error: 'Floor number is required' });
    }

    const updated = await Floor.update(req.params.id, { number, buildingId, mapImage });
    if (!updated) {
      return res.status(404).json({ error: 'Floor not found' });
    }
    
    res.status(200).json({ message: 'Floor updated successfully' });
  } catch (err) {
    console.error('Error updating floor:', err);
    res.status(500).json({ error: 'Failed to update floor' });
  }
});

// DELETE floor
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Floor.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Floor not found' });
    }
    
    res.status(200).json({ message: 'Floor deleted successfully' });
  } catch (err) {
    console.error('Error deleting floor:', err);
    res.status(500).json({ error: 'Failed to delete floor' });
  }
});

module.exports = router;