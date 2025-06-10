const session = require('express-session');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var dotenv = require('dotenv');

var adminRouter = require('./routes/admin');
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var spotifyRouter = require('./routes/spotify');

var app = express();

// Load environment variables if not in production
dotenv.config();
  console.log('Loaded Environment Variables:', {
    CLIENT_ID: process.env.CLIENT_ID,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    REDIRECT_URL: process.env.REDIRECT_URL,
    SESSION_SECRET: process.env.SESSION_SECRET
  });

// Middleware
app.use('/admin', adminRouter);
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(require('express-flash')());
app.use(require('express-session')({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false
}));
const flash = require('connect-flash');
app.use(flash());
app.use(require('passport').initialize());
app.use(require('passport').session());
app.use(require('method-override')('_method'));

// Mount routes
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/spotify', spotifyRouter);

app.use(express.static(path.join(__dirname, 'public')));

module.exports = app;
