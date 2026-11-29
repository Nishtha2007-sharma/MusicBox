const Playlist = require('../models/Playlist');
const Track = require('../models/Track');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Loads a playlist and makes sure it belongs to the logged-in user.
const findOwned = async (req) => {
  const playlist = await Playlist.findById(req.params.id);
  if (!playlist) throw new ApiError(404, 'Playlist not found');
  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only access your own playlists');
  }
  return playlist;
};

const populated = (query) => query.populate('tracks');

// GET /api/playlists
exports.listMine = asyncHandler(async (req, res) => {
  const playlists = await Playlist.find({ owner: req.user._id })
    .sort({ updatedAt: -1 })
    .populate({ path: 'tracks', select: 'title artist mood coverUrl' });
  res.json({ playlists });
});

// POST /api/playlists   body: { name, description?, trackIds? }
exports.create = asyncHandler(async (req, res) => {
  const { name, description, trackIds } = req.body;
  let tracks = [];
  if (Array.isArray(trackIds) && trackIds.length) {
    const found = await Track.find({ _id: { $in: trackIds } }).select('_id');
    const valid = new Set(found.map((t) => t._id.toString()));
    tracks = trackIds.filter((id) => valid.has(String(id)));
  }
  const playlist = await Playlist.create({ name, description, owner: req.user._id, tracks });
  res.status(201).json({ playlist });
});

// GET /api/playlists/:id
exports.getOne = asyncHandler(async (req, res) => {
  await findOwned(req);
  const playlist = await populated(Playlist.findById(req.params.id));
  res.json({ playlist });
});

// PUT /api/playlists/:id   body: { name?, description? }
exports.update = asyncHandler(async (req, res) => {
  const playlist = await findOwned(req);
  if (req.body.name !== undefined) playlist.name = req.body.name;
  if (req.body.description !== undefined) playlist.description = req.body.description;
  await playlist.save();
  res.json({ playlist });
});

// DELETE /api/playlists/:id
exports.remove = asyncHandler(async (req, res) => {
  const playlist = await findOwned(req);
  await playlist.deleteOne();
  res.json({ message: 'Playlist deleted' });
});

// POST /api/playlists/:id/tracks   body: { trackId }
exports.addTrack = asyncHandler(async (req, res) => {
  const playlist = await findOwned(req);
  const { trackId } = req.body;
  if (!trackId) throw new ApiError(400, 'trackId is required');
  if (!(await Track.exists({ _id: trackId }))) throw new ApiError(404, 'Track not found');

  await Playlist.updateOne({ _id: playlist._id }, { $addToSet: { tracks: trackId } });
  res.json({ playlist: await populated(Playlist.findById(playlist._id)) });
});

// DELETE /api/playlists/:id/tracks/:trackId
exports.removeTrack = asyncHandler(async (req, res) => {
  const playlist = await findOwned(req);
  await Playlist.updateOne({ _id: playlist._id }, { $pull: { tracks: req.params.trackId } });
  res.json({ playlist: await populated(Playlist.findById(playlist._id)) });
});
