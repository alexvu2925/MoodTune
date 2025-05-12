const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  updateUser,
  getUserHistory,
  clearHistory
} = require('../controllers/user');

// Routes
router.put('/update', protect, updateUser);
router.get('/history', protect, getUserHistory);
router.delete('/history', protect, clearHistory);

module.exports = router; 