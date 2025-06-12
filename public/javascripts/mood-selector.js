document.addEventListener('DOMContentLoaded', () => {
    const moodCards = document.querySelectorAll('.mood-card');
    const recommendationResultsArea = document.getElementById('recommendation-results');

    if (!moodCards.length || !recommendationResultsArea) {
        console.warn('Mood cards or recommendation results area not found.');
        return;
    }

    moodCards.forEach(card => {
        card.addEventListener('click', async () => {
            const mood = card.getAttribute('data-mood');
            recommendationResultsArea.innerHTML = '<div class="loader"></div>'; // Show loader

            try {
                const response = await fetch(`/spotify/recommendations?mood=${encodeURIComponent(mood)}`);

                if (!response.ok) {
                    const error = await response.json().catch(() => ({ message: 'Server error' }));
                    throw new Error(error.message || `HTTP ${response.status}`);
                }

                const data = await response.json();
                // We can reuse the global displaySearchResults function from search-form.js
                displaySearchResults(data, recommendationResultsArea);

            } catch (err) {
                console.error('Mood Search Error:', err);
                recommendationResultsArea.innerHTML = `<p class="search-message error-message">Error: ${err.message}</p>`;
            }
        });
    });
});

