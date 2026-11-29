const router = require('express').Router();
const ctrl = require('../controllers/trackController');
const { protect, authorize } = require('../middleware/auth');

// Public catalogue (fixed paths must come before "/:id")
router.get('/', ctrl.listTracks);
router.get('/moods', ctrl.moodSummary);
router.get('/mood/:mood', ctrl.tracksByMood);
router.get('/chart/top10', ctrl.topTen);
router.get('/:id', ctrl.getTrack);

// Admin only (RBAC)
router.post('/', protect, authorize('admin'), ctrl.createTrack);
router.put('/:id', protect, authorize('admin'), ctrl.updateTrack);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteTrack);

module.exports = router;
