# MusicBox: database schema (ER diagram)

Mermaid renders this diagram automatically on GitHub. To export an image for your report, paste the code block into <https://mermaid.live> and download PNG or SVG.

```mermaid
erDiagram
    USER ||--o{ PLAYLIST : owns
    USER ||--o{ PLAY_HISTORY : "listens (plays)"
    USER }o--o{ TRACK : likes
    USER ||--o{ TRACK : "adds (admin)"
    TRACK ||--o{ PLAY_HISTORY : "is played in"
    PLAYLIST }o--o{ TRACK : contains

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hash, select false"
        string role "listener or admin"
        ObjectId[] likedTracks FK
        string[] refreshTokens "SHA-256 hashes, select false"
        date createdAt
    }
    TRACK {
        ObjectId _id PK
        string title
        string artist
        string album
        string genre "enum"
        string mood "enum"
        string audioUrl
        string coverUrl
        ObjectId createdBy FK
        date createdAt
    }
    PLAYLIST {
        ObjectId _id PK
        string name "unique per owner"
        string description
        ObjectId owner FK
        ObjectId[] tracks FK
        date createdAt
    }
    PLAY_HISTORY {
        ObjectId _id PK
        ObjectId user FK
        ObjectId track FK
        date playedAt
    }
```

## Relationships

| Relationship | Type | How it is stored |
| --- | --- | --- |
| User owns Playlist | one to many | `Playlist.owner` references `User` |
| Playlist contains Track | many to many | `Playlist.tracks` array of `Track` ids |
| User likes Track | many to many | `User.likedTracks` array of `Track` ids |
| Admin adds Track | one to many | `Track.createdBy` references `User` |
| User plays Track | many to many through PlayHistory | one `PlayHistory` document per play |

## Indexes

| Collection | Index | Why |
| --- | --- | --- |
| User | `{ email: 1 }` unique | Fast login lookup, no duplicate accounts |
| Track | `{ mood: 1, genre: 1 }` | Mood playlists and mood + genre filters |
| Track | `{ createdAt: -1 }` | "Newest first" listing |
| Playlist | `{ owner: 1, name: 1 }` unique | "My playlists" lookups, no duplicate names per user |
| PlayHistory | `{ user: 1, playedAt: -1 }` | Recently played for one user |
| PlayHistory | `{ playedAt: -1, track: 1 }` | Range scan for the weekly chart |

## Aggregation pipelines

**Top 10 this week** (`GET /api/tracks/chart/top10`) on `PlayHistory`:

1. `$match` plays where `playedAt >= now - 7 days`
2. `$group` by `track`, with `plays = $sum: 1` and the set of distinct `user` ids
3. `$addFields` turn the listener set into a count
4. `$sort` by plays, then listeners
5. `$limit` 10
6. `$lookup` the full track from `tracks`
7. `$unwind` and `$project` the final shape

**Mood summary** (`GET /api/tracks/moods`) on `Track`: `$group` by `mood` with a count.
