const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Playlist name is required'], trim: true, maxlength: [80, 'Name is too long'] },
    description: { type: String, trim: true, maxlength: [300, 'Description is too long'], default: '' },
    // Relationships: owner (one User) and tracks (many Tracks)
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tracks: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Track' }],
      validate: [(arr) => arr.length <= 500, 'A playlist can hold at most 500 tracks'],
    },
  },
  { timestamps: true }
);

// One user cannot have two playlists with the same name; also serves "my playlists" lookups.
playlistSchema.index({ owner: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Playlist', playlistSchema);
