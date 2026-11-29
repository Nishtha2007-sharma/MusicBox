const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/likes', ctrl.getLikes);
router.post('/likes/:trackId', ctrl.toggleLike);

module.exports = router;
