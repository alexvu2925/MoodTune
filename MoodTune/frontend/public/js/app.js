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
      const mood = card.getAttribute('data-mood');
      selectedMoodText.textContent = mood;
      recommendationsSection.style.display = 'block';
      
      // Scroll to recommendations
      recommendationsSection.scrollIntoView({ behavior: 'smooth' });
      
      try {
        // Show loading state
        UI.showLoading('#recommendations-container');
        
        // Get recommendations based on mood
        const recommendations = await API.getMoodBasedRecommendations(mood);
        
        // Display recommendations
        UI.displayRecommendations(recommendations);
      } catch (error) {
        UI.showAlert('Error getting recommendations. Please try again.', 'error');
        console.error('Error getting recommendations:', error);
      }
    });
  });
  
  // Refresh recommendations
  refreshBtn.addEventListener('click', async () => {
    const mood = selectedMoodText.textContent;
    
    if (!mood) return;
    
    try {
      // Show loading state
      UI.showLoading('#recommendations-container');
      
      // Get recommendations based on mood
      const recommendations = await API.getMoodBasedRecommendations(mood);
      
      // Display recommendations
      UI.displayRecommendations(recommendations);
    } catch (error) {
      UI.showAlert('Error refreshing recommendations. Please try again.', 'error');
      console.error('Error refreshing recommendations:', error);
    }
  });
  
  // Search for tracks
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
      // Show loading state
      UI.showLoading('#recommendations-container');
      
      // Search for tracks
      const results = await API.searchTracks(query);
      
      // Display results
      UI.displayRecommendations(results);
    } catch (error) {
      UI.showAlert('Error searching for tracks. Please try again.', 'error');
      console.error('Error searching for tracks:', error);
    }
  }
  
  // Mobile navigation
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    
    // Animate hamburger
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(span => span.classList.toggle('active'));
  });
  
  // Close mobile menu when a link is clicked
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
    });
  });
  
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
  
  // Clear history
  const clearHistoryBtn = document.getElementById('clear-history');
  
  clearHistoryBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to clear your history? This action cannot be undone.')) {
      try {
        await API.clearHistory();
        UI.showAlert('History cleared successfully', 'success');
        
        // Clear UI
        document.getElementById('mood-history').innerHTML = '';
        document.getElementById('song-history').innerHTML = '';
      } catch (error) {
        UI.showAlert('Error clearing history. Please try again.', 'error');
        console.error('Error clearing history:', error);
      }
    }
  });
  
  // Newsletter form
  const newsletterForm = document.getElementById('newsletter-form');
  
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input').value.trim();
    
    if (email) {
      // In a real app, this would send the email to a server
      UI.showAlert('Thank you for subscribing to our newsletter!', 'success');
      newsletterForm.reset();
    }
  });
}); 