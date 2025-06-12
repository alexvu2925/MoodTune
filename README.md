# MoodTune

MoodTune is a Node.js and Express web application that connects your mood with Spotify music recommendations. Users can register accounts, manage a personal profile, and save their favourite tracks. The app integrates with the Spotify API to perform searches and generate playlists based on a selected mood.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create a `.env` file** in the project root with values for the following variables:
   - `SESSION_SECRET` – secret for Express sessions
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` – MySQL connection settings
   - `CLIENT_ID`, `CLIENT_SECRET`, `REDIRECT_URL` – Spotify API credentials
3. **Import the database schema** using `moodtune.sql` into your MySQL server.
4. **Run the app**
   ```bash
   npm start
   ```
   or run `npm run dev` to start the server with nodemon for automatic restarts.

The server listens on port `8080` by default.

## Features

- User registration and login with hashed passwords
- Profile page with editable information and avatar uploads
- Spotify authentication and search
- Mood‑based track recommendations
- Ability to save songs and manage your own list
- Like/dislike feedback for songs
- Admin dashboard for managing users

## Known Issues / Limitations

- Credentials for the Spotify API are printed to the console in `spotify-api.js` which should be removed for production use.
- There are currently no automated tests.