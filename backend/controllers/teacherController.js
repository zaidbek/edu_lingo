const asyncHandler = require('../middleware/asyncHandler');
const Teacher = require('../models/Teacher');
const Group = require('../models/Group');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

exports.getTeachers = asyncHandler(async (req, res) => {
  const teachers = await Teacher.find().sort('-createdAt');
  const result = await Promise.all(
    teachers.map(async (t) => {
      const groups = await Group.find({ teacher: t._id });
      const groupIds = groups.map((g) => g._id);
      const students = await Student.find({ group: { $in: groupIds } });
      const studentIds = students.map((s) => s._id);
      const records = await Attendance.find({ student: { $in: studentIds } });
      const total = records.length;
      const present = records.filter((r) => r.status === 'present').length;
      const rate = total ? Math.round((present / total) * 100) : 0;
      return {
        ...t.toObject(),
        groupsCount: groups.length,
        studentsCount: students.length,
        attendanceRate: rate,
      };
    })
  );
  res.json(result);
});

exports.getTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  const groups = await Group.find({ teacher: teacher._id });
  res.json({ teacher, groups });
});

exports.createTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.create(req.body);
  res.status(201).json(teacher);
});

exports.updateTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  res.json(teacher);
});

exports.deleteTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findByIdAndDelete(req.params.id);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  res.json({ message: 'Teacher deleted' });
});
