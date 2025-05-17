// This script runs when the homepage (index.html) is loaded.
document.addEventListener('DOMContentLoaded', () => {
  // Get references to the authentication button containers in the header.
  const loggedOutButtons = document.querySelector('.auth-buttons.logged-out');
  const loggedInButtons = document.querySelector('.auth-buttons.logged-in');

  // Function to display the UI for a logged-in user.
  function showLoggedInView() {
    if (loggedOutButtons) {
      loggedOutButtons.style.display = 'none'; // Hide "Login" and "Register" buttons.
    }
    if (loggedInButtons) {
      loggedInButtons.style.display = 'flex'; // Show "Profile" and "Logout" buttons.
      // 'flex' is used because .auth-buttons is styled with display: flex.
    }
  }

  function showLoggedOutView() {
    if (loggedOutButtons) {
      loggedOutButtons.style.display = 'flex'; // Show "Login" and "Register" buttons.
    }
    if (loggedInButtons) {
      loggedInButtons.style.display = 'none'; // Hide "Profile" and "Logout" buttons.
    }
  }
  showLoggedInView();

  // Event listener for the logout form (optional, for client-side interactions before submit).
  const logoutForm = document.querySelector('.logout-form-wrapper');
  if (logoutForm) {
    logoutForm.addEventListener('submit', function (event) {
      // This is where you could add a client-side confirmation dialog (e.g., "Are you sure you want to logout?").
      // For now, it will just proceed with the form submission.
      // The form POSTs to `/users/logout?_method=DELETE`, and your backend will handle the session invalidation
      // and redirect the user (e.g., to the login page).
      console.log('Logout form submitted. Server will handle session and redirect.');
    });
  }

  // Hamburger menu toggle (if you have one and it needs JS)
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links'); // Assuming your mobile nav links container has this class
  // const mobileAuthButtons = document.querySelector('.nav-actions .auth-buttons'); // If auth buttons are also in mobile menu

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });
  }
});