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
    searchResultsArea.innerHTML = ''; // Clear any previous messages or results.

    // Determine the array of tracks from the data.
    // This handles different possible structures of the Spotify API response.
    const tracks = data?.tracks?.items || data?.items || (Array.isArray(data) ? data : []);

    if (!tracks || tracks.length === 0) {
      searchResultsArea.innerHTML = '<p class="search-message">No tracks found. Try a different search!</p>';
      return;
    }

    // Create and append a result item for each track found.
    tracks.forEach(track => {
      // Create the main container div for the search result item.
      const resultItem = document.createElement('div');
      resultItem.classList.add('search-result-item', 'glass-gradient'); // Apply styling classes.

      // Get album artwork URL (uses the first image if available, otherwise a placeholder).
      const artworkUrl = track.album?.images?.[0]?.url || 'https://placehold.co/150x150/2a2a2a/ffffff?text=No+Art';

      // Get artist names (joins multiple artists with a comma).
      const artistNames = track.artists?.map(artist => artist.name).join(', ') || 'Unknown Artist';

      // Get the Spotify URL for the track.
      const spotifyUrl = track.external_urls?.spotify || '#';

      // Populate the result item with HTML content.
      resultItem.innerHTML = `
          <img src="${artworkUrl}" alt="Album art for ${track.name}" class="result-artwork">
          <div class="result-info">
            <h3 class="result-track-name">${track.name || 'Unknown Track'}</h3>
            <p class="result-artist-name">${artistNames}</p>
            <a href="${spotifyUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary result-spotify-link">
              <i class="fab fa-spotify"></i> Listen on Spotify
            </a>
          </div>
        `;

      searchResultsArea.appendChild(resultItem); // Add the new item to the results area.
    });
  }
});
