var express = require('express');
var router = express.Router();
const db = require('./db'); // Assumes db.js is in the same routes/ folder

/**
 * Middleware to ensure the user is authenticated for API requests.
 * Instead of redirecting, it sends a 401 Unauthorized status with a JSON message.
 */
function checkApiAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.status(401).json({ message: 'Authentication required. Please log in.' });
}

// Apply this middleware to all API routes in this file
router.use(checkApiAuthenticated);


// --- API Routes for the Profile Page ---

/**
 * GET /profile/
 * Fetches all data needed for the profile page: user info and saved tracks.
 */
router.get('/', (req, res) => {
    try {
        // User's basic data is already in req.user from the Passport session
        const user = {
            userId: req.user.user_id,
            name: req.user.name,
            email: req.user.email,
            // Send the raw date for the edit form and a formatted one for display
            rawDateOfBirth: req.user.date_of_birth,
            dateOfBirth: req.user.date_of_birth ? new Date(req.user.date_of_birth).toLocaleDateString() : 'Not provided',
            address: req.user.address || 'Not provided',
            avatar: req.user.avatar || '/images/default-avatar.png'
        };

        // Fetch the user's saved songs from the SavedTracks table
        const savedSongsQuery = 'SELECT * FROM SavedTracks WHERE user_id = ? ORDER BY saved_at DESC';
        db.query(savedSongsQuery, [req.user.user_id], (err, songs) => {
            if (err) {
                console.error('Error fetching saved songs:', err);
                return res.status(500).json({ message: 'Error fetching your saved songs.' });
            }
            // Send both user data and their saved songs in one JSON response
            res.json({ user, savedSongs: songs });
        });
    } catch (error) {
        console.error('Error in profile data route:', error);
        res.status(500).json({ message: 'Internal server error while building profile.' });
    }
});

/**
 * PUT /profile/
 * Updates the current user's profile information.
 */
router.put('/', (req, res) => {
    const { name, date_of_birth, address } = req.body;
    const userId = req.user.user_id;

    if (!name || !date_of_birth) {
        return res.status(400).json({ message: 'Name and Date of Birth are required.' });
    }

    const sql = `
        UPDATE Users
        SET name = ?, date_of_birth = ?, address = ?
        WHERE user_id = ?`;

    const values = [name, date_of_birth, address || null, userId];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('DB Error updating profile:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ message: 'That username is already taken.' });
            }
            return res.status(500).json({ message: 'Failed to update profile due to a server error.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // Also update the user object in the session to reflect the changes immediately
        req.user.name = name;
        req.user.date_of_birth = date_of_birth;
        req.user.address = address;

        res.status(200).json({ message: 'Profile updated successfully!' });
    });
});


/**
 * POST /profile/save-track
 * Saves a track to the current user's list.
 */
router.post('/save-track', (req, res) => {
    const { id, name, artist, album, artwork, spotify_url } = req.body;
    const userId = req.user.user_id;

    if (!id || !name || !artist) {
        return res.status(400).json({ message: 'Missing essential track information.' });
    }

    const sql = `
        INSERT INTO SavedTracks (user_id, spotify_track_id, track_name, artist, album, artwork, spotify_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE spotify_track_id=spotify_track_id`; // Prevents duplicates

    const values = [userId, id, name, artist, album, artwork, spotify_url];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('DB Error saving track:', err);
            return res.status(500).json({ message: 'Failed to save track due to a server error.' });
        }
        if (result.affectedRows > 0) {
            res.status(201).json({ message: 'Track saved!' });
        } else {
            res.status(200).json({ message: 'Track is already in your list.' });
        }
    });
});


/**
 * DELETE /profile/saved-track/:trackId
 * Removes a specific track from the user's saved list.
 */
router.delete('/saved-track/:trackId', (req, res) => {
    const { trackId } = req.params;
    const userId = req.user.user_id;

    if (!trackId) {
        return res.status(400).json({ message: 'Missing track ID.' });
    }

    const sql = 'DELETE FROM SavedTracks WHERE user_id = ? AND spotify_track_id = ?';
    db.query(sql, [userId, trackId], (err, result) => {
        if (err) {
            console.error('DB Error deleting track:', err);
            return res.status(500).json({ message: 'Failed to remove track.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Track not found in your list.' });
        }
        res.status(200).json({ message: 'Track removed from your list.' });
    });
});


module.exports = router;
