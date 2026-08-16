const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/groupController');

router.use(protect);
router.get('/', ctrl.getGroups);
router.get('/:id', ctrl.getGroup);
router.post('/', authorize('admin', 'manager'), ctrl.createGroup);
router.put('/:id', authorize('admin', 'manager'), ctrl.updateGroup);
router.delete('/:id', authorize('admin', 'manager'), ctrl.deleteGroup);

module.exports = router;
