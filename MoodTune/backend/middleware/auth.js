// Authentication middleware for session-based auth using Passport
const { User } = require('../models/User');

// Middleware to protect routes
const protect = (req, res, next) => {
  // Check if user is authenticated through Passport
  if (req.isAuthenticated()) {
    return next();
  }

  // If not authenticated
  return res.status(401).json({
    success: false,
    message: 'Not authorized to access this route'
  });
};

// Middleware to pass current user to response locals
const passUserToLocals = async (req, res, next) => {
  if (req.isAuthenticated() && req.user) {
    res.locals.user = req.user;
  }
  next();
};

module.exports = {
  protect,
  passUserToLocals
}; 