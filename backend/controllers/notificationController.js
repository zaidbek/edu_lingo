const asyncHandler = require('../middleware/asyncHandler');
const Notification = require('../models/Notification');

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    $or: [{ forRole: 'all' }, { forRole: req.user.role }],
  })
    .sort('-createdAt')
    .limit(20);
  res.json(notifications);
});

exports.markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  if (!n) return res.status(404).json({ message: 'Notification not found' });
  res.json(n);
});

exports.createNotification = asyncHandler(async (req, res) => {
  const n = await Notification.create(req.body);
  res.status(201).json(n);
});
