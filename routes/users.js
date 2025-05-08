const express = require('express');
const router = express.Router();
const db = require('./db'); // adjust to '../db' if db.js is outside the routes folder
// Import bcrypt for password hashing
const bcrypt = require('bcryptjs');

// GET /users (optional test route)
router.get('/', function(req, res) {
  res.send('respond with a resource');
});

// POST /users/register - Register a new user
router.post('/register', (req, res) => {
  const { username, email, password, favorite_mood } = req.body;

  // Check if the input is valid
  if (!username || !email || !password || !favorite_mood) {
    return res.status(400).json({ message: 'Username, email, password, and favorite_mood are required' });
  }

  // Hash the password before storing it
  var saltRounds = 10;

  bcrypt.hash(password, saltRounds, function(err, hash) {
    if (err) {
      console.error('Hashing error:', err);
      return res.status(500).json({ message: 'Error hashing password' });
    }

    const query = `
      INSERT INTO Users (user_id, username, email, password, favorite_mood, created_at)
      VALUES (UUID(), ?, ?, ?, ?, NOW())
    `;

    db.query(query, [username, email, hash, favorite_mood], (databaseError, result) => {
      if (databaseError) {
        console.error('Database error:', databaseError);
        // Check for database error like duplicate entry
        if (databaseError.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: 'Email already exists' });
        }
        return res.status(500).json({ message: 'Registering error: Database operation failed' });
      }
      res.status(201).json({ message: 'User registered successfully' });
    });
  });
});

// POST /users/login - Authenticate user
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  // Check if input is valid
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // Query to find the user by email
  const query = `SELECT * FROM Users WHERE email = ? AND password = ?`;

  db.query(query, [email, password], (err, results) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).send('Login failed');
    }
    if (results.length === 0) {
      return res.status(401).send('Invalid email or password');
    }

    const user = results[0];
    // Compare the hashed password with the provided password
    bcrypt.compare(password, user.password, (compareErr, isMatch) => {
      if (compareErr) {
        console.error('Password comparison error:', compareErr);
        return res.status(500).send('Login failed');
      }
      if (isMatch) {
        // Sent user data without password
      }
      if (!isMatch) {
        return res.status(401).send('Invalid email or password');
      }
    });
    res.status(200).json({ message: '✅ Login successful', user: results[0] });
  });
});

module.exports = router;