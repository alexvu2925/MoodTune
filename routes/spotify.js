var express = require('express');
var router = express.Router();
const spotifyApi = require('../spotify-api');
const db = require('./db');

// Route handler for the login endpoint
router.get('/login', (req, res) => {
    if (!spotifyApi.getClientId()) {
        return res.status(500).send('Spotify API client ID is not configured. Please set CLIENT_ID in .env');
      }
      const scopes = ['user-read-private', 'user-read-email', 'user-read-playback-state', 'user-modify-playback-state'];
      const authUrl = spotifyApi.createAuthorizeURL(scopes);
      console.log('Generated Spotify Auth URL:', authUrl); // Debug log
      res.redirect(authUrl);
    });

// Route handler for the callback endpoint
router.get('/callback', (req, res) => {
  const error = req.query.error;
  const code = req.query.code;

  if (error) {
    console.error('Callback Error:', error);
    res.send(`Callback Error: ${error}`);
    return;
  }

  spotifyApi.authorizationCodeGrant(code).then(data => {
    const accessToken = data.body['access_token'];
    const refreshToken = data.body['refresh_token'];
    const expiresIn = data.body['expires_in'];

    // Store tokens in the Spotify API instance
    spotifyApi.setAccessToken(accessToken);
    spotifyApi.setRefreshToken(refreshToken);

    // Store tokens in the session for client-side use
    req.session.spotifyAccessToken = accessToken;
    req.session.spotifyRefreshToken = refreshToken;

    console.log('The access token is ' + accessToken);
    console.log('The refresh token is ' + refreshToken);

    // Redirect to the index page after successful login
    res.redirect('/');

    // Refresh the access token periodically
    setInterval(async () => {
      try {
        const data = await spotifyApi.refreshAccessToken();
        const accessTokenRefreshed = data.body['access_token'];
        spotifyApi.setAccessToken(accessTokenRefreshed);
        req.session.spotifyAccessToken = accessTokenRefreshed;
      } catch (err) {
        console.error('Token Refresh Error:', err);
      }
    }, expiresIn / 2 * 1000);
  }).catch(error => {
    console.error('Error getting Tokens:', error);
    res.send('Error getting tokens');
  });
});

// Route handler for the search endpoint
router.get('/search', async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim() === '') {
    return res.status(400).json({ message: 'Missing search query' });
  }

  if (!spotifyApi.getAccessToken()) {
    return res.status(401).json({ message: 'Not authenticated with Spotify. Please login at /spotify/login' });
  }

  try {
    const searchData = await spotifyApi.searchTracks(q);
    const tracks = searchData.body.tracks.items;

    if (!tracks || tracks.length === 0) {
      return res.json({ tracks: [] }); // Send empty list to match frontend
    }

    const trackList = tracks.map(track => ({
      name: track.name,
      artist: track.artists.map(artist => artist.name).join(', '),
      album: track.album.name,
      artwork: track.album.images?.[0]?.url || 'https://placehold.co/150x150?text=No+Art',
      spotify_url: track.external_urls?.spotify || '#'
    }));

    res.json({ tracks: trackList }); // 🚨 Make sure it's wrapped as { tracks: [...] }
  } catch (err) {
    console.error('Spotify Search Error:', err);
    res.status(500).json({ message: 'Error occurred during search' });
  }
});

// suggestions
router.get('/recommendations', async (req, res) => {
  const { mood } = req.query;

  if (!mood || mood.trim() === '') {
    return res.status(400).json({ message: 'Missing mood keyword' });
  }

  if (!spotifyApi.getAccessToken()) {
    return res.status(401).json({ message: 'Not authenticated with Spotify. Please login at /spotify/login' });
  }

  // Mood-to-keywords map
  const moodKeywords = {
    happy: 'feel good upbeat fun sunshine joy smile party cheerful celebration happy',
    sad: 'sad heartbreak lonely crying broken missing you lost sorrow tears pain',
    energetic: 'energetic hype workout dance power intense fast pump running boost',
    relaxed: 'relaxed chill calm mellow smooth acoustic peaceful easy soft unwind',
    focused: 'focused concentration study lo-fi instrumental ambient deep work thinking coding'
  };

  const keyword = moodKeywords[mood.toLowerCase()] || mood; // fallback to original mood word

  try {
    const searchData = await spotifyApi.searchTracks(keyword, { limit: 10, market: 'AU' });
    const tracks = searchData.body.tracks.items;

    if (!tracks.length) {
      return res.json({ tracks: [] });
    }

    const results = tracks.map(track => ({
      name: track.name,
      artist: track.artists.map(a => a.name).join(', '),
      album: track.album.name,
      artwork: track.album.images?.[0]?.url || 'https://placehold.co/150x150?text=No+Art',
      spotify_url: track.external_urls?.spotify || '#'
    }));

    res.json({ tracks: results });
  } catch (err) {
    console.error('Mood Search Error:', err);
    res.status(500).json({ message: 'Failed to search by mood' });
  }
});

// Like a song
router.post('/:id/like', (req, res) => {
  const songId = req.params.id;
  const userId = req.user ? req.user.user_id : null; // adjust based on your auth
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  // Insert or update feedback
  db.query(
    `INSERT INTO Feedbacks (user_id, spotify_track_id, thumbs_up)
     VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE thumbs_up=1`,
    [userId, songId],
    (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ success: true });
    }
  );
});

// Dislike a song
router.post('/:id/dislike', (req, res) => {
  const songId = req.params.id;
  const userId = req.user ? req.user.user_id : null;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  db.query(
    `INSERT INTO Feedbacks (user_id, spotify_track_id, thumbs_up)
     VALUES (?, ?, 0)
     ON DUPLICATE KEY UPDATE thumbs_up=0`,
    [userId, songId],
    (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ success: true });
    }
  );
});


module.exports = router;