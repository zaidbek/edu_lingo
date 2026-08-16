const asyncHandler = require('../middleware/asyncHandler');
const Student = require('../models/Student');
const Group = require('../models/Group');
const Teacher = require('../models/Teacher');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');

exports.getStats = asyncHandler(async (req, res) => {
  const [studentsCount, groupsCount, teachersCount] = await Promise.all([
    Student.countDocuments({ status: 'active' }),
    Group.countDocuments({ isActive: true }),
    Teacher.countDocuments({ isActive: true }),
  ]);

  const allRecords = await Attendance.find();
  const total = allRecords.length;
  const present = allRecords.filter((r) => r.status === 'present').length;
  const overallRate = total ? Math.round((present / total) * 100) : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const todayRecords = await Attendance.find({ date: { $gte: today, $lt: tomorrow } });
  const todayPresent = todayRecords.filter((r) => r.status === 'present').length;
  const todayAbsent = todayRecords.filter((r) => r.status === 'absent').length;
  const todayLate = todayRecords.filter((r) => r.status === 'late').length;
  const todayNotMarked = Math.max(studentsCount - todayRecords.length, 0);

  const recentGroups = await Group.find({ isActive: true }).limit(5).sort('-createdAt');
  const recentGroupsWithStats = await Promise.all(
    recentGroups.map(async (g) => {
      const students = await Student.find({ group: g._id });
      const ids = students.map((s) => s._id);
      const records = await Attendance.find({ student: { $in: ids } });
      const p = records.filter((r) => r.status === 'present').length;
      const rate = records.length ? Math.round((p / records.length) * 100) : 0;
      return { _id: g._id, name: g.name, studentsCount: students.length, attendanceRate: rate };
    })
  );

  const overduePayments = await Payment.countDocuments({ status: 'overdue' });

  res.json({
    studentsCount,
    groupsCount,
    teachersCount,
    overallRate,
    today: { present: todayPresent, absent: todayAbsent, late: todayLate, notMarked: todayNotMarked },
    recentGroups: recentGroupsWithStats,
    overduePayments,
  });
});
