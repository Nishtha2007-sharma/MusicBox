// Usage:  npm run seed          (adds admin, demo listeners, tracks and play history if missing)
//         npm run seed:fresh    (wipes all collections first)
const mongoose = require('mongoose');
require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Track = require('../models/Track');
const Playlist = require('../models/Playlist');
const PlayHistory = require('../models/PlayHistory');

// Demo audio: SoundHelix example MP3s (free demo files). Replace with your own royalty-free tracks.
const audio = (n) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${(n % 16) + 1}.mp3`;

// [title, artist, genre, mood]
const CATALOGUE = [
  ['Slow Tide', 'Lumen Park', 'ambient', 'calm'],
  ['Paper Lanterns', 'Hollow Pines', 'lofi', 'calm'],
  ['Blue Hour Drift', 'Aster Vale', 'ambient', 'calm'],
  ['Soft Static', 'Moth and Maple', 'indie', 'calm'],
  ['Sunny Side Up', 'The Marigolds', 'pop', 'happy'],
  ['Bicycle Bells', 'Juno Day', 'indie', 'happy'],
  ['Honey Roads', 'Coral Lines', 'pop', 'happy'],
  ['Lemonade Sky', 'Pip and Pepper', 'pop', 'happy'],
  ['Voltage', 'Neon Harbor', 'electronic', 'energetic'],
  ['Run the Light', 'Kestrel', 'rock', 'energetic'],
  ['Overdrive 88', 'Static Bloom', 'electronic', 'energetic'],
  ['Pulse Engine', 'Rook and Rail', 'rock', 'energetic'],
  ['Deep Work', 'Quiet Circuit', 'lofi', 'focus'],
  ['Graph Paper', 'Mono Atlas', 'ambient', 'focus'],
  ['Library Rain', 'Hollow Pines', 'lofi', 'focus'],
  ['Steady State', 'Aster Vale', 'classical', 'focus'],
  ['Last Train Home', 'Ember Choir', 'indie', 'melancholy'],
  ['Gray November', 'Marlow Reed', 'jazz', 'melancholy'],
  ['Empty Platforms', 'Ember Choir', 'classical', 'melancholy'],
  ['Rain on Glass', 'Aster Vale', 'ambient', 'melancholy'],
  ['Midnight Confetti', 'Neon Harbor', 'electronic', 'party'],
  ['Glow Sticks', 'DJ Calico', 'hiphop', 'party'],
  ['Floor Is Lava', 'Juno Day', 'pop', 'party'],
  ['Last Call Anthem', 'Kestrel', 'rock', 'party'],
];

const findOrCreateUser = async (data) => (await User.findOne({ email: data.email })) || User.create(data);

(async () => {
  await connectDB();

  if (process.argv.includes('--fresh')) {
    await Promise.all([User.deleteMany(), Track.deleteMany(), Playlist.deleteMany(), PlayHistory.deleteMany()]);
    console.log('All collections cleared.');
  }

  const admin = await findOrCreateUser({
    name: process.env.ADMIN_NAME || 'MusicBox Admin',
    email: process.env.ADMIN_EMAIL || 'admin@musicbox.dev',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
  });

  const listeners = [];
  for (const [name, email] of [
    ['Demo Listener', 'listener@musicbox.dev'],
    ['Asha Rao', 'asha@musicbox.dev'],
    ['Kabir Mehta', 'kabir@musicbox.dev'],
  ]) {
    listeners.push(await findOrCreateUser({ name, email, password: 'Listener@123', role: 'listener' }));
  }

  if ((await Track.countDocuments()) === 0) {
    await Track.insertMany(
      CATALOGUE.map(([title, artist, genre, mood], i) => ({
        title, artist, genre, mood, audioUrl: audio(i), createdBy: admin._id,
      }))
    );
    console.log(`Inserted ${CATALOGUE.length} tracks.`);
  }

  if ((await PlayHistory.countDocuments()) === 0) {
    const tracks = (await Track.find()).sort(() => Math.random() - 0.5);
    const users = [admin, ...listeners];
    const docs = Array.from({ length: 400 }, () => ({
      user: users[Math.floor(Math.random() * users.length)]._id,
      // squaring the random number skews plays towards a few "hit" tracks so the chart has a shape
      track: tracks[Math.floor(Math.random() ** 2 * tracks.length)]._id,
      playedAt: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000),
    }));
    await PlayHistory.insertMany(docs);
    console.log(`Inserted ${docs.length} play history rows.`);
  }

  console.log('\nSeed complete. Demo logins:');
  console.log(`  admin     ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);
  console.log('  listener  listener@musicbox.dev / Listener@123');
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
