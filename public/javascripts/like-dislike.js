document.addEventListener('DOMContentLoaded', () => {
  const resultsArea = document.getElementById('search-results-area');
  if (!resultsArea) return;

  resultsArea.addEventListener('click', async (e) => {
    console.log('resultsArea clicked', e.target);
    const likeBtn = e.target.closest('.like-btn');
    const dislikeBtn = e.target.closest('.dislike-btn');
    if (!likeBtn && !dislikeBtn) return;

    console.log('Like/Dislike button clicked!');

    const card = e.target.closest('.song-card, .search-result-item');
    if (!card) return;
    const { songId } = card.dataset;
    const likeButton = card.querySelector('.like-btn');
    const dislikeButton = card.querySelector('.dislike-btn');
    const likeCount = card.querySelector('.like-count');
    const dislikeCount = card.querySelector('.dislike-count');

    function resetSelection() {
      likeButton.classList.remove('selected');
      dislikeButton.classList.remove('selected');
    }

    if (likeBtn) {
      if (likeButton.classList.contains('selected')) return;
      resetSelection();
      likeButton.classList.add('selected');
      likeCount.textContent = Number(likeCount.textContent) + 1;
      if (dislikeButton.classList.contains('selected')) {
        dislikeCount.textContent = Math.max(0, Number(dislikeCount.textContent) - 1);
      }
      await fetch(`/spotify/${songId}/like`, { method: 'POST' });
    }

    if (dislikeBtn) {
      if (dislikeButton.classList.contains('selected')) return;
      resetSelection();
      dislikeButton.classList.add('selected');
      dislikeCount.textContent = Number(dislikeCount.textContent) + 1;
      if (likeButton.classList.contains('selected')) {
        likeCount.textContent = Math.max(0, Number(likeCount.textContent) - 1);
      }
      await fetch(`/spotify/${songId}/dislike`, { method: 'POST' });
    }
  });
});