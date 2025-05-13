var express = require('express');
var router = express.Router();

/* GET home page */
router.get('/', checkAuthenticated, (req, res) => {
  res.sendFile('index.html', { root: 'public' });
});

function checkAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/users/login');
}

module.exports = router;