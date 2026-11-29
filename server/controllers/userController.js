const User = require('../models/User');
const Track = require('../models/Track');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users/likes
exports.getLikes = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('likedTracks');
  res.json({ tracks: user.likedTracks.filter(Boolean) });
});

// POST /api/users/likes/:trackId   - toggles like / unlike
exports.toggleLike = asyncHandler(async (req, res) => {
  const { trackId } = req.params;
  if (!(await Track.exists({ _id: trackId }))) throw new ApiError(404, 'Track not found');

  const alreadyLiked = await User.exists({ _id: req.user._id, likedTracks: trackId });
  await User.updateOne(
    { _id: req.user._id },
    alreadyLiked ? { $pull: { likedTracks: trackId } } : { $addToSet: { likedTracks: trackId } }
  );
  res.json({ liked: !alreadyLiked });
});
