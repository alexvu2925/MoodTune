var express = require('express');
var router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');
const db = require('./db');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');

// Multer setup for avatar uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/avatars/');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${file.fieldname}${ext}`);
  }
});
const upload = multer({ storage: storage });

// Middleware to check authentication
function checkAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/users/login');
}

function checkNotAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return res.redirect('/');
  next();
}

// Initialize passport
const initializePassport = require('../passport-config');
initializePassport(passport);

/* GET register page */
router.get('/register', checkNotAuthenticated, (req, res) => {
  const errorMessages = req.flash('error');
  const errorParam = errorMessages.length ? `?error=${encodeURIComponent(errorMessages[0])}` : '';
  res.redirect(`/RegisterPage.html${errorParam}`);
});

/* POST register */
router.post(
  '/register',
  upload.single('avatar'),
  checkNotAuthenticated,
  [
    body('username').trim().escape(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirm_password').exists().withMessage('Please confirm your password'),
    body('date_of_birth').isDate().withMessage('Invalid date of birth'),
    body('address').trim().escape()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array()[0].msg);
      return res.redirect('/users/register');
    }

    const { username, email, password, confirm_password, date_of_birth, address } = req.body;

    if (password !== confirm_password) {
      req.flash('error', 'Passwords do not match.');
      return res.redirect('/users/register');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = uuidv4();
      const avatarPath = req.file ? `/uploads/avatars/${req.file.filename}` : null;

      const sql = `
        INSERT INTO Users (user_id, name, email, password, created_at, date_of_birth, address, avatar, is_admin)
        VALUES (?, ?, ?, ?, NOW(), ?, ?, ?, 0)
      `;

      db.query(sql, [userId, username, email, hashedPassword, date_of_birth, address, avatarPath], (err, result) => {
        if (err) {
          console.error('Database Insert Error:', err);
          if (err.code === 'ER_DUP_ENTRY') {
            req.flash('error', 'That name or email is already in use.');
          } else {
            req.flash('error', 'Registration failed. Please try again.');
          }
          return res.redirect('/users/register');
        }
        res.redirect('/users/login');
      });
    } catch (err) {
      console.error('Registration Error:', err);
      req.flash('error', 'Something went wrong. Please try again.');
      res.redirect('/users/register');
    }
  }
);

/* GET login page */
router.get('/login', checkNotAuthenticated, (req, res) => {
  const errorMessages = req.flash('error');
  const error = errorMessages.length ? 'invalid_credentials' : '';
  res.redirect(`/LoginPage.html${error ? '?error=' + encodeURIComponent(error) : ''}`);
});

/* POST login */
router.post('/login', checkNotAuthenticated, passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/users/login',
  failureFlash: true
}));

/* DELETE logout */
router.delete('/logout', (req, res, next) => {
  req.logOut((err) => {
    if (err) return next(err);
    res.redirect('/users/login');
  });
});

// GET /users/status - Check authentication status
router.get('/status', (req, res) => {
  if (req.isAuthenticated() && req.user) {
    // If user is logged in, send back their data
    res.json({
      loggedIn: true,
      user: {
        // Note: Your DB schema uses 'name' for the username column
        username: req.user.name,
        email: req.user.email
      }
    });
  } else {
    // If user is not logged in
    res.json({ loggedIn: false });
  }
});

module.exports = router;
