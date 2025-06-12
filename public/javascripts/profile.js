document.addEventListener('DOMContentLoaded', () => {
    // Selectors for page elements
    const profileContent = document.getElementById('profile-card-content');
    const profileLoader = document.getElementById('profile-card-loader');
    const songsList = document.getElementById('saved-songs-list');
    const songsLoader = document.getElementById('songs-loader');
    const noSongsMessage = document.getElementById('no-songs-message');
    const editModal = document.getElementById('edit-profile-modal');
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const editForm = document.getElementById('edit-profile-form');

    // This variable will hold the user's data once fetched
    let currentUserData = {};

    /**
     * Fetches all necessary data from the profile API endpoint.
     */
    async function loadProfileData() {
        try {
            // FIX: Corrected the fetch URL from '/users/api/profile' to '/profile'
            const response = await fetch('/profile');
            if (response.status === 401) {
                // If not authenticated, redirect to login page
                window.location.href = '/users/login';
                return;
            }
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Server error: ${response.statusText}`);
            }

            const data = await response.json();

            // Store the fetched user data for later use in the edit form
            currentUserData = data.user;

            displayProfileInfo(data.user);
            displaySavedSongs(data.savedSongs);

        } catch (error) {
            console.error('Failed to load profile data:', error);
            profileLoader.style.display = 'none';
            document.getElementById('profile-details').innerHTML = `<p class="search-message error-message">Could not load profile: ${error.message}</p>`;
            songsLoader.style.display = 'none';
            songsList.innerHTML = `<p class="search-message error-message">Could not load saved songs.</p>`;
        }
    }

    /**
     * Renders the user's information on the profile card.
     * @param {object} user The user data object.
     */
    function displayProfileInfo(user) {
        if (!user) return;

        document.getElementById('user-avatar').src = user.avatar || '/images/default-avatar.png';
        document.getElementById('user-name').textContent = user.name;
        document.getElementById('user-email').textContent = user.email;
        document.getElementById('user-dob').textContent = user.dateOfBirth;
        document.getElementById('user-address').textContent = user.address;

        // This is the crucial part that fixes the loading bug.
        profileLoader.style.display = 'none';
        profileContent.style.display = 'block';
    }

    /**
     * Renders the list of saved songs.
     * @param {Array} songs An array of saved song objects.
     */
    function displaySavedSongs(songs) {
        songsLoader.style.display = 'none';
        if (!songs || songs.length === 0) {
            noSongsMessage.style.display = 'block';
            return;
        }
        noSongsMessage.style.display = 'none';
        songsList.innerHTML = ''; // Clear previous content
        songs.forEach(song => {
            const songItem = document.createElement('div');
            songItem.className = 'saved-song-item';
            songItem.dataset.trackId = song.spotify_track_id;
            songItem.innerHTML = `
                <img src="${song.artwork}" alt="Album art for ${song.track_name}" class="saved-song-artwork">
                <div class="saved-song-info">
                    <h3>${song.track_name}</h3>
                    <p>${song.artist}</p>
                </div>
                <div class="saved-song-actions">
                    <a href="${song.spotify_url}" target="_blank" rel="noopener noreferrer" class="action-btn spotify-link-btn" title="Listen on Spotify"><i class="fab fa-spotify"></i></a>
                    <button class="action-btn delete-btn" title="Remove from list"><i class="fas fa-trash-alt"></i></button>
                </div>`;
            songsList.appendChild(songItem);
        });
    }

    /**
     * Handles the click event to delete a saved song.
     * @param {Event} event The click event object.
     */
    async function deleteSong(event) {
        const deleteButton = event.target.closest('.delete-btn');
        if (!deleteButton) return;

        const songItem = deleteButton.closest('.saved-song-item');
        const trackId = songItem.dataset.trackId;

        try {
            // FIX: Corrected the fetch URL to point to the correct delete route
            const response = await fetch(`/profile/saved-track/${trackId}`, { method: 'DELETE' });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to delete song');
            }
            // Animate and remove the item from the list
            songItem.style.transition = 'opacity 0.3s, transform 0.3s';
            songItem.style.opacity = '0';
            songItem.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                songItem.remove();
                if (songsList.children.length === 0) {
                    noSongsMessage.style.display = 'block';
                }
            }, 300);
        } catch (error) {
            console.error('Error deleting song:', error);
            alert(`Error: ${error.message}`); // Replace with a better notification system if possible
        }
    }

    /**
     * Opens the edit modal and populates it with the current user data.
     */
    function openEditModal() {
        if (!currentUserData) return;

        document.getElementById('edit-name').value = currentUserData.name;
        // The date needs to be in YYYY-MM-DD format for the input
        if (currentUserData.dateOfBirth && currentUserData.dateOfBirth !== 'Not provided') {
             // Assuming dateOfBirth is in a format that can be parsed by new Date()
             // It's safer if the backend provides a consistent format like ISO 8601
            document.getElementById('edit-dob').value = new Date(currentUserData.rawDateOfBirth || currentUserData.dateOfBirth).toISOString().split('T')[0];
        }
        document.getElementById('edit-address').value = currentUserData.address;

        editModal.style.display = 'flex';
    }

    /**
     * Closes the edit modal.
     */
    function closeEditModal() {
        editModal.style.display = 'none';
    }

    /**
     * Handles the submission of the profile update form.
     * @param {Event} event The form submission event.
     */
    async function handleProfileUpdate(event) {
        event.preventDefault();

        const formData = {
            name: document.getElementById('edit-name').value,
            date_of_birth: document.getElementById('edit-dob').value,
            address: document.getElementById('edit-address').value,
        };

        try {
            // FIX: Corrected the fetch URL to point to the profile update route
            const response = await fetch('/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || 'Failed to update profile.');
            }

            // Update UI with new data
            document.getElementById('user-name').textContent = formData.name;
            document.getElementById('user-dob').textContent = new Date(formData.date_of_birth).toLocaleDateString();
            document.getElementById('user-address').textContent = formData.address;

            // Update stored data
            currentUserData.name = formData.name;
            currentUserData.rawDateOfBirth = formData.date_of_birth; // Assuming the backend sends this
            currentUserData.dateOfBirth = new Date(formData.date_of_birth).toLocaleDateString();
            currentUserData.address = formData.address;

            closeEditModal();
        } catch (error) {
            console.error('Profile update error:', error);
            alert(`Error: ${error.message}`);
        }
    }

    // --- Event Listeners ---
    songsList.addEventListener('click', deleteSong);
    editProfileBtn.addEventListener('click', openEditModal);
    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editForm.addEventListener('submit', handleProfileUpdate);

    // --- Initial Load ---
    loadProfileData();
});
