# MoodTune

MoodTune is a web application that recommends music based on your mood using the Spotify Web API. Select how you're feeling, and get personalized song recommendations that match your emotional state.

## Features

- **Mood-Based Recommendations**: Get music recommendations based on your current mood (happy, sad, energetic, relaxed, focused)
- **Spotify Integration**: Search Spotify's vast catalog and listen to 30-second song previews
- **User Accounts**: Create an account to save your preferences and track your mood and listening history
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Technologies Used

### Backend
- Node.js and Express
- MongoDB for user data storage
- JWT for authentication
- Spotify Web API

### Frontend
- HTML5, CSS3, JavaScript
- Responsive design with CSS Grid and Flexbox
- Font Awesome for icons

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- npm (v6 or higher)
- MongoDB

You'll also need a Spotify Developer account to obtain API credentials:
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard/)
2. Create a new application
3. Note your Client ID and Client Secret
4. Add `http://localhost:5000/api/spotify/callback` as a Redirect URI in your app settings

## Installation

1. Clone the repository:
   ```
   git clone https://github.com/your-username/moodtune.git
   cd moodtune
   ```

2. Install backend dependencies:
   ```
   cd backend
   npm install
   ```

3. Configure environment variables:
   - Copy the `config/env.example` file to `.env` in the backend directory
   - Fill in your MongoDB URI, JWT secret, and Spotify API credentials

4. Start the backend server:
   ```
   npm run dev
   ```

5. In a new terminal, navigate to the frontend directory and open `index.html` in your browser.

## Usage

1. Browse to the application (http://localhost:5000 if running locally)
2. Sign up for an account or log in
3. Select your current mood from the available options
4. Explore your personalized music recommendations
5. Play 30-second previews directly in the app or open tracks in Spotify

## Project Structure

```
MoodTune/
├── backend/               # Server-side code
│   ├── config/            # Configuration files
│   ├── controllers/       # Request handlers
│   ├── middleware/        # Custom middleware
│   ├── models/            # Data models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── utils/             # Utility functions
│   ├── package.json       # Backend dependencies
│   └── server.js          # Entry point
├── frontend/              # Client-side code
│   ├── public/            # Static assets
│   │   ├── css/           # Stylesheets
│   │   ├── js/            # Client-side JavaScript
│   │   └── img/           # Images
│   └── index.html         # Main HTML file
└── README.md              # Project documentation
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `GET /api/auth/logout` - Logout a user
- `GET /api/auth/me` - Get logged in user's data

### User
- `PUT /api/users/update` - Update user profile
- `GET /api/users/history` - Get user's history (moods and songs)
- `DELETE /api/users/history` - Clear user's history

### Spotify
- `GET /api/spotify/login` - Initiate Spotify authorization
- `GET /api/spotify/callback` - Handle Spotify authorization callback
- `GET /api/spotify/search` - Search Spotify catalog
- `GET /api/spotify/recommendations` - Get track recommendations
- `GET /api/spotify/audio-features/:id` - Get audio features for a track
- `GET /api/spotify/recommendations/mood/:mood` - Get mood-based recommendations

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgements

- [Spotify Web API](https://developer.spotify.com/documentation/web-api/)
- [Font Awesome](https://fontawesome.com/)
- [Google Fonts](https://fonts.google.com/) 