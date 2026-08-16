const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    message: { type: String, required: true },
    type: { type: String, enum: ['warning', 'info', 'success', 'error'], default: 'info' },
    icon: { type: String, default: '🔔' },
    isRead: { type: Boolean, default: false },
    forRole: { type: String, enum: ['admin', 'manager', 'teacher', 'all'], default: 'all' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
