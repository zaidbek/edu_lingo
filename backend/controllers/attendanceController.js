const asyncHandler = require('../middleware/asyncHandler');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// @route GET /api/attendance?group=&date=
exports.getAttendance = asyncHandler(async (req, res) => {
  const { group, date, student } = req.query;
  const filter = {};
  if (group) filter.group = group;
  if (student) filter.student = student;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }
  const records = await Attendance.find(filter)
    .populate('student', 'fullName')
    .populate('group', 'name')
    .sort('-date');
  res.json(records);
});

// @route GET /api/attendance/history/:groupId  -> per-day rollup
exports.getGroupHistory = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const records = await Attendance.find({ group: groupId }).sort('-date');

  const byDate = {};
  records.forEach((r) => {
    const key = r.date.toISOString().slice(0, 10);
    if (!byDate[key]) byDate[key] = { date: key, present: 0, absent: 0, late: 0, total: 0 };
    byDate[key].total += 1;
    if (r.status === 'present') byDate[key].present += 1;
    if (r.status === 'absent') byDate[key].absent += 1;
    if (r.status === 'late') byDate[key].late += 1;
  });

  const history = Object.values(byDate)
    .map((d) => ({ ...d, rate: d.total ? Math.round((d.present / d.total) * 100) : 0 }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  res.json(history);
});

// @route POST /api/attendance  { studentId, groupId, date, status }
// upsert: marks / toggles a single student's attendance for a day
exports.markAttendance = asyncHandler(async (req, res) => {
  const { studentId, groupId, date, status } = req.body;
  if (!studentId || !groupId || !status) {
    return res.status(400).json({ message: 'studentId, groupId and status are required' });
  }
  const day = date ? new Date(date) : new Date();
  day.setHours(0, 0, 0, 0);

  const record = await Attendance.findOneAndUpdate(
    { student: studentId, group: groupId, date: day },
    { status, markedBy: req.user._id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).populate('student', 'fullName');

  res.json(record);
});

// @route PUT /api/attendance/:id
exports.updateAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, markedBy: req.user._id },
    { new: true, runValidators: true }
  );
  if (!record) return res.status(404).json({ message: 'Attendance record not found' });
  res.json(record);
});

// @route GET /api/attendance/today-summary
exports.getTodaySummary = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const totalStudents = await Student.countDocuments({ status: 'active' });
  const records = await Attendance.find({ date: { $gte: today, $lt: tomorrow } });

  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const late = records.filter((r) => r.status === 'late').length;
  const marked = present + absent + late;
  const notMarked = Math.max(totalStudents - marked, 0);

  res.json({ present, absent, late, notMarked, total: totalStudents });
});
