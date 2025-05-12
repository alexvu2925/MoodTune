const axios = require('axios');
const querystring = require('querystring');

class SpotifyService {
  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID;
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    this.redirectUri = process.env.SPOTIFY_REDIRECT_URI;
    this.baseUrl = 'https://api.spotify.com/v1';
    this.authUrl = 'https://accounts.spotify.com/authorize';
    this.tokenUrl = 'https://accounts.spotify.com/api/token';
  }

  /**
   * Generate authorization URL for Spotify login
   * @param {string} state - State parameter for security
   * @returns {string} - Authorization URL
   */
  getAuthorizationUrl(state) {
    const scope = [
      'user-read-private',
      'user-read-email',
      'user-top-read',
      'playlist-read-private',
      'playlist-read-collaborative',
      'streaming',
      'user-library-read'
    ].join(' ');

    return `${this.authUrl}?${querystring.stringify({
      response_type: 'code',
      client_id: this.clientId,
      scope,
      redirect_uri: this.redirectUri,
      state,
      show_dialog: true
    })}`;
  }

  /**
   * Exchange authorization code for access token
   * @param {string} code - Authorization code from Spotify
   * @returns {Promise<object>} - Token response
   */
  async getAccessToken(code) {
    try {
      const response = await axios({
        method: 'post',
        url: this.tokenUrl,
        params: {
          grant_type: 'authorization_code',
          code,
          redirect_uri: this.redirectUri
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(
            `${this.clientId}:${this.clientSecret}`
          ).toString('base64')}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting access token:', error.message);
      throw error;
    }
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<object>} - New token response
   */
  async refreshAccessToken(refreshToken) {
    try {
      const response = await axios({
        method: 'post',
        url: this.tokenUrl,
        params: {
          grant_type: 'refresh_token',
          refresh_token: refreshToken
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(
            `${this.clientId}:${this.clientSecret}`
          ).toString('base64')}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error refreshing access token:', error.message);
      throw error;
    }
  }

  /**
   * Get user's profile information from Spotify
   * @param {string} accessToken - Spotify access token
   * @returns {Promise<object>} - User profile data
   */
  async getUserProfile(accessToken) {
    try {
      const response = await axios.get(`${this.baseUrl}/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting user profile:', error.message);
      throw error;
    }
  }

  /**
   * Search Spotify for tracks, artists, albums, or playlists
   * @param {string} query - Search query
   * @param {string} type - Type of search (track, artist, album, playlist)
   * @param {string} accessToken - Spotify access token
   * @param {number} limit - Maximum number of results (default: 20)
   * @returns {Promise<object>} - Search results
   */
  async search(query, type, accessToken, limit = 20) {
    try {
      const response = await axios.get(`${this.baseUrl}/search`, {
        params: {
          q: query,
          type,
          limit
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error searching Spotify:', error.message);
      throw error;
    }
  }

  /**
   * Get audio features for a track (valence, energy, danceability, etc.)
   * @param {string} trackId - Spotify track ID
   * @param {string} accessToken - Spotify access token
   * @returns {Promise<object>} - Audio features
   */
  async getAudioFeatures(trackId, accessToken) {
    try {
      const response = await axios.get(`${this.baseUrl}/audio-features/${trackId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting audio features:', error.message);
      throw error;
    }
  }

  /**
   * Get recommendations based on seed tracks, artists, genres, and audio features
   * @param {object} params - Recommendation parameters
   * @param {string} accessToken - Spotify access token
   * @returns {Promise<object>} - Recommendations
   */
  async getRecommendations(params, accessToken) {
    try {
      const response = await axios.get(`${this.baseUrl}/recommendations`, {
        params,
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting recommendations:', error.message);
      throw error;
    }
  }

  /**
   * Get recommendations based on mood parameters
   * @param {string} mood - User's mood (happy, sad, energetic, calm, etc.)
   * @param {string} accessToken - Spotify access token
   * @param {number} limit - Maximum number of results (default: 20)
   * @returns {Promise<object>} - Recommendations
   */
  async getRecommendationsByMood(mood, accessToken, limit = 20) {
    // Define mood parameters
    const moodParams = {
      happy: {
        target_valence: 0.8,
        min_valence: 0.6,
        target_energy: 0.7,
        min_energy: 0.5,
        target_danceability: 0.7
      },
      sad: {
        target_valence: 0.2,
        max_valence: 0.4,
        target_energy: 0.3,
        max_energy: 0.5
      },
      energetic: {
        target_energy: 0.9,
        min_energy: 0.7,
        target_tempo: 150,
        min_tempo: 120,
        target_danceability: 0.7
      },
      relaxed: {
        target_energy: 0.3,
        max_energy: 0.5,
        target_tempo: 90,
        max_tempo: 110,
        target_acousticness: 0.8
      },
      focused: {
        target_energy: 0.5,
        target_valence: 0.5,
        target_instrumentalness: 0.7,
        min_instrumentalness: 0.5
      }
    };

    // Get seed genres
    const genresResponse = await axios.get(`${this.baseUrl}/recommendations/available-genre-seeds`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    // Select appropriate seed genres based on mood
    let seedGenres;
    switch (mood) {
      case 'happy':
        seedGenres = ['pop', 'happy', 'dance', 'disco'].filter(genre => 
          genresResponse.data.genres.includes(genre)).slice(0, 2);
        break;
      case 'sad':
        seedGenres = ['sad', 'blues', 'indie', 'piano'].filter(genre => 
          genresResponse.data.genres.includes(genre)).slice(0, 2);
        break;
      case 'energetic':
        seedGenres = ['dance', 'electronic', 'edm', 'workout'].filter(genre => 
          genresResponse.data.genres.includes(genre)).slice(0, 2);
        break;
      case 'relaxed':
        seedGenres = ['ambient', 'chill', 'acoustic', 'sleep'].filter(genre => 
          genresResponse.data.genres.includes(genre)).slice(0, 2);
        break;
      case 'focused':
        seedGenres = ['study', 'classical', 'ambient', 'piano'].filter(genre => 
          genresResponse.data.genres.includes(genre)).slice(0, 2);
        break;
      default:
        seedGenres = ['pop', 'rock'].filter(genre => 
          genresResponse.data.genres.includes(genre)).slice(0, 2);
    }

    // Combine parameters
    const params = {
      seed_genres: seedGenres.join(','),
      limit,
      ...moodParams[mood] || {}
    };

    return this.getRecommendations(params, accessToken);
  }
}

module.exports = new SpotifyService(); 