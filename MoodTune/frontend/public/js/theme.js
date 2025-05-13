// Theme handling module
const Theme = (function() {
  // Initialize theme
  function init() {
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const rootElement = document.documentElement;
    
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      rootElement.classList.add('light-theme');
      themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    // Theme toggle functionality
    themeToggleBtn.addEventListener('click', () => {
      if (rootElement.classList.contains('light-theme')) {
        rootElement.classList.remove('light-theme');
        themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', 'dark');
      } else {
        rootElement.classList.add('light-theme');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('theme', 'light');
      }
    });

    // Apply additional theme-specific adjustments
    applyThemeSpecificStyles();

    // Listen for system preference changes
    if (window.matchMedia) {
      const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
      
      // Set initial theme based on system preference if no saved preference
      if (!savedTheme) {
        if (prefersDarkScheme.matches) {
          rootElement.classList.remove('light-theme');
          themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
          localStorage.setItem('theme', 'dark');
        } else {
          rootElement.classList.add('light-theme');
          themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
          localStorage.setItem('theme', 'light');
        }
      }
      
      // Listen for changes to system preference
      prefersDarkScheme.addEventListener('change', (e) => {
        // Only auto-switch if user hasn't manually set a preference
        if (!localStorage.getItem('theme')) {
          if (e.matches) {
            rootElement.classList.remove('light-theme');
            themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
          } else {
            rootElement.classList.add('light-theme');
            themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
          }
        }
      });
    }
  }

  // Apply theme-specific style adjustments
  function applyThemeSpecificStyles() {
    const isLightTheme = document.documentElement.classList.contains('light-theme');
    
    // Adjust glass effects for light theme
    const glassElements = document.querySelectorAll('.glass, .glass-gradient, .glass-dark');
    
    glassElements.forEach(element => {
      if (isLightTheme) {
        element.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
      } else {
        element.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)';
      }
    });
  }

  // Public API
  return {
    init
  };
})(); 