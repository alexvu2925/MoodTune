const mysql = require('mysql2/promise');
const bcryptjs = require('bcryptjs');

// Create MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'moodtune',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize database - create tables if they don't exist
async function initDatabase() {
  try {
    const connection = await pool.getConnection();
    
    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        favorite_mood VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // Create history table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        mood VARCHAR(255),
        track_id VARCHAR(255),
        track_name VARCHAR(255),
        artist_name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    connection.release();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

// User model methods
const User = {
  // Find user by ID
  async findById(id) {
    try {
      const [rows] = await pool.query('SELECT id, username, email, favorite_mood FROM users WHERE id = ?', [id]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      return null;
    }
  },
  
  // Find user by email
  async findByEmail(email) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      return null;
    }
  },
  
  // Create a new user
  async create(userData) {
    try {
      const { username, email, password, favorite_mood } = userData;
      
      // Hash password
      const salt = await bcryptjs.genSalt(10);
      const hashedPassword = await bcryptjs.hash(password, salt);
      
      const [result] = await pool.query(
        'INSERT INTO users (username, email, password, favorite_mood) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, favorite_mood || 'happy']
      );
      
      const [newUser] = await pool.query(
        'SELECT id, username, email, favorite_mood FROM users WHERE id = ?',
        [result.insertId]
      );
      
      return newUser[0];
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error('Could not create user');
    }
  },
  
  // Update user
  async update(id, userData) {
    try {
      const { username, email, favorite_mood } = userData;
      
      await pool.query(
        'UPDATE users SET username = ?, email = ?, favorite_mood = ? WHERE id = ?',
        [username, email, favorite_mood, id]
      );
      
      return this.findById(id);
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Could not update user');
    }
  },
  
  // Update password
  async updatePassword(id, password) {
    try {
      const salt = await bcryptjs.genSalt(10);
      const hashedPassword = await bcryptjs.hash(password, salt);
      
      await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
      return true;
    } catch (error) {
      console.error('Error updating password:', error);
      throw new Error('Could not update password');
    }
  },
  
  // Match password
  async matchPassword(enteredPassword, hashedPassword) {
    return await bcryptjs.compare(enteredPassword, hashedPassword);
  },
  
  // Add to history
  async addToHistory(userId, historyData) {
    try {
      const { mood, track_id, track_name, artist_name } = historyData;
      
      await pool.query(
        'INSERT INTO user_history (user_id, mood, track_id, track_name, artist_name) VALUES (?, ?, ?, ?, ?)',
        [userId, mood, track_id, track_name, artist_name]
      );
      
      return true;
    } catch (error) {
      console.error('Error adding to history:', error);
      throw new Error('Could not add to history');
    }
  },
  
  // Get user history
  async getHistory(userId) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM user_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
        [userId]
      );
      
      return rows;
    } catch (error) {
      console.error('Error getting history:', error);
      throw new Error('Could not get user history');
    }
  },
  
  // Clear user history
  async clearHistory(userId) {
    try {
      await pool.query('DELETE FROM user_history WHERE user_id = ?', [userId]);
      return true;
    } catch (error) {
      console.error('Error clearing history:', error);
      throw new Error('Could not clear history');
    }
  }
};

module.exports = { User, initDatabase, pool }; 