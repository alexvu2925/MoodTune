// API Module - Handles API calls to the backend
const API = (() => {
  // API base URL
  const baseUrl = '/api';
  
  // Get auth token from localStorage
  const getToken = () => localStorage.getItem('token');
  
  // Headers with auth token
  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`
  });
  
  // Parse response
  const parseResponse = async (response) => {
    const data = await response.json();
    
    if (!response.ok) {
      // Check if token expired
      if (response.status === 401) {
        // Clear token and redirect to login
        Auth.logout();
      }
      
      throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
  };
  
  // API calls
  return {
    // Auth API calls
    register: async (userData) => {
      const response = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      
      return parseResponse(response);
    },
    
    login: async (userData) => {
      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      
      return parseResponse(response);
    },
    
    logout: async () => {
      const response = await fetch(`${baseUrl}/auth/logout`, {
        headers: authHeaders()
      });
      
      return parseResponse(response);
    },
    
    getProfile: async () => {
      const response = await fetch(`${baseUrl}/auth/me`, {
        headers: authHeaders()
      });
      
      return parseResponse(response);
    },
    
    updateProfile: async (userData) => {
      const response = await fetch(`${baseUrl}/users/update`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(userData)
      });
      
      return parseResponse(response);
    },
    
    // User history
    getUserHistory: async () => {
      const response = await fetch(`${baseUrl}/users/history`, {
        headers: authHeaders()
      });
      
      return parseResponse(response);
    },
    
    clearHistory: async () => {
      const response = await fetch(`${baseUrl}/users/history`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      
      return parseResponse(response);
    },
    
    // Spotify API calls
    // Spotify login
    loginWithSpotify: () => {
      window.location.href = `${baseUrl}/spotify/login`;
    },
    
    // Search tracks
    searchTracks: async (query) => {
      const url = `${baseUrl}/spotify/search?q=${encodeURIComponent(query)}&type=track`;
      
      let headers = { 'Content-Type': 'application/json' };
      if (getToken()) {
        headers = authHeaders();
      }
      
      const response = await fetch(url, { headers });
      const data = await parseResponse(response);
      
      return data.data.tracks.items;
    },
    
    // Get recommendations based on mood
    getMoodBasedRecommendations: async (mood) => {
      const url = `${baseUrl}/spotify/recommendations/mood/${mood}`;
      
      let headers = { 'Content-Type': 'application/json' };
      if (getToken()) {
        headers = authHeaders();
      }
      
      const response = await fetch(url, { headers });
      const data = await parseResponse(response);
      
      return data.data.tracks;
    },
    
    // Get audio features (valence, energy, danceability) for a track
    getAudioFeatures: async (trackId) => {
      const url = `${baseUrl}/spotify/audio-features/${trackId}`;
      
      let headers = { 'Content-Type': 'application/json' };
      if (getToken()) {
        headers = authHeaders();
      }
      
      const response = await fetch(url, { headers });
      return parseResponse(response);
    }
  };
})(); 