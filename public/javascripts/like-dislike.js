document.addEventListener('DOMContentLoaded', () => {
  // Select all song cards (posts)
  document.querySelectorAll('.song-card, .search-result-item').forEach((card) => {
    const { songId } = card.dataset;
    const ratings = card.querySelectorAll('.song-rating');
    const likeRating = ratings[0];

    ratings.forEach((rating) => {
      const button = rating.querySelector('.song-rating-button');
      const count = rating.querySelector('.song-rating-count');

      button.addEventListener('click', async () => {
        if (rating.classList.contains('song-rating-selected')) {
          return;
        }

        // Increase this rating's count
        count.textContent = Number(count.textContent) + 1;

        // Deselect and decrement the other rating if selected
        ratings.forEach((otherRating) => {
          if (otherRating !== rating && otherRating.classList.contains('song-rating-selected')) {
            const otherCount = otherRating.querySelector('.song-rating-count');
            otherCount.textContent = Math.max(0, Number(otherCount.textContent) - 1);
            otherRating.classList.remove('song-rating-selected');
          }
        });

        // Select this rating
        rating.classList.add('song-rating-selected');

        // Determine like or dislike
        const likeOrDislike = likeRating === rating ? 'like' : 'dislike';
        const response = await fetch(`/spotify/${songId}/${likeOrDislike}`, { method: 'POST' });
        const body = await response.json();
        // Optionally handle response
      });
    });
  });
});