const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/notificationController');

router.use(protect);
router.get('/', ctrl.getNotifications);
router.put('/:id/read', ctrl.markRead);
router.post('/', authorize('admin', 'manager'), ctrl.createNotification);

module.exports = router;
