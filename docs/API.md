# MusicBox API reference

Base URL (development): `http://localhost:5000/api`
https://musicbox-1-0kl4.onrender.com/api

Protected routes need the header `Authorization: Bearer <accessToken>`.
Errors always look like `{ "success": false, "message": "...", "errors": { "field": "message" } }` (`errors` only for validation failures).

Roles: **Public** (no login), **User** (any logged-in user), **Admin**.

## Auth

| Method | Route | Access | Body | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/register` | Public | `name`, `email`, `password` (min 8) | 201 `{ user, accessToken, refreshToken }` | 400 validation, 409 email taken |
| POST | `/auth/login` | Public | `email`, `password` | 200 `{ user, accessToken, refreshToken }` | 400 missing fields, 401 wrong credentials |
| POST | `/auth/refresh` | Public | `refreshToken` | 200 new `accessToken` and rotated `refreshToken` | 400, 401 invalid, expired or already used |
| POST | `/auth/logout` | Public | `refreshToken` | 200 `{ message }` | none |
| GET | `/auth/me` | User | none | 200 `{ user }` | 401 |

Access tokens last 15 minutes, refresh tokens 7 days. Refresh tokens are rotated on every use and only their SHA-256 hash is stored. Presenting an already-used refresh token revokes all of that user's sessions.

## Tracks

| Method | Route | Access | Notes |
| --- | --- | --- | --- |
| GET | `/tracks` | Public | Query: `q`, `mood`, `genre`, `sort` (`title` or newest), `page`, `limit` (max 100). Returns `{ tracks, total, page, pages }` |
| GET | `/tracks/moods` | Public | Aggregation: `{ moods: [{ mood, count }] }` |
| GET | `/tracks/mood/:mood` | Public | Auto-built mood playlist `{ mood, name, count, tracks }`. 400 for an unknown mood |
| GET | `/tracks/chart/top10` | Public | Aggregation: `{ days, chart: [{ rank, plays, listeners, track }] }`. Query `days` (1 to 30, default 7) |
| GET | `/tracks/:id` | Public | 400 invalid id, 404 not found |
| POST | `/tracks` | **Admin** | `title`, `artist`, `genre`, `mood`, `audioUrl`; optional `album`, `coverUrl`. 201 |
| PUT | `/tracks/:id` | **Admin** | Any of the fields above |
| DELETE | `/tracks/:id` | **Admin** | Also removes the track from playlists, likes and history |

Moods: `calm, happy, energetic, focus, melancholy, party`.
Genres: `pop, rock, lofi, electronic, classical, jazz, hiphop, indie, ambient`.

## Playlists (User, owner only: 403 for other users' playlists)

| Method | Route | Body | Notes |
| --- | --- | --- | --- |
| GET | `/playlists` | none | My playlists |
| POST | `/playlists` | `name`, optional `description`, `trackIds` | 201. 409 if you already have that name |
| GET | `/playlists/:id` | none | Tracks are populated |
| PUT | `/playlists/:id` | `name` and/or `description` | |
| DELETE | `/playlists/:id` | none | |
| POST | `/playlists/:id/tracks` | `trackId` | Adds without duplicates |
| DELETE | `/playlists/:id/tracks/:trackId` | none | |

## Likes, history, admin

| Method | Route | Access | Notes |
| --- | --- | --- | --- |
| GET | `/users/likes` | User | `{ tracks }` |
| POST | `/users/likes/:trackId` | User | Toggles. Returns `{ liked: true or false }` |
| POST | `/history` | User | Body `{ trackId }`. Ignores repeats of the same track within 30 s |
| GET | `/history` | User | Latest 30 distinct tracks |
| DELETE | `/history` | User | Clears my history |
| GET | `/admin/stats` | **Admin** | `{ stats: { users, tracks, playlists, plays, playsThisWeek } }` |
| GET | `/health` | Public | Liveness check |

## Status codes used

200 OK, 201 Created, 400 validation or bad id, 401 not logged in or bad token, 403 wrong role or not the owner, 404 not found, 409 duplicate, 500 unexpected error.
