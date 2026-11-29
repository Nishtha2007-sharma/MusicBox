const Track = require('../models/Track');
const Playlist = require('../models/Playlist');
const User = require('../models/User');
const PlayHistory = require('../models/PlayHistory');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { MOODS } = require('../config/constants');

const FIELDS = ['title', 'artist', 'album', 'genre', 'mood', 'audioUrl', 'coverUrl'];
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// GET /api/tracks?q=&mood=&genre=&sort=&page=&limit=   (public)
exports.listTracks = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const filter = {};
  if (req.query.mood) filter.mood = String(req.query.mood).toLowerCase();
  if (req.query.genre) filter.genre = String(req.query.genre).toLowerCase();
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).trim().slice(0, 60)), 'i');
    filter.$or = [{ title: rx }, { artist: rx }, { album: rx }];
  }
  const sort = req.query.sort === 'title' ? { title: 1, _id: 1 } : { createdAt: -1, _id: -1 };

  const [tracks, total] = await Promise.all([
    Track.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Track.countDocuments(filter),
  ]);
  res.json({ tracks, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/tracks/:id   (public)
exports.getTrack = asyncHandler(async (req, res) => {
  const track = await Track.findById(req.params.id);
  if (!track) throw new ApiError(404, 'Track not found');
  res.json({ track });
});

// GET /api/tracks/moods   (public) - AGGREGATION: number of tracks per mood
exports.moodSummary = asyncHandler(async (_req, res) => {
  const rows = await Track.aggregate([{ $group: { _id: '$mood', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  res.json({ moods: MOODS.map((mood) => ({ mood, count: counts[mood] || 0 })) });
});

// GET /api/tracks/mood/:mood   (public) - the auto-built mood playlist: a filter on the mood tag
exports.tracksByMood = asyncHandler(async (req, res) => {
  const mood = String(req.params.mood).toLowerCase();
  if (!MOODS.includes(mood)) throw new ApiError(400, `Unknown mood. Choose one of: ${MOODS.join(', ')}`);

  const filter = { mood };
  if (req.query.genre) filter.genre = String(req.query.genre).toLowerCase();
  const tracks = await Track.find(filter).sort({ createdAt: -1, _id: -1 }).limit(50);
  res.json({ mood, name: `${cap(mood)} mix`, count: tracks.length, tracks });
});

// GET /api/tracks/chart/top10?days=7   (public) - AGGREGATION: most played tracks in the last N days
exports.topTen = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 30);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const rows = await PlayHistory.aggregate([
    { $match: { playedAt: { $gte: since } } }, // uses the { playedAt: -1, track: 1 } index
    { $group: { _id: '$track', plays: { $sum: 1 }, listeners: { $addToSet: '$user' } } },
    { $addFields: { listeners: { $size: '$listeners' } } },
    { $sort: { plays: -1, listeners: -1, _id: 1 } },
    { $limit: 10 },
    { $lookup: { from: 'tracks', localField: '_id', foreignField: '_id', as: 'track' } },
    { $unwind: '$track' },
    { $project: { _id: 0, plays: 1, listeners: 1, track: 1 } },
  ]);

  res.json({ days, chart: rows.map((row, i) => ({ rank: i + 1, ...row })) });
});

// POST /api/tracks   (admin)
exports.createTrack = asyncHandler(async (req, res) => {
  const track = await Track.create({ ...pick(req.body, FIELDS), createdBy: req.user._id });
  res.status(201).json({ track });
});

// PUT /api/tracks/:id   (admin)
exports.updateTrack = asyncHandler(async (req, res) => {
  const track = await Track.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
    new: true,
    runValidators: true,
  });
  if (!track) throw new ApiError(404, 'Track not found');
  res.json({ track });
});

// DELETE /api/tracks/:id   (admin) - also removes the track from playlists, likes and history
exports.deleteTrack = asyncHandler(async (req, res) => {
  const track = await Track.findByIdAndDelete(req.params.id);
  if (!track) throw new ApiError(404, 'Track not found');
  await Promise.all([
    Playlist.updateMany({ tracks: track._id }, { $pull: { tracks: track._id } }),
    User.updateMany({ likedTracks: track._id }, { $pull: { likedTracks: track._id } }),
    PlayHistory.deleteMany({ track: track._id }),
  ]);
  res.json({ message: 'Track deleted' });
});
