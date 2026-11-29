const mongoose = require('mongoose');

const playHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
  playedAt: { type: Date, default: Date.now },
});

// "Recently played" for one user, newest first.
playHistorySchema.index({ user: 1, playedAt: -1 });
// Weekly chart: range scan on playedAt, then group by track.
playHistorySchema.index({ playedAt: -1, track: 1 });

module.exports = mongoose.model('PlayHistory', playHistorySchema);
