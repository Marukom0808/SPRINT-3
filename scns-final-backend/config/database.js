const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a MySQL pool connection
const pool = mysql.createPool({
  host: process.env.DB_HOST,           // Database host from .env
  user: process.env.DB_USER,           // Database user from .env
  password: process.env.DB_PASSWORD,   // Database password from .env
  database: process.env.DB_NAME,       // Database name from .env
  waitForConnections: true,            // Wait for connections in case of high traffic
  connectionLimit: 10,                 // Max number of connections to the database pool
  queueLimit: 0                        // Max number of queued connection requests
});

// Test the database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();  // Release the connection back to the pool
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

// Run the test connection function on server start
testConnection();

// Export the pool for use in other files (such as routes)
module.exports = pool;
