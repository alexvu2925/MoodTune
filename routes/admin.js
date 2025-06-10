const express = require('express');
const router = express.Router();
const db = require('./db'); // Ensure this path is correct

// Middleware to check if the user is an administrator
function checkAdmin(req, res, next) {
    // In a real application, you would have a more robust way to check for admin privileges.
    // For this example, we'll check if the logged-in user's email is 'admin@moodtune.com.au'.
    if (req.isAuthenticated() && req.user.email === 'admin@moodtune.com.au') {
        return next();
    }
    // If not an admin, redirect to the home page or show an error
    res.redirect('/');
}


// GET admin dashboard page
router.get('/', checkAdmin, (req, res) => {
    // This will now correctly serve the admin.html file from the public directory
    res.sendFile('admin.html', { root: 'public' });
});


// GET all users for the admin dashboard
router.get('/users', checkAdmin, (req, res) => {
    const sql = 'SELECT user_id, username, email, created_at FROM Users';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Database Query Error:', err);
            return res.status(500).json({ message: 'Error fetching users from database.' });
        }
        res.json(results);
    });
});

// DELETE a user
router.delete('/users/:id', checkAdmin, (req, res) => {
    const userId = req.params.id;
    const sql = 'DELETE FROM Users WHERE user_id = ?';

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error('Database Delete Error:', err);
            return res.status(500).json({ message: 'Error deleting user.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.status(200).json({ message: 'User deleted successfully.' });
    });
});

module.exports = router;
