// Main app functionality
document.addEventListener('DOMContentLoaded', () => {
  // Initialize modules
  Auth.init();
  UI.init();
  Player.init();
  
  // DOM elements
  const moodCards = document.querySelectorAll('.mood-card');
  const recommendationsSection = document.getElementById('recommendations');
  const selectedMoodText = document.getElementById('selected-mood');
  const refreshBtn = document.getElementById('refresh-btn');
  const searchBtn = document.getElementById('search-btn');
  const searchInput = document.getElementById('search-input');
  
  // Event listeners
  moodCards.forEach(card => {
    card.addEventListener('click', async () => {
      // Remove active class from all cards
      moodCards.forEach(c => c.classList.remove('active'));
      
      // Add active class to clicked card
      card.classList.add('active');
      
      const mood = card.getAttribute('data-mood');
      selectedMoodText.textContent = mood;
      
      // Show recommendations section with animation
      recommendationsSection.style.display = 'block';
      setTimeout(() => {
        recommendationsSection.classList.add('visible');
      }, 100);
      
      // Scroll to recommendations with smooth effect
      setTimeout(() => {
        recommendationsSection.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }, 200);
      
      try {
        // Show loading state
        UI.showLoading('#recommendations-container');
        
        // Get recommendations based on mood
        const recommendations = await API.getMoodBasedRecommendations(mood);
        
        // Display recommendations with a slight delay for animation
        setTimeout(() => {
          UI.displayRecommendations(recommendations);
        }, 600);
        
        // Save to history if user is logged in
        if (Auth.isLoggedIn()) {
          API.saveMoodToHistory(mood);
        }
      } catch (error) {
        UI.showAlert('Error getting recommendations. Please try again.', 'error');
        console.error('Error getting recommendations:', error);
      }
    });
  });
  
  // Refresh recommendations with animation
  refreshBtn.addEventListener('click', async () => {
    const mood = selectedMoodText.textContent;
    
    if (!mood) return;
    
    try {
      // Add rotation animation to refresh button
      refreshBtn.classList.add('rotating');
      
      // Show loading state
      UI.showLoading('#recommendations-container');
      
      // Get recommendations based on mood
      const recommendations = await API.getMoodBasedRecommendations(mood);
      
      // Display recommendations
      setTimeout(() => {
        UI.displayRecommendations(recommendations);
        refreshBtn.classList.remove('rotating');
      }, 600);
    } catch (error) {
      UI.showAlert('Error refreshing recommendations. Please try again.', 'error');
      console.error('Error refreshing recommendations:', error);
      refreshBtn.classList.remove('rotating');
    }
  });
  
  // Search for tracks with animation
  searchBtn.addEventListener('click', handleSearch);
  searchInput.addEventListener('keyup', e => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });
  
  // Handle search function
  async function handleSearch() {
    const query = searchInput.value.trim();
    
    if (!query) return;
    
    try {
      // Animate search button
      searchBtn.classList.add('searching');
      
      // Show loading state
      UI.showLoading('#recommendations-container');
      
      // Search for tracks
      const results = await API.searchTracks(query);
      
      // Display results with animation
      setTimeout(() => {
        UI.displayRecommendations(results);
        searchBtn.classList.remove('searching');
        
        // Save search to history if user is logged in
        if (Auth.isLoggedIn()) {
          API.saveSearchToHistory(query);
        }
      }, 600);
    } catch (error) {
      UI.showAlert('Error searching for tracks. Please try again.', 'error');
      console.error('Error searching for tracks:', error);
      searchBtn.classList.remove('searching');
    }
  }
  
  // Add animations to CSS classes
  document.head.insertAdjacentHTML('beforeend', `
    <style>
      @keyframes rotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      
      .rotating i {
        animation: rotate 1s linear infinite;
      }
      
      .searching i {
        animation: pulse 0.5s ease infinite alternate;
      }
      
      @keyframes pulse {
        from { transform: scale(1); }
        to { transform: scale(1.2); }
      }
      
      .recommendations {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.5s ease, transform 0.5s ease;
      }
      
      .recommendations.visible {
        opacity: 1;
        transform: translateY(0);
      }
      
      .mood-card.active {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 2px var(--primary-color), var(--glass-shadow);
      }
      
      .feature, .mood-card, .section-header {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease, transform 0.6s ease;
      }
      
      .feature.animate, .mood-card.animate, .section-header.animate {
        opacity: 1;
        transform: translateY(0);
      }
    </style>
  `);
  
  // Profile tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons and content
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      // Add active class to clicked button and corresponding content
      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      document.getElementById(tabId).classList.add('active');
    });
  });
  
  // Clear history with confirmation
  const clearHistoryBtn = document.getElementById('clear-history');
  
  clearHistoryBtn.addEventListener('click', async () => {
    // Create custom confirmation modal with glass effect
    const confirmModal = document.createElement('div');
    confirmModal.className = 'modal';
    confirmModal.style.display = 'flex';
    
    confirmModal.innerHTML = `
      <div class="modal-content glass-dark" style="max-width: 400px;">
        <h2>Confirm Action</h2>
        <p style="text-align: center; margin-bottom: 24px;">Are you sure you want to clear your history? This action cannot be undone.</p>
        <div style="display: flex; justify-content: center; gap: 16px;">
          <button id="cancel-clear" class="btn btn-secondary">Cancel</button>
          <button id="confirm-clear" class="btn btn-primary">Clear History</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(confirmModal);
    document.body.style.overflow = 'hidden';
    
    // Handle cancel
    confirmModal.querySelector('#cancel-clear').addEventListener('click', () => {
      document.body.removeChild(confirmModal);
      document.body.style.overflow = '';
    });
    
    // Handle confirm
    confirmModal.querySelector('#confirm-clear').addEventListener('click', async () => {
      try {
        await API.clearHistory();
        UI.showAlert('History cleared successfully', 'success');
        
        // Clear UI with fade-out animation
        const historyItems = document.querySelectorAll('.history-item');
        historyItems.forEach(item => {
          item.style.transition = 'opacity 0.3s ease';
          item.style.opacity = '0';
        });
        
        setTimeout(() => {
          document.getElementById('mood-history').innerHTML = '';
          document.getElementById('song-history').innerHTML = '';
          document.body.removeChild(confirmModal);
          document.body.style.overflow = '';
        }, 300);
      } catch (error) {
        UI.showAlert('Error clearing history. Please try again.', 'error');
        console.error('Error clearing history:', error);
        document.body.removeChild(confirmModal);
        document.body.style.overflow = '';
      }
    });
    
    // Close modal when clicking outside
    confirmModal.addEventListener('click', e => {
      if (e.target === confirmModal) {
        document.body.removeChild(confirmModal);
        document.body.style.overflow = '';
      }
    });
  });
  
  // Newsletter form with validation and animation
  const newsletterForm = document.getElementById('newsletter-form');
  
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const emailInput = newsletterForm.querySelector('input');
    const email = emailInput.value.trim();
    
    if (email) {
      if (validateEmail(email)) {
        // Animate submit button
        const submitBtn = newsletterForm.querySelector('button');
        submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>';
        submitBtn.disabled = true;
        
        // Simulate API call
        setTimeout(() => {
          UI.showAlert('Thank you for subscribing to our newsletter!', 'success');
          newsletterForm.reset();
          submitBtn.innerHTML = 'Subscribe';
          submitBtn.disabled = false;
        }, 1000);
      } else {
        UI.showAlert('Please enter a valid email address', 'error');
        emailInput.focus();
      }
    }
  });
  
  // Email validation helper
  function validateEmail(email) {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(email);
  }
}); 