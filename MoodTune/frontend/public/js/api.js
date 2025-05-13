// API Module - Handles API calls to the backend
const API = (() => {
  // API base URL
  const baseUrl = '/api';
  
  // Parse response
  const parseResponse = async (response) => {
    const data = await response.json();
    
    if (!response.ok) {
      // Check if user not authenticated
      if (response.status === 401) {
        // Clear user info and redirect to login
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
        body: JSON.stringify(userData),
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    },
    
    login: async (userData) => {
      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    },
    
    logout: async () => {
      const response = await fetch(`${baseUrl}/auth/logout`, {
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    },
    
    getProfile: async () => {
      const response = await fetch(`${baseUrl}/auth/me`, {
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    },
    
    updateProfile: async (userData) => {
      const response = await fetch(`${baseUrl}/users/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    },
    
    // User history
    getUserHistory: async () => {
      const response = await fetch(`${baseUrl}/users/history`, {
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    },
    
    clearHistory: async () => {
      const response = await fetch(`${baseUrl}/users/history`, {
        method: 'DELETE',
        credentials: 'include' // Important for cookies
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
      
      const response = await fetch(url, { 
        credentials: 'include' // Important for cookies
      });
      
      const data = await parseResponse(response);
      
      return data.data.tracks.items;
    },
    
    // Get recommendations based on mood
    getMoodBasedRecommendations: async (mood) => {
      const url = `${baseUrl}/spotify/recommendations/mood/${mood}`;
      
      const response = await fetch(url, { 
        credentials: 'include' // Important for cookies
      });
      
      const data = await parseResponse(response);
      
      return data.data.tracks;
    },
    
    // Get audio features (valence, energy, danceability) for a track
    getAudioFeatures: async (trackId) => {
      const url = `${baseUrl}/spotify/audio-features/${trackId}`;
      
      const response = await fetch(url, { 
        credentials: 'include' // Important for cookies
      });
      
      return parseResponse(response);
    }
  };
})(); 