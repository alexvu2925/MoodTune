var express = require('express');
var router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');

// In-memory user storage (replace with database in production)
const users = [];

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
initializePassport(
  passport,
  (email) => users.find((user) => user.email === email),
  (id) => users.find((user) => user.id === id)
);

/* GET users listing */
router.get('/', (req, res) => {
  res.json(users);
});

/* GET register page */
router.get('/register', checkNotAuthenticated, (req, res) => {
  res.sendFile('RegisterPage.html', { root: 'public' }); // We’ll create this later
});

/* POST to register a new user */
router.post('/register', checkNotAuthenticated, async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    users.push({
      id: Date.now().toString(),
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword
    });
    res.redirect('/users/login');
  } catch (error) {
    res.redirect('/users/register');
  }
});

/* GET login page */
router.get('/login', checkNotAuthenticated, (req, res) => {
  res.sendFile('LoginPage.html', { root: 'public' }); // Serve the static HTML file
});

/* POST to login */
router.post('/login', checkNotAuthenticated, passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/users/login',
  failureFlash: true
}));

/* DELETE to logout */
router.delete('/logout', (req, res) => {
  req.logOut((err) => { // Add callback for async logout
    if (err) return next(err);
    res.redirect('/users/login');
  });
});

module.exports = router;