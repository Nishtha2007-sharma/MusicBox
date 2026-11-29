const router = require('express').Router();
const ctrl = require('../controllers/historyController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(ctrl.recent).post(ctrl.record).delete(ctrl.clear);

module.exports = router;
