# MoodTune 🎶

MoodTune is a full-stack Node.js application that pairs your **current mood** with hand-picked musical recommendations from the Spotify catalogue.
Choose how you feel, connect a Spotify account, and instantly explore tracks that match your vibe. The project was developed for the UoG "Web Development & the Cloud" module (2025 S1, Group 30).

---

## Table of Contents
1. [Demo](#demo)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Database](#database)
7. [Available scripts](#available-scripts)
8. [Known issues / limitations](#known-issues--limitations)
9. [License](#license)

---

## Demo

> Screenshots / GIF demo coming soon! Run the project locally and open `http://localhost:3000` to explore.

---

## Features

• Responsive single-page interface (HTML/CSS/Vanilla JS) with glass-morphism design.
• **Hamburger navigation** & mobile-first layout.
• Dark / Light theme switcher stored in `localStorage`.
• Register / Log-in / Log-out using **Passport-Local** and secure sessions.
• Passwords hashed with **bcrypt**.

• **Spotify OAuth** (PKCE) login & token refresh.
• Mood selector (Happy, Sad, Energetic, Relaxed, Focused) returns mood-tuned track recommendations via the Spotify Web API.
• Free-text **search** for songs, albums or artists.
• Artwork, artist & album info, "Listen on Spotify" links.
• Like 👍 / Dislike 👎 feedback stored in MySQL for future model tuning.
• Admin / Profile pages (view users & feedback).
• Helmet CSP for basic security hardening.

---

## Tech stack

• Node.js + Express
• EJS server-rendered views + static assets in `public/`
• MySQL 8 (see [`moodtune.sql`](moodtune.sql))
• Passport.js authentication
• Spotify Web API via `spotify-web-api-node`
• Vanilla JS front-end (no frameworks)
• CSS built from scratch – no Bootstrap or Tailwind
• ESLint & Nodemon for DX

---

## Getting started

### Prerequisites
1. **Node.js** v18 or later
2. **MySQL** server (local or remote)
3. A **Spotify developer account** ‑ create an app at <https://developer.spotify.com/dashboard> to obtain credentials.

### Installation
```bash
# 1. Clone the repository
$ git clone https://github.com/your-username/moodtune.git
$ cd moodtune

# 2. Install dependencies
$ npm install

# 3. Create an environment file
$ cp .env.example .env
# Then open .env and fill in your secrets (see below)

# 4. Import the database schema
$ mysql -u <user> -p < database_name < moodtune.sql

# 5. Start the development server
$ npm run dev
# or for production-like mode
$ npm start

# 6. Visit the app
Open http://localhost:3000 in your browser.
```

> **Tip:** Use `nodemon` (`npm run dev`) for auto-restarts while developing.

---

## Environment variables
Create a `.env` file in the project root with the following keys:

```ini
# App
PORT=3000                # (optional) Defaults to 3000
SESSION_SECRET=super-secret-string

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=moodtune

# Spotify OAuth
CLIENT_ID=yourSpotifyClientID
CLIENT_SECRET=yourSpotifyClientSecret
SPOTIFY_REDIRECT_URI=http://localhost:3000/spotify/callback
```

---

## Database
Run the SQL script to create tables and some seed data:
```bash
mysql -u <user> -p < moodtune.sql
```
Tables created:
* `Users` – local authentication details
* `Feedbacks` – like/dislike flags keyed by `spotify_track_id`
* Additional tables for admin analytics *(see SQL file)*

---

## Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server with **nodemon** + `NODE_ENV=development` |
| `npm start`   | Start server in standard Node.js runtime |

---

## Known issues / limitations

* **Tokens:** Spotify access tokens are refreshed periodically, but prolonged inactivity may still require re-authentication.
* **Recommendation logic:** Mood search currently relies on curated keyword queries, not advanced audio features—future improvement opportunity.
* **Error handling / validation:** Front-end validation is basic; some edge cases may produce generic error messages.
* **Tests:** No automated tests yet – contributions welcome!
* **Deployment:** Repository is configured for local development. Production deployment (Heroku, Vercel, etc.) will require secure environment variables and updated CSP settings.

---

## License

Released for educational purposes. Feel free to fork and iterate! © 2025 MoodTune Team (Group 30).
