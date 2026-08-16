const asyncHandler = require('../middleware/asyncHandler');
const Group = require('../models/Group');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const groupWithStats = async (group) => {
  const students = await Student.find({ group: group._id });
  const studentIds = students.map((s) => s._id);
  const records = await Attendance.find({ student: { $in: studentIds } });
  const total = records.length;
  const present = records.filter((r) => r.status === 'present').length;
  const rate = total ? Math.round((present / total) * 100) : 0;
  return { ...group.toObject(), studentsCount: students.length, attendanceRate: rate };
};

exports.getGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find().populate('teacher', 'name subject').sort('-createdAt');
  const result = await Promise.all(groups.map(groupWithStats));
  res.json(result);
});

exports.getGroup = asyncHandler(async (req, res) => {
  const group = await Group.findById(req.params.id).populate('teacher', 'name subject phone');
  if (!group) return res.status(404).json({ message: 'Group not found' });

  const students = await Student.find({ group: group._id }).sort('fullName');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayAttendance = await Attendance.find({
    group: group._id,
    date: { $gte: today, $lt: tomorrow },
  });

  const attendanceMap = {};
  todayAttendance.forEach((a) => (attendanceMap[a.student.toString()] = a.status));

  const studentsWithStatus = students.map((s) => ({
    ...s.toObject(),
    todayStatus: attendanceMap[s._id.toString()] || 'not_marked',
  }));

  const present = studentsWithStatus.filter((s) => s.todayStatus === 'present').length;
  const absent = studentsWithStatus.filter((s) => s.todayStatus === 'absent').length;
  const total = students.length;
  const rate = total ? Math.round((present / total) * 100) : 0;

  res.json({
    group,
    students: studentsWithStatus,
    today: { total, present, absent, rate, date: today },
  });
});

exports.createGroup = asyncHandler(async (req, res) => {
  const group = await Group.create(req.body);
  res.status(201).json(group);
});

exports.updateGroup = asyncHandler(async (req, res) => {
  const group = await Group.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!group) return res.status(404).json({ message: 'Group not found' });
  res.json(group);
});

exports.deleteGroup = asyncHandler(async (req, res) => {
  const group = await Group.findByIdAndDelete(req.params.id);
  if (!group) return res.status(404).json({ message: 'Group not found' });
  res.json({ message: 'Group deleted' });
});
