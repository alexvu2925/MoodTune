document.addEventListener('DOMContentLoaded', () => {
  const moodCards = document.querySelectorAll('.mood-card');
  const searchResultsArea = document.getElementById('recommendation-results'); // matches search

  if (!moodCards.length || !searchResultsArea) {
    console.warn('Mood cards or results area not found.');
    return;
  }

  moodCards.forEach(card => {
    card.addEventListener('click', async () => {
      const mood = card.getAttribute('data-mood');
      searchResultsArea.innerHTML = `<p class="search-message">Searching for "${mood}" songs...</p>`;

      try {
        const response = await fetch(`/spotify/recommendations?mood=${encodeURIComponent(mood)}`);

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: 'Server error' }));
          throw new Error(error.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        displaySearchResults(data); // ✅ use the same display function
      } catch (err) {
        console.error('Mood Search Error:', err);
        searchResultsArea.innerHTML = `<p class="search-message error-message">Error: ${err.message}</p>`;
      }
    });
  });

  function displaySearchResults(data) {
  searchResultsArea.innerHTML = ''; // Clear previous results

  const tracks = data?.tracks || [];

  if (!tracks.length) {
    searchResultsArea.innerHTML = '<p class="search-message">No tracks found. Try a different search!</p>';
    return;
  }

  // 🟩 Add a wrapper div to hold grid layout
  const gridWrapper = document.createElement('div');
  gridWrapper.classList.add('search-results-container'); // matches search style

  tracks.forEach(track => {
    const resultItem = document.createElement('div');
    resultItem.classList.add('search-result-item', 'glass-gradient');
    resultItem.dataset.songId = track.id || `${track.name}-${track.artist}`.replace(/\s/g, '-').toLowerCase(); // Generate ID for mood results

    resultItem.innerHTML = `
      <img src="${track.artwork}" alt="Album art for ${track.name}" class="result-artwork">
      <div class="result-info">
        <h3 class="result-track-name">${track.name}</h3>
        <p class="result-artist-name">${track.artist}</p>
        <a href="${track.spotify_url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary result-spotify-link">
          <i class="fab fa-spotify"></i> Listen on Spotify
        </a>
      </div>
      <div class="song-ratings-container">
        <div class="song-rating">
          <button class="song-rating-button like-btn" data-song-id="${track.id || `${track.name}-${track.artist}`.replace(/\s/g, '-').toLowerCase()}" aria-label="Like">
            <i class="fas fa-thumbs-up"></i>
          </button>
        </div>
        <div class="song-rating">
          <button class="song-rating-button dislike-btn" data-song-id="${track.id || `${track.name}-${track.artist}`.replace(/\s/g, '-').toLowerCase()}" aria-label="Dislike">
            <i class="fas fa-thumbs-down"></i>
          </button>
        </div>
      </div>
    `;

    gridWrapper.appendChild(resultItem);
  });

  // 🟩 Inject the grid into the result area
  searchResultsArea.appendChild(gridWrapper);
}

});
