// UI Module - Handles UI interactions and display
const UI = (() => {
  // Alert timeout
  let alertTimeout;
  
  // Initialize UI
  const init = () => {
    // Create alert container if it doesn't exist
    if (!document.querySelector('.alert-container')) {
      const alertContainer = document.createElement('div');
      alertContainer.className = 'alert-container';
      document.body.appendChild(alertContainer);
      
      // Add alert styles if not in CSS
      const style = document.createElement('style');
      style.textContent = `
        .alert-container {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 9999;
        }
        
        .alert {
          padding: 15px 20px;
          margin-bottom: 15px;
          border-radius: 4px;
          color: white;
          font-weight: 500;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          display: flex;
          justify-content: space-between;
          align-items: center;
          min-width: 300px;
          max-width: 500px;
          animation: slideIn 0.3s forwards;
        }
        
        .alert-success {
          background-color: var(--success-color, #2e7d32);
        }
        
        .alert-error {
          background-color: var(--error-color, #d32f2f);
        }
        
        .alert-close {
          background: none;
          border: none;
          color: white;
          font-size: 20px;
          cursor: pointer;
          margin-left: 10px;
        }
        
        @keyframes slideIn {
          0% {
            transform: translateX(100%);
            opacity: 0;
          }
          100% {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes fadeOut {
          0% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }
        
        .loading {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 40px;
        }
        
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 5px solid var(--light-gray, #eee);
          border-top: 5px solid var(--primary-color, #7c4dff);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }
  };
  
  // Show alert
  const showAlert = (message, type = 'success', duration = 5000) => {
    // Clear previous timeout
    if (alertTimeout) {
      clearTimeout(alertTimeout);
    }
    
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => {
      alert.style.animation = 'fadeOut 0.3s forwards';
      setTimeout(() => alert.remove(), 300);
    });
    
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
      <span>${message}</span>
      <button class="alert-close">&times;</button>
    `;
    
    // Add event listener to close button
    alert.querySelector('.alert-close').addEventListener('click', () => {
      alert.style.animation = 'fadeOut 0.3s forwards';
      setTimeout(() => alert.remove(), 300);
      clearTimeout(alertTimeout);
    });
    
    // Append alert to container
    document.querySelector('.alert-container').appendChild(alert);
    
    // Set timeout to remove alert
    alertTimeout = setTimeout(() => {
      alert.style.animation = 'fadeOut 0.3s forwards';
      setTimeout(() => alert.remove(), 300);
    }, duration);
  };
  
  // Show loading spinner
  const showLoading = (selector) => {
    const container = document.querySelector(selector);
    if (!container) return;
    
    container.innerHTML = `
      <div class="loading">
        <div class="loading-spinner"></div>
      </div>
    `;
  };
  
  // Display recommendations
  const displayRecommendations = (tracks) => {
    const container = document.getElementById('recommendations-container');
    
    // Clear previous recommendations
    container.innerHTML = '';
    
    if (!tracks || tracks.length === 0) {
      container.innerHTML = '<p class="no-results">No tracks found. Try a different search or mood.</p>';
      return;
    }
    
    // Loop through tracks
    tracks.forEach(track => {
      // Create track card
      const card = document.createElement('div');
      card.className = 'recommendation-card';
      
      // Get album artwork
      const artwork = track.album?.images[0]?.url || 'public/img/placeholder.jpg';
      
      // Get preview URL
      const previewUrl = track.preview_url || '';
      
      // Get external URL
      const externalUrl = track.external_urls?.spotify || '';
      
      // Create HTML
      card.innerHTML = `
        <div class="recommendation-image">
          <img src="${artwork}" alt="${track.name}">
        </div>
        <div class="recommendation-info">
          <h3>${track.name}</h3>
          <p>${track.artists.map(artist => artist.name).join(', ')}</p>
          <div class="recommendation-actions">
            ${previewUrl ? `<button class="play-btn" data-preview="${previewUrl}" data-title="${track.name}" data-artist="${track.artists[0].name}" data-artwork="${artwork}">
              <i class="fas fa-play"></i> Play Preview
            </button>` : `<button class="play-btn disabled" disabled>
              <i class="fas fa-ban"></i> No Preview
            </button>`}
            <button class="spotify-btn" data-url="${externalUrl}">
              <i class="fab fa-spotify"></i> Open
            </button>
          </div>
        </div>
      `;
      
      // Add to container
      container.appendChild(card);
      
      // Add event listeners
      const playBtn = card.querySelector('.play-btn:not(.disabled)');
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          const previewUrl = playBtn.getAttribute('data-preview');
          const title = playBtn.getAttribute('data-title');
          const artist = playBtn.getAttribute('data-artist');
          const artwork = playBtn.getAttribute('data-artwork');
          
          Player.play(previewUrl, title, artist, artwork);
        });
      }
      
      const spotifyBtn = card.querySelector('.spotify-btn');
      spotifyBtn.addEventListener('click', () => {
        const url = spotifyBtn.getAttribute('data-url');
        window.open(url, '_blank');
      });
    });
  };
  
  // Return public methods
  return {
    init,
    showAlert,
    showLoading,
    displayRecommendations
  };
})(); 