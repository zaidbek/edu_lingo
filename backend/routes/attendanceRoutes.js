const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/attendanceController');

router.use(protect);
router.get('/', ctrl.getAttendance);
router.get('/today-summary', ctrl.getTodaySummary);
router.get('/history/:groupId', ctrl.getGroupHistory);
router.post('/', ctrl.markAttendance);
router.put('/:id', ctrl.updateAttendance);

module.exports = router;
