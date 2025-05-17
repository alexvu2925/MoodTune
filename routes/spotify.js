var express = require('express');
var router = express.Router();
const spotifyApi = require('../spotify-api');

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
router.get('/search', (req, res) => {
  const { q } = req.query;

  if (!spotifyApi.getAccessToken()) {
    return res.status(401).send('Not authenticated with Spotify. Please login at /spotify/login');
  }

  spotifyApi.searchTracks(q)
    .then(searchData => {
      const firstTrack = searchData.body.tracks.items[0];

      if (!firstTrack) {
        return res.json({ message: 'No track found' });
      }

      const trackInfo = {
        uri: firstTrack.uri,
        name: firstTrack.name,
        artist: firstTrack.artists.map(artist => artist.name).join(', ')
      };

      res.json(trackInfo);
    })
    .catch(err => {
      console.error('Search Error:', err);
      res.status(500).send('Error occurred during search');
    });
});

module.exports = router;