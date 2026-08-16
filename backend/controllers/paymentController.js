const asyncHandler = require('../middleware/asyncHandler');
const Payment = require('../models/Payment');

exports.getPayments = asyncHandler(async (req, res) => {
  const { student, status } = req.query;
  const filter = {};
  if (student) filter.student = student;
  if (status) filter.status = status;
  const payments = await Payment.find(filter).populate('student', 'fullName').sort('-createdAt');
  res.json(payments);
});

exports.createPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.create(req.body);
  res.status(201).json(payment);
});

exports.updatePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  res.json(payment);
});

exports.deletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findByIdAndDelete(req.params.id);
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  res.json({ message: 'Payment deleted' });
});
