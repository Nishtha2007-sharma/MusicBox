const mongoose = require('mongoose');
const { MOODS, GENRES } = require('../config/constants');

const trackSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [120, 'Title is too long'] },
    artist: { type: String, required: [true, 'Artist is required'], trim: true, maxlength: [80, 'Artist is too long'] },
    album: { type: String, trim: true, maxlength: [120, 'Album is too long'] },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      lowercase: true,
      enum: { values: GENRES, message: `Genre must be one of: ${GENRES.join(', ')}` },
    },
    mood: {
      type: String,
      required: [true, 'Mood is required'],
      lowercase: true,
      enum: { values: MOODS, message: `Mood must be one of: ${MOODS.join(', ')}` },
    },
    audioUrl: {
      type: String,
      required: [true, 'Audio URL is required'],
      trim: true,
      match: [/^https?:\/\/\S+$/i, 'Audio URL must start with http:// or https://'],
    },
    coverUrl: { type: String, trim: true, match: [/^https?:\/\/\S+$/i, 'Cover URL must start with http:// or https://'] },
    // Relationship: the admin who added the track
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// Compound index: speeds up mood and mood+genre filtering (mood playlists, search filters).
trackSchema.index({ mood: 1, genre: 1 });
trackSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Track', trackSchema);
