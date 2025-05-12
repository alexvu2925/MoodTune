const User = require('../models/User');

// @desc    Update user details
// @route   PUT /api/users/update
// @access  Private
exports.updateUser = async (req, res, next) => {
  try {
    const { username, email, preferences } = req.body;
    
    // Create update object
    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (preferences) updateData.preferences = preferences;
    
    // Find and update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user history (moods and songs)
// @route   GET /api/users/history
// @access  Private
exports.getUserHistory = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        moods: user.history.moods || [],
        songs: user.history.songs || []
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Clear user history
// @route   DELETE /api/users/history
// @access  Private
exports.clearHistory = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, {
      'history.moods': [],
      'history.songs': []
    });
    
    res.status(200).json({
      success: true,
      message: 'History cleared successfully'
    });
  } catch (err) {
    next(err);
  }
}; 