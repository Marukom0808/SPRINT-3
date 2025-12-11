const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Helper function to parse coordinates
const parseCoordinates = (coordString) => {
  if (!coordString) return null;
  
  // Handle "x,y" format
  const parts = coordString.toString().split(',');
  if (parts.length === 2) {
    const x = parseFloat(parts[0].trim());
    const y = parseFloat(parts[1].trim());
    if (!isNaN(x) && !isNaN(y)) {
      return { x, y };
    }
  }
  return null;
};

// POST calculate route between two rooms
router.post('/route', async (req, res) => {
  const { startRoomId, endRoomId } = req.body;
  
  if (!startRoomId || !endRoomId) {
    return res.status(400).json({ error: 'startRoomId and endRoomId are required' });
  }
  
  if (startRoomId === endRoomId) {
    return res.status(400).json({ error: 'Start and end rooms cannot be the same' });
  }
  
  try {
    // Get coordinates for both rooms
    const [rooms] = await db.query(
      'SELECT roomId, name, floorId, coordinates FROM rooms WHERE roomId IN (?, ?)',
      [startRoomId, endRoomId]
    );
    
    if (rooms.length !== 2) {
      return res.status(404).json({ 
        error: 'One or both rooms not found',
        foundRooms: rooms.map(r => r.roomId)
      });
    }
    
    const startRoom = rooms.find(r => r.roomId == startRoomId);
    const endRoom = rooms.find(r => r.roomId == endRoomId);
    
    // Check if rooms are on same floor
    if (startRoom.floorId !== endRoom.floorId) {
      return res.status(400).json({ 
        error: 'Rooms are on different floors',
        startFloor: startRoom.floorId,
        endFloor: endRoom.floorId
      });
    }
    
    const startCoords = parseCoordinates(startRoom.coordinates);
    const endCoords = parseCoordinates(endRoom.coordinates);
    
    if (!startCoords || !endCoords) {
      return res.status(400).json({ 
        error: 'Room coordinates missing or invalid',
        startCoords: startRoom.coordinates,
        endCoords: endRoom.coordinates
      });
    }
    
    // Simple L-shaped path (horizontal first, then vertical)
    const midX = startCoords.x;
    const midY = endCoords.y;
    
    const path = [
      { x: startCoords.x, y: startCoords.y },
      { x: midX, y: startCoords.y },
      { x: midX, y: midY },
      { x: endCoords.x, y: endCoords.y }
    ];
    
    // Calculate distance (Manhattan distance for grid movement)
    const distance = 
      Math.abs(endCoords.x - startCoords.x) + 
      Math.abs(endCoords.y - startCoords.y);
    
    // Calculate estimated walking time (assuming 1 pixel = 0.1 meters, walking speed = 1.4 m/s)
    const meters = distance * 0.1;
    const seconds = meters / 1.4;
    const minutes = Math.ceil(seconds / 60);
    
    res.status(200).json({
      success: true,
      path: path,
      distance: {
        pixels: Math.round(distance),
        estimatedMeters: Math.round(meters),
        estimatedMinutes: minutes
      },
      rooms: {
        start: {
          id: startRoom.roomId,
          name: startRoom.name,
          floor: startRoom.floorId,
          coordinates: startCoords
        },
        end: {
          id: endRoom.roomId,
          name: endRoom.name,
          floor: endRoom.floorId,
          coordinates: endCoords
        }
      },
      floor: startRoom.floorId,
      message: 'Route calculated successfully'
    });
    
  } catch (err) {
    console.error('Error calculating route:', err);
    res.status(500).json({ 
      error: 'Failed to calculate route',
      details: err.message 
    });
  }
});

// GET rooms near a point (for click detection)
router.get('/nearby', async (req, res) => {
  const { x, y, floor, maxDistance = 50 } = req.query;
  
  if (!x || !y || !floor) {
    return res.status(400).json({ error: 'x, y, and floor are required' });
  }
  
  try {
    const [rooms] = await db.query(
      'SELECT roomId, name, floorId, coordinates FROM rooms WHERE floorId = ?',
      [floor]
    );
    
    const nearbyRooms = rooms.map(room => {
      const coords = parseCoordinates(room.coordinates);
      if (!coords) return null;
      
      const distance = Math.sqrt(
        Math.pow(coords.x - parseFloat(x), 2) + 
        Math.pow(coords.y - parseFloat(y), 2)
      );
      
      if (distance <= maxDistance) {
        return {
          ...room,
          coordinates: coords,
          distance: Math.round(distance),
          floor: room.floorId
        };
      }
      return null;
    }).filter(room => room !== null);
    
    // Sort by distance
    nearbyRooms.sort((a, b) => a.distance - b.distance);
    
    res.status(200).json({
      success: true,
      count: nearbyRooms.length,
      rooms: nearbyRooms,
      query: { x: parseFloat(x), y: parseFloat(y), floor, maxDistance }
    });
    
  } catch (err) {
    console.error('Error finding nearby rooms:', err);
    res.status(500).json({ error: 'Failed to find nearby rooms' });
  }
});

module.exports = router;