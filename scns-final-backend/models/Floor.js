const db = require('../config/database');

const Floor = {
  // Get all floors
  getAll: async () => {
    try {
      const query = 'SELECT * FROM floor ORDER BY number';
      const [rows] = await db.execute(query);
      return rows;
    } catch (error) {
      throw error;
    }
  },

  // Get floor by ID
  getById: async (floorId) => {
    try {
      const query = 'SELECT * FROM floor WHERE floorId = ?';
      const [rows] = await db.execute(query, [floorId]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create new floor
  create: async (floorData) => {
    try {
      const { number, buildingId = 1, mapImage = 'none' } = floorData;
      const query = 'INSERT INTO floor (number, buildingId, mapImage) VALUES (?, ?, ?)';
      const [result] = await db.execute(query, [number, buildingId, mapImage]);
      return { floorId: result.insertId, number, buildingId, mapImage };
    } catch (error) {
      throw error;
    }
  },

  // Update floor
  update: async (floorId, floorData) => {
    try {
      const { number, buildingId, mapImage } = floorData;
      const query = 'UPDATE floor SET number = ?, buildingId = ?, mapImage = ? WHERE floorId = ?';
      const [result] = await db.execute(query, [number, buildingId, mapImage, floorId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  },

  // Delete floor
  delete: async (floorId) => {
    try {
      const query = 'DELETE FROM floor WHERE floorId = ?';
      const [result] = await db.execute(query, [floorId]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }
};

module.exports = Floor;