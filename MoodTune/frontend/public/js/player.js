// Player Module - Handles audio playback
const Player = (() => {
  // DOM Elements
  let audioPlayer, audioElement, playPauseBtn;
  let progressBar, currentTime, duration;
  let playerTitle, playerArtist, playerArtwork;
  let likeBtn, openSpotifyBtn;
  
  // Current track info
  let currentTrack = {
    url: '',
    title: '',
    artist: '',
    artwork: '',
    spotifyUrl: ''
  };
  
  // Initialize player
  const init = () => {
    // Get DOM elements
    audioPlayer = document.getElementById('audio-player');
    audioElement = document.getElementById('audio-element');
    playPauseBtn = document.getElementById('play-pause-btn');
    progressBar = document.getElementById('progress-bar');
    currentTime = document.getElementById('current-time');
    duration = document.getElementById('duration');
    playerTitle = document.getElementById('player-title');
    playerArtist = document.getElementById('player-artist');
    playerArtwork = document.getElementById('player-artwork');
    likeBtn = document.getElementById('like-btn');
    openSpotifyBtn = document.getElementById('open-spotify-btn');
    
    // Event listeners
    playPauseBtn.addEventListener('click', togglePlay);
    audioElement.addEventListener('timeupdate', updateProgress);
    audioElement.addEventListener('ended', handleEnded);
    audioElement.addEventListener('canplay', updateDuration);
    
    likeBtn.addEventListener('click', toggleLike);
    openSpotifyBtn.addEventListener('click', openInSpotify);
  };
  
  // Play a track
  const play = (url, title, artist, artwork, spotifyUrl = '') => {
    // Update current track
    currentTrack = {
      url,
      title,
      artist,
      artwork,
      spotifyUrl
    };
    
    // Set audio source
    audioElement.src = url;
    
    // Update player UI
    playerTitle.textContent = title;
    playerArtist.textContent = artist;
    playerArtwork.src = artwork;
    
    // Show player
    audioPlayer.style.display = 'block';
    
    // Play audio
    audioElement.play()
      .then(() => {
        // Update play button icon
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
      })
      .catch(error => {
        console.error('Error playing audio:', error);
      });
      
    // Log to history if user is authenticated
    if (Auth.isAuthenticated()) {
      logSongToHistory(title, artist);
    }
  };
  
  // Toggle play/pause
  const togglePlay = () => {
    if (audioElement.paused) {
      audioElement.play();
      playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
      audioElement.pause();
      playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
  };
  
  // Update progress bar
  const updateProgress = () => {
    // Update progress bar width
    const progress = (audioElement.currentTime / audioElement.duration) * 100;
    progressBar.style.width = `${progress}%`;
    
    // Update current time
    const minutes = Math.floor(audioElement.currentTime / 60);
    const seconds = Math.floor(audioElement.currentTime % 60).toString().padStart(2, '0');
    currentTime.textContent = `${minutes}:${seconds}`;
  };
  
  // Update duration display
  const updateDuration = () => {
    const minutes = Math.floor(audioElement.duration / 60);
    const seconds = Math.floor(audioElement.duration % 60).toString().padStart(2, '0');
    duration.textContent = `${minutes}:${seconds}`;
  };
  
  // Handle end of track
  const handleEnded = () => {
    // Reset progress bar
    progressBar.style.width = '0%';
    
    // Update play button icon
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
  };
  
  // Toggle like
  const toggleLike = () => {
    if (likeBtn.innerHTML.includes('far')) {
      // Like track
      likeBtn.innerHTML = '<i class="fas fa-heart"></i>';
      UI.showAlert('Added to favorites', 'success');
    } else {
      // Unlike track
      likeBtn.innerHTML = '<i class="far fa-heart"></i>';
      UI.showAlert('Removed from favorites', 'success');
    }
  };
  
  // Open in Spotify
  const openInSpotify = () => {
    if (currentTrack.spotifyUrl) {
      window.open(currentTrack.spotifyUrl, '_blank');
    }
  };
  
  // Log song to user history
  const logSongToHistory = async (title, artist) => {
    try {
      // This would be an API call to log the song to the user's history
      // For now, we'll just log to console
      console.log('Logging song to history:', title, artist);
    } catch (error) {
      console.error('Error logging song to history:', error);
    }
  };
  
  // Return public methods
  return {
    init,
    play
  };
})(); 