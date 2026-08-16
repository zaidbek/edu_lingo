const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/paymentController');

router.use(protect);
router.get('/', ctrl.getPayments);
router.post('/', authorize('admin', 'manager'), ctrl.createPayment);
router.put('/:id', authorize('admin', 'manager'), ctrl.updatePayment);
router.delete('/:id', authorize('admin', 'manager'), ctrl.deletePayment);

module.exports = router;
