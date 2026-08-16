const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/studentController');

router.use(protect);
router.get('/', ctrl.getStudents);
router.get('/:id', ctrl.getStudent);
router.post('/', authorize('admin', 'manager'), ctrl.createStudent);
router.put('/:id', authorize('admin', 'manager'), ctrl.updateStudent);
router.delete('/:id', authorize('admin', 'manager'), ctrl.deleteStudent);

module.exports = router;
