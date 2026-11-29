# MusicBox

A music player where listeners search songs, build playlists and get **mood-based collections**. Built with the MERN stack (MongoDB, Express, React, Node).

> **Unique twist:** every track is tagged with a mood, so a mood playlist is built automatically by a filter, and a **Top 10 this week** chart is computed with a MongoDB aggregation pipeline. The whole interface also changes colour with the selected or playing mood.

## Screenshots

Add your own screenshots here before submitting (put the images in `docs/screenshots/`):

| Landing | Home | Player | Admin |
| --- | --- | --- | --- |
| `![Landing](docs/screenshots/landing.png)` | `![Home](docs/screenshots/home.png)` | `![Player](docs/screenshots/player.png)` | `![Admin](docs/screenshots/admin.png)` |

## Features

- Register and login with **JWT access and refresh tokens** (refresh tokens are rotated and stored hashed); passwords hashed with **bcrypt**
- Roles: **listener** and **admin**, enforced by RBAC middleware on admin routes and mirrored by protected routes in React
- Admin catalogue: add, edit and delete tracks (audio URL, artist, genre, mood)
- Player built on the HTML `<audio>` element, with queue, next and previous, seek, volume
- Search by title, artist or album with mood and genre filters, paginated
- Playlists (create, rename, delete, add and remove tracks), liked songs, recently played
- **Auto-built mood playlists** and a **Top 10 this week** chart

## Tech stack

| Layer | Libraries |
| --- | --- |
| Backend | express, mongoose, dotenv, bcrypt, jsonwebtoken (CORS is a small hand-written middleware) |
| Frontend | react, react-router-dom, Fetch API, Context API (built with Vite) |
| Testing | Postman collection with assertions in `postman/` |

## Project structure

```
musicbox/
  server/
    config/        db connection, validated env, constants (moods, genres, roles)
    models/        User, Track, Playlist, PlayHistory (Mongoose schemas)
    controllers/   request handlers (auth, tracks, playlists, users, history, admin)
    routes/        route definitions per resource
    middleware/    auth (protect, authorize), errorHandler, cors
    utils/         ApiError, asyncHandler, token helpers
    seed/          seed script (admin, demo users, 24 tracks, play history)
    app.js         Express app (no listen, so it is easy to test)
    server.js      connects to MongoDB and starts listening
  client/
    src/api/       fetch wrapper with automatic token refresh
    src/context/   AuthContext, LibraryContext (likes), PlayerContext (audio)
    src/components/ player bar, track row, top 10, route guards, shared states
    src/pages/     Landing, Login, Register, Home, Search, MoodPage, Library, PlaylistPage, History, admin/*
    src/styles/    tokens.css (design tokens) and app.css
  postman/         MusicBox.postman_collection.json
  docs/            ER-diagram.md, API.md
```

## Setup

You need Node 18+ and a MongoDB database (local or a free MongoDB Atlas cluster).

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # then edit .env (see the table below)
npm run seed              # admin, demo users, 24 tracks, play history
npm run dev               # API on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev               # app on http://localhost:5173 (proxies /api to the backend)
```

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@musicbox.dev` | `Admin@12345` (override with `ADMIN_PASSWORD` in `.env`) |
| Listener | `listener@musicbox.dev` | `Listener@123` |

Public sign-up always creates a **listener**. The only way to get an admin is the seed script, which is intentional.

## Environment variables

`server/.env` (never committed, see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development` or `production` (hides error stacks in production) |
| `PORT` | API port, default 5000 |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Two different long random strings |
| `JWT_ACCESS_EXPIRES`, `JWT_REFRESH_EXPIRES` | Defaults `15m` and `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma separated |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used only by the seed script |

`client/.env` (optional):

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL when deployed, for example `https://your-api.onrender.com/api`. Leave empty in development |
| `VITE_REPO_URL` | Your GitHub repo URL, used by the "Build notes" links on the landing page |

## API documentation

See [`docs/API.md`](docs/API.md) for every route, body and status code. Import [`postman/MusicBox.postman_collection.json`](postman/MusicBox.postman_collection.json) into Postman and run it with the Collection Runner (after `npm run seed`).

## Database design

See [`docs/ER-diagram.md`](docs/ER-diagram.md): four collections (User, Track, Playlist, PlayHistory), the relationships, six indexes and both aggregation pipelines.

## How the requirements are met

| Requirement | Where |
| --- | --- |
| MVC backend (models, controllers, routes, middleware, config) | `server/` folders above |
| `.env` for secrets, never committed | `server/.env.example`, `.gitignore`, `config/env.js` fails fast when a variable is missing |
| Registration and login with bcrypt, JWT access and refresh tokens | `controllers/authController.js`, `models/User.js`, `utils/tokens.js` |
| Protected route and RBAC route | `protect` on playlists, likes, history. `authorize('admin')` on track create, update, delete and `/admin/stats` |
| Mongoose schemas with validation and relationships | `server/models/*` (required, enum, match, minlength, custom validator, `ref`s) |
| Aggregation pipeline and index | `trackController.topTen`, `moodSummary`. Indexes listed in the ER document |
| Centralised error handling with proper status codes | `middleware/errorHandler.js` (400, 401, 403, 404, 409, 500) |
| REST API tested with Postman | `postman/` (55 requests with assertions) |
| React with routing, controlled forms, Context API, protected pages | `client/src` (`App.jsx`, `ProtectedRoute.jsx`, three contexts, Login, Register, TrackForm and Library forms) |
| Unique twist | Mood mixes, Top 10 chart, mood-tinted interface |

## Design notes

- The accent colour is one CSS variable (`--accent`) set to the current mood. Surfaces are mixed from it with `color-mix`, so the page tint follows the music. `@property` makes the change animate.
- All spacing, radii and colours come from `client/src/styles/tokens.css`. Components never use raw values.
- Cover art is generated from the track's mood and title, so no image files are needed.
- Motion is limited to the colour change when the mood changes and the equalizer on the playing track, and both respect `prefers-reduced-motion`.

## Deployment

1. **Database:** create a free MongoDB Atlas cluster, allow network access, copy the connection string.
2. **Backend (Render, Railway or similar):** root directory `server`, build command `npm install`, start command `npm start`. Set every variable from the table above, with `NODE_ENV=production` and `CLIENT_URL` set to your frontend URL. Run `npm run seed` once (from the host's shell, or locally with the Atlas `MONGO_URI`).
3. **Frontend (Vercel or Netlify):** root directory `client`, build command `npm run build`, output `dist`. Set `VITE_API_URL` to `https://<your-api>/api`. `vercel.json` and `public/_redirects` already handle client-side routing.
4. Open the deployed site, log in with the demo listener, and play a track.

## Security notes and limitations

- Tokens are kept in `localStorage`, which keeps the project simple but is exposed to XSS. A production app would put the refresh token in an `httpOnly` cookie.
- No rate limiting on login. `express-rate-limit` would be the next addition.
- Demo audio comes from SoundHelix example files. Replace them with royalty-free tracks you are allowed to stream before publishing.
- Search uses a case-insensitive regex, which is fine for a small catalogue. A larger one would use a text index.
