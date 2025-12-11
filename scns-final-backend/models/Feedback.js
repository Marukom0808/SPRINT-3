const db = require('../config/database');

const Feedback = {
  // Create a new feedback entry
  create: async (userId, subject, message) => {
    try {
      const query = `
        INSERT INTO feedback (userId, subject, message, status, dateSubmitted)
        VALUES (?, ?, ?, 'Pending', NOW())
      `;
      const [result] = await db.execute(query, [userId, subject, message]);
      return result.insertId;
    } catch (error) {
      console.error('Error creating feedback:', error);
      throw error;
    }
  },

  // Get all feedback for a specific user
  getByUserId: async (userId) => {
    try {
      console.log('🔍 [Feedback Model] Fetching feedback for userId:', userId);
      
      // First, let's check if we can query the feedback table
      const testQuery = 'SELECT * FROM feedback WHERE userId = ? ORDER BY dateSubmitted DESC';
      const [testRows] = await db.execute(testQuery, [userId]);
      console.log('📊 [Feedback Model] Test query result:', testRows.length, 'rows');
      
      if (testRows.length === 0) {
        console.log('ℹ️ [Feedback Model] No feedback found for user', userId);
        return [];
      }
      
      // Now get usernames for each feedback
      const feedbackWithUsers = [];
      for (const row of testRows) {
        try {
          // Get username for this feedback
          const [userRows] = await db.execute(
            'SELECT username FROM users WHERE userId = ?',
            [row.userId]
          );
          
          const feedbackItem = {
            id: row.feedbackId,
            userId: row.userId,
            subject: row.subject,
            message: row.message,
            status: row.status,
            createdAt: row.dateSubmitted,
            from: userRows[0]?.username || 'Unknown'
          };
          
          feedbackWithUsers.push(feedbackItem);
        } catch (userError) {
          console.error('Error fetching username for userId', row.userId, userError);
          // Still add the feedback without username
          const feedbackItem = {
            id: row.feedbackId,
            userId: row.userId,
            subject: row.subject,
            message: row.message,
            status: row.status,
            createdAt: row.dateSubmitted,
            from: 'Unknown'
          };
          feedbackWithUsers.push(feedbackItem);
        }
      }
      
      console.log('✅ [Feedback Model] Returning', feedbackWithUsers.length, 'feedback items');
      return feedbackWithUsers;
      
    } catch (error) {
      console.error('❌ [Feedback Model] Error in getByUserId:', error.message);
      console.error('SQL Error code:', error.code);
      console.error('SQL Error message:', error.sqlMessage);
      throw error;
    }
  },

  // Get all feedback (for admin)
  getAll: async () => {
    try {
      console.log('🔍 [Feedback Model] Fetching ALL feedback');
      
      // Simple query without JOIN first
      const query = 'SELECT * FROM feedback ORDER BY dateSubmitted DESC';
      const [rows] = await db.execute(query);
      console.log('📊 [Feedback Model] Found', rows.length, 'total feedback items');
      
      // Add usernames
      const feedbackWithUsers = [];
      for (const row of rows) {
        try {
          const [userRows] = await db.execute(
            'SELECT username FROM users WHERE userId = ?',
            [row.userId]
          );
          
          feedbackWithUsers.push({
            id: row.feedbackId,
            userId: row.userId,
            subject: row.subject,
            message: row.message,
            status: row.status,
            createdAt: row.dateSubmitted,
            from: userRows[0]?.username || 'Unknown'
          });
        } catch (userError) {
          console.error('Error fetching username for feedback', row.feedbackId);
          feedbackWithUsers.push({
            id: row.feedbackId,
            userId: row.userId,
            subject: row.subject,
            message: row.message,
            status: row.status,
            createdAt: row.dateSubmitted,
            from: 'Unknown'
          });
        }
      }
      
      return feedbackWithUsers;
    } catch (error) {
      console.error('Error in getAll:', error);
      throw error;
    }
  },

  // Update feedback status
  updateStatus: async (feedbackId, status) => {
    try {
      const query = `
        UPDATE feedback 
        SET status = ? 
        WHERE feedbackId = ?
      `;
      const [result] = await db.execute(query, [status, feedbackId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error updating status:', error);
      throw error;
    }
  },

  // Get feedback by ID
  getById: async (feedbackId) => {
    try {
      const query = `
        SELECT 
          f.feedbackId as id,
          f.userId,
          f.subject,
          f.message,
          f.status,
          f.dateSubmitted as createdAt
        FROM feedback f
        WHERE f.feedbackId = ?
      `;
      const [rows] = await db.execute(query, [feedbackId]);
      return rows[0];
    } catch (error) {
      console.error('Error in getById:', error);
      throw error;
    }
  }
};

module.exports = Feedback;