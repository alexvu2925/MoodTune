var express = require('express');
var router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');
const db = require('./db');
const { v4: uuidv4 } = require('uuid');


// In-memory user storage (replace with database in production)
// const users = [];

// Middleware to check if user is authenticated
function checkAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/users/login');
}

// Middleware to check if user is not authenticated
function checkNotAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return res.redirect('/');
  }
  next();
}

// Initialize passport with user lookup functions
const initializePassport = require('../passport-config');
initializePassport(passport);

/* GET users listing */
//router.get('/', (req, res) => {
  //res.json(users);
//});

router.get('/', (req, res) => {
  res.send('User endpoint active.');
});

/* GET register page */
router.get('/register', checkNotAuthenticated, (req, res) => {
  const errorMessages = req.flash('error');
  const errorParam = errorMessages.length ? `?error=${encodeURIComponent(errorMessages[0])}` : '';
  res.redirect(`/RegisterPage.html${errorParam}`);
});

/* POST to register a new user */
router.post('/register', checkNotAuthenticated, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    const sql = `
      INSERT INTO Users (user_id, username, email, password, created_at)
      VALUES (?, ?, ?, ?, NOW())
    `;

    db.query(sql, [userId, username, email, hashedPassword], (err, result) => {
      if (err) {
        console.error('Database Insert Error:', err);
        if (err.code === 'ER_DUP_ENTRY') {
          req.flash('error', 'duplicate');
        } else {
          req.flash('error', 'register_failed');
        }
        return res.redirect('/users/register');
      }
      res.redirect('/users/login');
    });
  } catch (err) {
    console.error('Registration Error:', err);
    req.flash('error', 'register_failed');
    res.redirect('/users/register');
  }
});


/* GET login page */
router.get('/login', checkNotAuthenticated, (req, res) => {
  const errorMessages = req.flash('error');
  const error = errorMessages.length ? 'invalid_credentials' : '';
  res.redirect(`/LoginPage.html${error ? '?error=' + encodeURIComponent(error) : ''}`);
});


/* POST to login */
router.post('/login', checkNotAuthenticated, passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/users/login',
  failureFlash: true
}));

/* DELETE to logout */
router.delete('/logout', (req, res, next) => {
  req.logOut((err) => { // Add callback for async logout
    if (err) return next(err);
    return res.redirect('/users/login');
  });
});

module.exports = router;
