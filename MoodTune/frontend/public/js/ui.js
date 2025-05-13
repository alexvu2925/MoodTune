// UI Module - Handles UI interactions and display
const UI = (function() {
  // DOM Elements
  const recommendationsContainer = document.getElementById('recommendations-container');
  const audioPlayer = document.getElementById('audio-player');
  const playerTitle = document.getElementById('player-title');
  const playerArtist = document.getElementById('player-artist');
  const playerArtwork = document.getElementById('player-artwork');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const progressBar = document.getElementById('progress-bar');
  const currentTimeDisplay = document.getElementById('current-time');
  const durationDisplay = document.getElementById('duration');
  const likeBtn = document.getElementById('like-btn');
  const openSpotifyBtn = document.getElementById('open-spotify-btn');
  const header = document.querySelector('header');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  // Alert timeout
  let alertTimeout;
  
  // Initialize UI
  function init() {
    // Modals
    setupModals();
    
    // Mobile navigation
    setupMobileNav();
    
    // Scroll effects
    setupScrollEffects();
    
    // Navigation highlight
    setupNavigationHighlight();
  }
  
  // Setup modal functionality
  function setupModals() {
    const modals = {
      'login-btn': 'login-modal',
      'register-btn': 'register-modal',
      'profile-btn': 'profile-modal'
    };
    
    // Open modals
    for (const [trigger, modal] of Object.entries(modals)) {
      const triggerBtn = document.getElementById(trigger);
      const modalEl = document.getElementById(modal);
      const closeBtn = modalEl.querySelector('.close');
      
      triggerBtn?.addEventListener('click', () => {
        modalEl.style.display = 'flex';
        document.body.style.overflow = 'hidden';
      });
      
      closeBtn?.addEventListener('click', () => {
        modalEl.style.display = 'none';
        document.body.style.overflow = '';
      });
      
      // Close modal when clicking outside
      modalEl?.addEventListener('click', e => {
        if (e.target === modalEl) {
          modalEl.style.display = 'none';
          document.body.style.overflow = '';
        }
      });
    }
  }
  
  // Setup mobile navigation
  function setupMobileNav() {
    hamburger?.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.classList.toggle('nav-open');
      
      // Toggle auth buttons visibility in mobile menu
      const authButtons = document.querySelectorAll('.auth-buttons');
      authButtons.forEach(btn => {
        if (navLinks.classList.contains('active')) {
          btn.style.right = '0';
        } else {
          btn.style.right = '-100%';
        }
      });
    });
    
    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-links a, .auth-buttons a')?.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.classList.remove('nav-open');
        
        // Hide auth buttons in mobile menu
        const authButtons = document.querySelectorAll('.auth-buttons');
        authButtons.forEach(btn => {
          btn.style.right = '-100%';
        });
      });
    });
  }
  
  // Setup navigation link highlighting
  function setupNavigationHighlight() {
    const navItems = document.querySelectorAll('.nav-links a');
    
    // Set active class based on current URL hash or path
    function setActiveNavItem() {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      
      // Remove active class from all links
      navItems.forEach(item => {
        item.classList.remove('active');
      });
      
      // Add active class to matching link
      navItems.forEach(item => {
        const href = item.getAttribute('href');
        
        if (href === '#' && (currentPath === '/' || currentPath === '/index.html') && !currentHash) {
          // Home link and we're on the homepage with no hash
          item.classList.add('active');
        } else if (href.startsWith('#') && href === currentHash) {
          // Link with hash and matching current hash
          item.classList.add('active');
        } else if (!href.startsWith('#') && currentPath.endsWith(href)) {
          // Regular link matching current path
          item.classList.add('active');
        }
      });
    }
    
    // Set active class on page load
    setActiveNavItem();
    
    // Set active class when clicking nav links
    navItems.forEach(item => {
      item.addEventListener('click', function() {
        navItems.forEach(link => link.classList.remove('active'));
        this.classList.add('active');
      });
    });
    
    // Update active class when hash changes
    window.addEventListener('hashchange', setActiveNavItem);
  }
  
  // Setup scroll effects
  function setupScrollEffects() {
    // Add glass effect to header on scroll
    window.addEventListener('scroll', () => {
      if (window.scrollY > 10) {
        header.classList.add('header-glass');
      } else {
        header.classList.remove('header-glass');
      }
    });
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]')?.forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        if (this.getAttribute('href') !== '#') {
          e.preventDefault();
          const target = document.querySelector(this.getAttribute('href'));
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth'
            });
          }
        }
      });
    });
    
    // Add animation to elements when they become visible
    const animateOnScroll = function() {
      const elements = document.querySelectorAll('.feature, .mood-card, .section-header');
      
      elements.forEach(el => {
        const elementTop = el.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
          el.classList.add('animate');
        }
      });
    };
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Initial check
  }
  
  // Display recommendations in the UI
  function displayRecommendations(recommendations) {
    recommendationsContainer.innerHTML = '';
    
    if (!recommendations || recommendations.length === 0) {
      recommendationsContainer.innerHTML = `
        <div class="no-results">
          <i class="fas fa-search"></i>
          <p>No recommendations found. Try a different mood or search term.</p>
        </div>
      `;
      return;
    }
    
    recommendations.forEach(track => {
      const card = document.createElement('div');
      card.className = 'recommendation-card glass-gradient';
      
      const artwork = track.album?.images?.[0]?.url || 'public/img/placeholder.jpg';
      const artistName = track.artists?.[0]?.name || 'Unknown Artist';
      const trackName = track.name || 'Unknown Track';
      const previewUrl = track.preview_url;
      const spotifyUrl = track.external_urls?.spotify;
      
      card.innerHTML = `
        <div class="recommendation-image">
          <img src="${artwork}" alt="${trackName} by ${artistName}">
        </div>
        <div class="recommendation-info">
          <h3>${trackName}</h3>
          <p>${artistName}</p>
        </div>
        <div class="recommendation-actions">
          ${previewUrl ? `
            <button class="play-btn" title="Play preview">
              <i class="fas fa-play"></i>
            </button>
          ` : `
            <button class="play-btn disabled" title="No preview available" disabled>
              <i class="fas fa-play-circle"></i>
            </button>
          `}
          <button class="like-btn" title="Add to favorites">
            <i class="far fa-heart"></i>
          </button>
          ${spotifyUrl ? `
            <button class="open-spotify-btn" title="Open in Spotify">
              <i class="fab fa-spotify"></i>
            </button>
          ` : ''}
        </div>
      `;
      
      recommendationsContainer.appendChild(card);
      
      // Add event listeners to the card
      if (previewUrl) {
        const playBtn = card.querySelector('.play-btn');
        playBtn?.addEventListener('click', () => {
          playTrackPreview(track);
        });
      }
      
      const likeBtn = card.querySelector('.like-btn');
      likeBtn?.addEventListener('click', (e) => {
        e.currentTarget.innerHTML = '<i class="fas fa-heart"></i>';
        e.currentTarget.classList.add('active');
        showAlert('Added to favorites', 'success');
      });
      
      const openSpotifyBtn = card.querySelector('.open-spotify-btn');
      openSpotifyBtn?.addEventListener('click', () => {
        window.open(spotifyUrl, '_blank');
      });
    });
  }
  
  // Play track preview
  function playTrackPreview(track) {
    if (!track.preview_url) return;
    
    // Show audio player
    audioPlayer.style.display = 'block';
    audioPlayer.classList.add('active');
    
    // Update player UI
    playerTitle.textContent = track.name;
    playerArtist.textContent = track.artists?.[0]?.name || 'Unknown Artist';
    playerArtwork.src = track.album?.images?.[0]?.url || 'public/img/placeholder.jpg';
    
    // Get audio element and setup
    const audioElement = document.getElementById('audio-element');
    audioElement.src = track.preview_url;
    audioElement.play();
    
    // Update play/pause button
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    
    // Update like button
    likeBtn.innerHTML = '<i class="far fa-heart"></i>';
    likeBtn.classList.remove('active');
    
    // Update open Spotify button
    if (track.external_urls?.spotify) {
      openSpotifyBtn.onclick = () => window.open(track.external_urls.spotify, '_blank');
      openSpotifyBtn.style.display = 'flex';
    } else {
      openSpotifyBtn.style.display = 'none';
    }
    
    // Setup event listeners for audio player controls
    setupAudioPlayerControls(audioElement, track);
  }
  
  // Setup audio player controls
  function setupAudioPlayerControls(audioElement, track) {
    // Play/pause button
    playPauseBtn.onclick = () => {
      if (audioElement.paused) {
        audioElement.play();
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
      } else {
        audioElement.pause();
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
      }
    };
    
    // Like button
    likeBtn.onclick = () => {
      likeBtn.innerHTML = likeBtn.classList.contains('active')
        ? '<i class="far fa-heart"></i>'
        : '<i class="fas fa-heart"></i>';
      likeBtn.classList.toggle('active');
      
      const message = likeBtn.classList.contains('active')
        ? 'Added to favorites'
        : 'Removed from favorites';
      
      showAlert(message, 'success');
    };
    
    // Update progress bar
    audioElement.ontimeupdate = () => {
      const currentTime = audioElement.currentTime;
      const duration = audioElement.duration;
      const progress = (currentTime / duration) * 100;
      
      progressBar.style.width = `${progress}%`;
      
      // Update time displays
      currentTimeDisplay.textContent = formatTime(currentTime);
      durationDisplay.textContent = formatTime(duration);
    };
    
    // Click on progress bar to seek
    const progressContainer = document.querySelector('.progress-container');
    progressContainer.onclick = (e) => {
      const rect = progressContainer.getBoundingClientRect();
      const clickPosition = e.clientX - rect.left;
      const percentageClicked = clickPosition / rect.width;
      
      audioElement.currentTime = percentageClicked * audioElement.duration;
    };
    
    // When audio ends
    audioElement.onended = () => {
      playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
      progressBar.style.width = '0%';
      audioElement.currentTime = 0;
    };
  }
  
  // Format time for audio player (mm:ss)
  function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    
    return `${minutes}:${secs < 10 ? '0' + secs : secs}`;
  }
  
  // Show loading state
  function showLoading(container) {
    const containerElement = document.querySelector(container);
    if (containerElement) {
      containerElement.innerHTML = '<div class="loading"></div>';
    }
  }
  
  // Show alert/notification
  function showAlert(message, type = 'success') {
    // Remove any existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    
    // Add icon based on type
    const icon = type === 'success' ? 'check-circle' : 'exclamation-circle';
    alert.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;
    
    // Append to body
    document.body.appendChild(alert);
    
    // Remove after 3 seconds
    setTimeout(() => {
      alert.remove();
    }, 3300);
  }
  
  // Public API
  return {
    init,
    displayRecommendations,
    playTrackPreview,
    showLoading,
    showAlert
  };
})(); 