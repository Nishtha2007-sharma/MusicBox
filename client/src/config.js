export const MOODS = ['calm', 'happy', 'energetic', 'focus', 'melancholy', 'party'];
export const GENRES = ['pop', 'rock', 'lofi', 'electronic', 'classical', 'jazz', 'hiphop', 'indie', 'ambient'];

const repo = (import.meta.env.VITE_REPO_URL || 'https://github.com/Nishtha2007-sharma/MusicBox').replace(/\/$/, '');
export const LINKS = {
  repo,
  postman: `${repo}/blob/main/postman/MusicBox.postman_collection.json`,
  er: `${repo}/blob/main/docs/ER-diagram.md`,
  api: `${repo}/blob/main/docs/API.md`,
};
