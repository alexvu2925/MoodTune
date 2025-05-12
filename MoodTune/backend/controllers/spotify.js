const crypto = require('crypto');
const User = require('../models/User');
const spotifyService = require('../services/spotify');

// @desc    Login with Spotify
// @route   GET /api/spotify/login
// @access  Public
exports.login = (req, res) => {
  // Generate random state for security
  const state = crypto.randomBytes(16).toString('hex');
  
  // Store state in session to validate callback
  req.session.spotifyState = state;
  
  // Generate authorization URL
  const authUrl = spotifyService.getAuthorizationUrl(state);
  
  // Redirect to Spotify authorization
  res.redirect(authUrl);
};

// @desc    Handle Spotify callback
// @route   GET /api/spotify/callback
// @access  Public
exports.callback = async (req, res, next) => {
  try {
    const { code, state } = req.query;
    const storedState = req.session.spotifyState;
    
    // Validate state parameter
    if (!state || state !== storedState) {
      return res.status(400).json({
        success: false,
        message: 'State mismatch'
      });
    }
    
    // Clear state from session
    req.session.spotifyState = null;
    
    // Exchange code for tokens
    const tokenResponse = await spotifyService.getAccessToken(code);
    
    // If user is logged in, save tokens to user
    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, {
        'spotify.accessToken': tokenResponse.access_token,
        'spotify.refreshToken': tokenResponse.refresh_token,
        'spotify.expiresIn': tokenResponse.expires_in,
        'spotify.tokenUpdatedAt': Date.now()
      });
    } else {
      // Store tokens in session for non-logged in users
      req.session.spotifyTokens = {
        accessToken: tokenResponse.access_token,
        refreshToken: tokenResponse.refresh_token,
        expiresIn: tokenResponse.expires_in,
        tokenUpdatedAt: Date.now()
      };
    }
    
    // Redirect to frontend
    res.redirect(process.env.FRONTEND_URL || '/');
  } catch (err) {
    next(err);
  }
};

// @desc    Search Spotify
// @route   GET /api/spotify/search
// @access  Private
exports.searchSpotify = async (req, res, next) => {
  try {
    const { q, type = 'track', limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search query'
      });
    }
    
    // Get access token
    const accessToken = await getAccessToken(req);
    
    // Search Spotify
    const results = await spotifyService.search(q, type, accessToken, limit);
    
    res.status(200).json({
      success: true,
      data: results
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recommendations
// @route   GET /api/spotify/recommendations
// @access  Private
exports.getRecommendations = async (req, res, next) => {
  try {
    // Get access token
    const accessToken = await getAccessToken(req);
    
    // Get recommendations
    const recommendations = await spotifyService.getRecommendations(req.query, accessToken);
    
    res.status(200).json({
      success: true,
      data: recommendations
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get audio features for a track
// @route   GET /api/spotify/audio-features/:id
// @access  Private
exports.getAudioFeatures = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a track ID'
      });
    }
    
    // Get access token
    const accessToken = await getAccessToken(req);
    
    // Get audio features
    const audioFeatures = await spotifyService.getAudioFeatures(id, accessToken);
    
    res.status(200).json({
      success: true,
      data: audioFeatures
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recommendations based on mood
// @route   GET /api/spotify/recommendations/mood/:mood
// @access  Private
exports.getMoodBasedRecommendations = async (req, res, next) => {
  try {
    const { mood } = req.params;
    const { limit = 20 } = req.query;
    
    if (!mood) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a mood'
      });
    }
    
    // Get access token
    const accessToken = await getAccessToken(req);
    
    // Get recommendations based on mood
    const recommendations = await spotifyService.getRecommendationsByMood(mood, accessToken, limit);
    
    // Log mood to user history if authenticated
    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: {
          'history.moods': {
            mood,
            timestamp: Date.now()
          }
        }
      });
    }
    
    res.status(200).json({
      success: true,
      data: recommendations
    });
  } catch (err) {
    next(err);
  }
};

// Helper function to get access token
async function getAccessToken(req) {
  // If user is logged in and has Spotify tokens
  if (req.user && req.user.spotify && req.user.spotify.accessToken) {
    // Check if token is expired
    const expirationTime = new Date(req.user.spotify.tokenUpdatedAt);
    expirationTime.setSeconds(expirationTime.getSeconds() + req.user.spotify.expiresIn);
    
    if (expirationTime > new Date()) {
      // Token still valid
      return req.user.spotify.accessToken;
    } else {
      // Refresh token
      const tokenResponse = await spotifyService.refreshAccessToken(req.user.spotify.refreshToken);
      
      // Update user with new tokens
      await User.findByIdAndUpdate(req.user.id, {
        'spotify.accessToken': tokenResponse.access_token,
        'spotify.expiresIn': tokenResponse.expires_in,
        'spotify.tokenUpdatedAt': Date.now()
      });
      
      return tokenResponse.access_token;
    }
  } 
  // If tokens are in session for non-logged in users
  else if (req.session.spotifyTokens) {
    // Check if token is expired
    const expirationTime = new Date(req.session.spotifyTokens.tokenUpdatedAt);
    expirationTime.setSeconds(expirationTime.getSeconds() + req.session.spotifyTokens.expiresIn);
    
    if (expirationTime > new Date()) {
      // Token still valid
      return req.session.spotifyTokens.accessToken;
    } else {
      // Refresh token
      const tokenResponse = await spotifyService.refreshAccessToken(req.session.spotifyTokens.refreshToken);
      
      // Update session with new tokens
      req.session.spotifyTokens = {
        accessToken: tokenResponse.access_token,
        refreshToken: req.session.spotifyTokens.refreshToken,
        expiresIn: tokenResponse.expires_in,
        tokenUpdatedAt: Date.now()
      };
      
      return tokenResponse.access_token;
    }
  } else {
    // No token available
    throw new Error('No Spotify access token available. Please login with Spotify first.');
  }
} 