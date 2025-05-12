const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  login,
  callback,
  searchSpotify,
  getRecommendations,
  getAudioFeatures,
  getMoodBasedRecommendations
} = require('../controllers/spotify');

// Authentication routes
router.get('/login', login);
router.get('/callback', callback);

// API routes (protected)
router.get('/search', protect, searchSpotify);
router.get('/recommendations', protect, getRecommendations);
router.get('/audio-features/:id', protect, getAudioFeatures);
router.get('/recommendations/mood/:mood', protect, getMoodBasedRecommendations);

module.exports = router; 