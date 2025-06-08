document.addEventListener('DOMContentLoaded', () => {
  // Get the search form, input field, and results area elements from the DOM.
  const searchForm = document.getElementById('spotify-search-form');
  const searchQueryInput = document.getElementById('search-query-input');
  const searchResultsArea = document.getElementById('search-results-area');

  // Check if all required elements are present on the page.
  if (!searchForm || !searchQueryInput || !searchResultsArea) {
    console.warn('Spotify search elements not found on this page. Search functionality will not be active.');
    return; // Exit if any crucial element is missing.
  }

  // Add an event listener for the search form submission.
  searchForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Prevent the default form submission behavior (page reload).

    const query = searchQueryInput.value.trim(); // Get the search query and remove leading/trailing whitespace.
    if (!query) {
      searchResultsArea.innerHTML = '<p class="search-message">Please enter a search term.</p>'; // Inform user if query is empty.
      return;
    }

    // Clear previous results and show a loading message.
    searchResultsArea.innerHTML = '<p class="search-message">Searching for songs...</p>';

    try {
      // Make an asynchronous GET request to the backend search endpoint.
      // The query is URI-encoded to handle special characters.
      const response = await fetch(`/spotify/search?q=${encodeURIComponent(query)}`);

      // Check if the HTTP response status is not OK (e.g., 4xx or 5xx errors).
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to parse error response from server.' }));
        // Display a user-friendly error message.
        throw new Error(errorData.message || `Server error: ${response.status} ${response.statusText}`);
      }

      // Parse the JSON response from the server.
      const data = await response.json();

      // Call the function to display the search results.
      displaySearchResults(data);

    } catch (error) {
      // Handle any errors that occur during the fetch operation or data processing.
      console.error('Spotify Search Error:', error);
      searchResultsArea.innerHTML = `<p class="search-message error-message">Error: ${error.message}</p>`;
    }
  });

  /**
   * Displays the Spotify search results in the search results area.
   * @param {object} data - The data object received from the Spotify search API.

   */
  function displaySearchResults(data) {
    searchResultsArea.innerHTML = ''; // Clear previous results

    const tracks = data?.tracks || [];

    if (!tracks.length) {
      searchResultsArea.innerHTML = '<p class="search-message">No tracks found. Try a different search!</p>';
      return;
    }

    tracks.forEach(track => {
      const resultItem = document.createElement('div');
      resultItem.classList.add('search-result-item', 'glass-gradient');
      resultItem.dataset.songId = track.id; // Add song id for JS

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
          <button class="song-rating-button like-btn" data-song-id="${track.id}" aria-label="Like">
            <i class="fas fa-thumbs-up"></i>
          </button>
          <span class="song-rating-count like-count">0</span>
        </div>
        <div class="song-rating">
          <button class="song-rating-button dislike-btn" data-song-id="${track.id}" aria-label="Dislike">
            <i class="fas fa-thumbs-down"></i>
          </button>
          <span class="song-rating-count dislike-count">0</span>
        </div>
      </div>
      `;

      searchResultsArea.appendChild(resultItem);
    });
  }

});
