const PlayHistory = require('../models/PlayHistory');
const Track = require('../models/Track');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/history   body: { trackId }
exports.record = asyncHandler(async (req, res) => {
  const { trackId } = req.body;
  if (!trackId) throw new ApiError(400, 'trackId is required');
  if (!(await Track.exists({ _id: trackId }))) throw new ApiError(404, 'Track not found');

  // Ignore accidental double-fires of the same track within 30 seconds.
  const last = await PlayHistory.findOne({ user: req.user._id, track: trackId }).sort({ playedAt: -1 });
  if (last && Date.now() - last.playedAt.getTime() < 30 * 1000) return res.json({ skipped: true });

  await PlayHistory.create({ user: req.user._id, track: trackId });
  return res.status(201).json({ message: 'Play recorded' });
});

// GET /api/history   - latest 30 distinct tracks, newest first
exports.recent = asyncHandler(async (req, res) => {
  const rows = await PlayHistory.find({ user: req.user._id }).sort({ playedAt: -1 }).limit(100).populate('track');
  const seen = new Set();
  const tracks = [];
  for (const row of rows) {
    if (!row.track) continue;
    const id = row.track._id.toString();
    if (seen.has(id)) continue;
    seen.add(id);
    tracks.push({ ...row.track.toObject(), playedAt: row.playedAt });
    if (tracks.length >= 30) break;
  }
  res.json({ tracks });
});

// DELETE /api/history
exports.clear = asyncHandler(async (req, res) => {
  await PlayHistory.deleteMany({ user: req.user._id });
  res.json({ message: 'History cleared' });
});
