const db = require('../config/database');

const Room = {
  // Get all rooms
  getAll: async () => {
    try {
      const query = 'SELECT * FROM rooms ORDER BY name';
      const [rows] = await db.execute(query);
      return rows;
    } catch (error) {
      throw error;
    }
  },

  // Get room by ID
  getById: async (roomId) => {
    try {
      const query = 'SELECT * FROM rooms WHERE roomId = ?';
      const [rows] = await db.execute(query, [roomId]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create new room
  create: async (roomData) => {
    try {
      const { name, type, floorId, coordinates = null } = roomData;
      const query = 'INSERT INTO rooms (name, type, floorId, coordinates) VALUES (?, ?, ?, ?)';
      const [result] = await db.execute(query, [name, type, floorId, coordinates]);
      return { 
        roomId: result.insertId, 
        name, 
        type, 
        floorId, 
        coordinates
      };
    } catch (error) {
      throw error;
    }
  },

  // Update room
  update: async (roomId, roomData) => {
    try {
      const { name, type, floorId, coordinates } = roomData;
      const query = 'UPDATE rooms SET name = ?, type = ?, floorId = ?, coordinates = ? WHERE roomId = ?';
      const [result] = await db.execute(query, [name, type, floorId, coordinates, roomId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  },

  // Delete room
  delete: async (roomId) => {
    try {
      const query = 'DELETE FROM rooms WHERE roomId = ?';
      const [result] = await db.execute(query, [roomId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  },

  // Search rooms with filters (keep existing)
  search: async (searchTerm, floor, type) => {
    try {
      let query = 'SELECT * FROM rooms WHERE 1=1';
      let params = [];

      if (searchTerm) {
        query += ' AND (name LIKE ?)';
        params.push(`%${searchTerm}%`);
      }

      if (floor) {
        query += ' AND floorId = ?';
        params.push(floor);
      }

      if (type) {
        query += ' AND type = ?';
        params.push(type);
      }

      const [rows] = await db.execute(query, params);
      return rows;
    } catch (error) {
      throw error;
    }
  },

  // Get distinct room types
  getTypes: async () => {
    try {
      const query = 'SELECT DISTINCT type FROM rooms ORDER BY type';
      const [rows] = await db.execute(query);
      return rows.map(r => r.type);
    } catch (error) {
      throw error;
    }
  },

  // Get distinct floors
  getFloors: async () => {
    try {
      const query = 'SELECT DISTINCT floorId FROM rooms ORDER BY floorId';
      const [rows] = await db.execute(query);
      return rows.map(r => r.floorId);
    } catch (error) {
      throw error;
    }
  }
};

module.exports = Room;