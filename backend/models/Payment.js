const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['paid', 'pending', 'overdue'], default: 'pending' },
    period: { type: String }, // e.g. "August 2026"
    paidAt: { type: Date },
    nextPaymentDate: { type: Date },
    method: { type: String, default: 'cash' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
