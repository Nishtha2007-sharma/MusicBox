const router = require('express').Router();
const ctrl = require('../controllers/playlistController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(ctrl.listMine).post(ctrl.create);
router.route('/:id').get(ctrl.getOne).put(ctrl.update).delete(ctrl.remove);
router.post('/:id/tracks', ctrl.addTrack);
router.delete('/:id/tracks/:trackId', ctrl.removeTrack);

module.exports = router;
