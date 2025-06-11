document.addEventListener('DOMContentLoaded', async () => {
    const loggedOutButtons = document.querySelector('.auth-buttons.logged-out');
    const loggedInButtons = document.querySelector('.auth-buttons.logged-in');
    const profileBtn = document.getElementById('profile-btn');

    // Hide both button groups by default to prevent flashing content
    if (loggedOutButtons) loggedOutButtons.style.display = 'none';
    if (loggedInButtons) loggedInButtons.style.display = 'none';

    try {
        console.log('Fetching authentication status...');

        // ** THE FIX IS HERE **
        // We are adding `credentials: 'include'` to ensure the session cookie is sent with the request.
        // This is crucial for cross-browser compatibility, especially with Safari.
        const response = await fetch('/users/status', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch auth status: ${response.statusText}`);
        }

        const authStatus = await response.json();
        console.log('Auth status received:', authStatus);

        if (authStatus.loggedIn && authStatus.user) {
            // --- USER IS LOGGED IN ---
            console.log('User is logged in:', authStatus.user.email);
            if (loggedInButtons) loggedInButtons.style.display = 'flex';

            // Check if the logged-in user is the administrator
            if (authStatus.user.email === 'admin@moodtune.com.au') {
                console.log('User is an admin. Updating button.');
                if (profileBtn) {
                    profileBtn.textContent = 'Admin Panel';
                    profileBtn.href = '/admin';
                }
            } else {
                // This is a regular user
                 console.log('User is a regular user.');
                 if (profileBtn) {
                    profileBtn.textContent = 'Profile';
                    profileBtn.href = '#'; // You can change this to '/profile' later
                 }
            }
        } else {
            // --- USER IS NOT LOGGED IN ---
            console.log('User is not logged in.');
            if (loggedOutButtons) loggedOutButtons.style.display = 'flex';
        }
    } catch (error) {
        console.error('Error fetching auth status:', error);
        // If an error occurs, default to showing the logged-out view
        if (loggedOutButtons) loggedOutButtons.style.display = 'flex';
    }

    // Hamburger menu toggle logic
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }
});
