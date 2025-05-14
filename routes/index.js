const express = require('express');
const router = express.Router();
const querystring = require('querystring');
const axios = require('axios');
require('dotenv').config();

// Middleware to ensure user is authenticated (can disable for testing)
function checkAuthenticated(req, res, next) {
  // You can remove this if testing without login
  return next();
  // Uncomment if you want to restrict access to logged-in users:
  // if (req.isAuthenticated()) return next();
  // res.redirect('/users/login');
}

// Home page
router.get('/', checkAuthenticated, (req, res) => {
  res.sendFile('index.html', { root: 'public' });
});

// Spotify Login Redirect
router.get('/login/spotify', (req, res) => {
  const scope = 'user-read-private user-read-email';
  const authUrl = 'https://accounts.spotify.com/authorize?' +
    querystring.stringify({
      response_type: 'code',
      client_id: process.env.SPOTIFY_CLIENT_ID,
      scope: scope,
      redirect_uri: process.env.REDIRECT_URI
    });
  console.log('Redirecting to Spotify authUrl:', authUrl);
  res.redirect(authUrl);
});

// Spotify Callback
router.get('/callback', async (req, res) => {
  const code = req.query.code;
  try {
    const response = await axios.post('https://accounts.spotify.com/api/token',
      querystring.stringify({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: process.env.REDIRECT_URI
      }),
      {
        headers: {
          'Authorization': 'Basic ' + Buffer.from(
            process.env.SPOTIFY_CLIENT_ID + ':' + process.env.SPOTIFY_CLIENT_SECRET
          ).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    const { access_token, refresh_token } = response.data;


  // Redirect to homepage with token in URL
  res.redirect(`/?token=${access_token}`);

  } catch (error) {
    console.error('Spotify token error:', error.response?.data || error.message);
    res.status(500).send('Failed to authenticate with Spotify.');
  }
});

// Get mood-based recommendations
router.get('/recommendations', async (req, res) => {
  const access_token = req.query.token;
  if (!access_token) {
    return res.status(401).send('Missing access token');
  }

  const url = 'https://api.spotify.com/v1/recommendations?limit=10&seed_genres=pop';

  console.log('Making manual GET to:', url);

  try {
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    console.log('Spotify recommendation response:', response.data);

    const tracks = response.data.tracks.map(track => ({
      name: track.name,
      artist: track.artists[0].name,
      album: track.album.name,
      preview_url: track.preview_url,
      spotify_track_id: track.id
    }));

    res.json(tracks);
  } catch (error) {
    if (error.response) {
      console.error('Spotify error response:', error.response.status, error.response.data);
      res.status(500).json({ error: error.response.data });
    } else {
      console.error('Spotify error:', error.message);
      res.status(500).json({ error: error.message });
    }
  }
});



module.exports = router;
