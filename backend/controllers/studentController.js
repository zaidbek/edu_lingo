const asyncHandler = require('../middleware/asyncHandler');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

exports.getStudents = asyncHandler(async (req, res) => {
  const { search, group, status } = req.query;
  const filter = {};
  if (search) filter.fullName = { $regex: search, $options: 'i' };
  if (group) filter.group = group;
  if (status) filter.status = status;

  const students = await Student.find(filter).populate({
    path: 'group',
    select: 'name teacher',
    populate: { path: 'teacher', select: 'name' },
  }).sort('-createdAt');

  const withAttendance = await Promise.all(
    students.map(async (s) => {
      const records = await Attendance.find({ student: s._id });
      const total = records.length;
      const present = records.filter((r) => r.status === 'present').length;
      const rate = total ? Math.round((present / total) * 100) : 0;
      return { ...s.toObject(), attendanceRate: rate };
    })
  );

  res.json(withAttendance);
});

exports.getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate({
    path: 'group',
    populate: { path: 'teacher', select: 'name' },
  });
  if (!student) return res.status(404).json({ message: 'Student not found' });

  const records = await Attendance.find({ student: student._id }).sort('-date');
  const total = records.length;
  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const rate = total ? Math.round((present / total) * 100) : 0;

  res.json({ student, attendance: { total, present, absent, rate, history: records } });
});

exports.createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json(student);
});

exports.updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json(student);
});

exports.deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  await Attendance.deleteMany({ student: student._id });
  res.json({ message: 'Student deleted' });
});
