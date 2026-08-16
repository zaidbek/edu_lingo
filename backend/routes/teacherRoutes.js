const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/teacherController');

router.use(protect);
router.get('/', ctrl.getTeachers);
router.get('/:id', ctrl.getTeacher);
router.post('/', authorize('admin', 'manager'), ctrl.createTeacher);
router.put('/:id', authorize('admin', 'manager'), ctrl.updateTeacher);
router.delete('/:id', authorize('admin'), ctrl.deleteTeacher);

module.exports = router;
