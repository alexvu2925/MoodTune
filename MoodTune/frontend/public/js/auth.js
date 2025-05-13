// Auth Module - Handles user authentication
const Auth = (() => {
  // DOM Elements
  let loginBtn, registerBtn, logoutBtn, profileBtn;
  let loginModal, registerModal, profileModal;
  let loginForm, registerForm, profileForm;
  let spotifyLoginBtn;
  
  // Modal close buttons
  let closeButtons;
  
  // State
  let isAuthenticated = false;
  let currentUser = null;
  
  // Initialize auth
  const init = () => {
    // Get DOM elements
    loginBtn = document.getElementById('login-btn');
    registerBtn = document.getElementById('register-btn');
    logoutBtn = document.getElementById('logout-btn');
    profileBtn = document.getElementById('profile-btn');
    
    loginModal = document.getElementById('login-modal');
    registerModal = document.getElementById('register-modal');
    profileModal = document.getElementById('profile-modal');
    
    loginForm = document.getElementById('login-form');
    registerForm = document.getElementById('register-form');
    profileForm = document.getElementById('profile-form');
    
    spotifyLoginBtn = document.getElementById('spotify-login');
    
    closeButtons = document.querySelectorAll('.close');
    
    // Event listeners
    loginBtn.addEventListener('click', showLoginModal);
    registerBtn.addEventListener('click', showRegisterModal);
    logoutBtn.addEventListener('click', logout);
    profileBtn.addEventListener('click', showProfileModal);
    
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    profileForm.addEventListener('submit', handleUpdateProfile);
    
    spotifyLoginBtn.addEventListener('click', handleSpotifyLogin);
    
    closeButtons.forEach(button => {
      button.addEventListener('click', () => {
        loginModal.style.display = 'none';
        registerModal.style.display = 'none';
        profileModal.style.display = 'none';
      });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', e => {
      if (e.target === loginModal) loginModal.style.display = 'none';
      if (e.target === registerModal) registerModal.style.display = 'none';
      if (e.target === profileModal) profileModal.style.display = 'none';
    });
    
    // Check if user is authenticated
    checkAuth();
  };
  
  // Show modals
  const showLoginModal = () => {
    loginModal.style.display = 'flex';
  };
  
  const showRegisterModal = () => {
    registerModal.style.display = 'flex';
  };
  
  const showProfileModal = async () => {
    // Load user profile data
    try {
      const response = await API.getProfile();
      const { username, email, favorite_mood } = response.data;
      
      // Update form values
      document.getElementById('profile-username').value = username;
      document.getElementById('profile-email').value = email;
      
      // Load user history
      loadUserHistory();
      
      // Show modal
      profileModal.style.display = 'flex';
    } catch (error) {
      UI.showAlert('Error loading profile. Please try again.', 'error');
      console.error('Error loading profile:', error);
    }
  };
  
  // Load user history
  const loadUserHistory = async () => {
    try {
      const response = await API.getUserHistory();
      const history = response.data;
      
      // Display mood history
      const moodHistoryContainer = document.getElementById('mood-history');
      moodHistoryContainer.innerHTML = '';
      
      const moodEntries = history.filter(entry => entry.mood);
      
      if (moodEntries.length === 0) {
        moodHistoryContainer.innerHTML = '<p>No mood history yet.</p>';
      } else {
        moodEntries.forEach(entry => {
          const date = new Date(entry.created_at);
          const formattedDate = date.toLocaleString();
          
          const moodItem = document.createElement('div');
          moodItem.classList.add('history-item');
          moodItem.innerHTML = `
            <div>
              <strong>${entry.mood}</strong>
              <p>${formattedDate}</p>
            </div>
          `;
          
          moodHistoryContainer.appendChild(moodItem);
        });
      }
      
      // Display song history
      const songHistoryContainer = document.getElementById('song-history');
      songHistoryContainer.innerHTML = '';
      
      const songEntries = history.filter(entry => entry.track_id);
      
      if (songEntries.length === 0) {
        songHistoryContainer.innerHTML = '<p>No song history yet.</p>';
      } else {
        songEntries.forEach(entry => {
          const date = new Date(entry.created_at);
          const formattedDate = date.toLocaleString();
          
          const songItem = document.createElement('div');
          songItem.classList.add('history-item');
          songItem.innerHTML = `
            <div>
              <strong>${entry.track_name}</strong>
              <p>${entry.artist_name}</p>
            </div>
            <p>${formattedDate}</p>
          `;
          
          songHistoryContainer.appendChild(songItem);
        });
      }
    } catch (error) {
      console.error('Error loading user history:', error);
    }
  };
  
  // Form handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
      const response = await API.login({ email, password });
      
      // Set current user
      currentUser = response.data;
      
      // Update UI
      updateUI(true);
      
      // Close modal
      loginModal.style.display = 'none';
      
      // Reset form
      loginForm.reset();
      
      // Show success message
      UI.showAlert('Login successful!', 'success');
    } catch (error) {
      UI.showAlert(error.message || 'Invalid credentials', 'error');
    }
  };
  
  const handleRegister = async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    // Validate password match
    if (password !== confirmPassword) {
      return UI.showAlert('Passwords do not match', 'error');
    }
    
    try {
      const response = await API.register({ username, email, password });
      
      // Set current user
      currentUser = response.data;
      
      // Update UI
      updateUI(true);
      
      // Close modal
      registerModal.style.display = 'none';
      
      // Reset form
      registerForm.reset();
      
      // Show success message
      UI.showAlert('Registration successful!', 'success');
    } catch (error) {
      UI.showAlert(error.message || 'Registration failed', 'error');
    }
  };
  
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('profile-username').value;
    const email = document.getElementById('profile-email').value;
    
    try {
      const response = await API.updateProfile({ username, email });
      
      // Update current user
      currentUser = response.data;
      
      // Show success message
      UI.showAlert('Profile updated successfully!', 'success');
    } catch (error) {
      UI.showAlert(error.message || 'Update failed', 'error');
    }
  };
  
  const handleSpotifyLogin = () => {
    API.loginWithSpotify();
  };
  
  // Check if user is authenticated
  const checkAuth = async () => {
    try {
      const response = await API.getProfile();
      currentUser = response.data;
      updateUI(true);
    } catch (error) {
      updateUI(false);
    }
  };
  
  // Update UI based on authentication state
  const updateUI = (authenticated) => {
    isAuthenticated = authenticated;
    
    // Update visible elements
    if (authenticated) {
      loginBtn.style.display = 'none';
      registerBtn.style.display = 'none';
      logoutBtn.style.display = 'inline-block';
      profileBtn.style.display = 'inline-block';
      document.querySelectorAll('.logged-out').forEach(el => el.style.display = 'none');
      document.querySelectorAll('.logged-in').forEach(el => el.style.display = 'block');
    } else {
      loginBtn.style.display = 'inline-block';
      registerBtn.style.display = 'inline-block';
      logoutBtn.style.display = 'none';
      profileBtn.style.display = 'none';
      document.querySelectorAll('.logged-out').forEach(el => el.style.display = 'block');
      document.querySelectorAll('.logged-in').forEach(el => el.style.display = 'none');
    }
  };
  
  // Logout
  const logout = async () => {
    try {
      await API.logout();
      
      // Clear current user
      currentUser = null;
      
      // Update UI
      updateUI(false);
      
      // Show success message
      UI.showAlert('Logged out successfully', 'success');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  
  // Public API
  return {
    init,
    logout,
    isAuthenticated: () => isAuthenticated,
    getCurrentUser: () => currentUser
  };
})(); 