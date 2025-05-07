const express = require('express');
const router = express.Router();
const db = require('./db'); // adjust to '../db' if db.js is outside the routes folder

// GET /users (optional test route)
router.get('/', function(req, res) {
  res.send('respond with a resource');
});

// POST /users/register - Register a new user
router.post('/register', (req, res) => {
  const { username, email, password, favorite_mood } = req.body;

  const query = `
    INSERT INTO Users (user_id, username, email, password, favorite_mood, created_at)
    VALUES (UUID(), ?, ?, ?, ?, NOW())
  `;

  db.query(query, [username, email, password, favorite_mood], (err, result) => {
    if (err) {
      console.error('Error during registration:', err);
      return res.status(500).send('Error registering user');
    }
    res.status(201).send('✅ User registered successfully');
  });
});

// POST /users/login - Authenticate user
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  const query = `SELECT * FROM Users WHERE email = ? AND password = ?`;

  db.query(query, [email, password], (err, results) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).send('Login failed');
    }
    if (results.length === 0) {
      return res.status(401).send('Invalid email or password');
    }
    res.status(200).json({ message: '✅ Login successful', user: results[0] });
  });
});

module.exports = router;