const User = require('../models/User');
const Track = require('../models/Track');
const Playlist = require('../models/Playlist');
const PlayHistory = require('../models/PlayHistory');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats   (admin)
exports.stats = asyncHandler(async (_req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [users, tracks, playlists, plays, playsThisWeek] = await Promise.all([
    User.countDocuments(),
    Track.countDocuments(),
    Playlist.countDocuments(),
    PlayHistory.countDocuments(),
    PlayHistory.countDocuments({ playedAt: { $gte: weekAgo } }),
  ]);
  res.json({ stats: { users, tracks, playlists, plays, playsThisWeek } });
});
