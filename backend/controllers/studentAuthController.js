const jwt = require('jsonwebtoken');
const asyncHandler = require('../middleware/asyncHandler');
const Student = require('../models/Student');

const genToken = (id) =>
  jwt.sign({ id, scope: 'student' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });

const xpForLevel = (level) => level * 300;
const levelFromXp = (xp) => {
  let level = 1;
  let rest = xp;
  while (rest >= xpForLevel(level)) {
    rest -= xpForLevel(level);
    level += 1;
  }
  return level;
};

const todayKey = () => new Date().toISOString().slice(0, 10);

const publicShape = (s) => ({
  _id: s._id,
  username: s.username,
  name: s.fullName,
  city: s.city,
  age: s.age,
  target: s.targetLang,
  xp: s.xp,
  level: s.level,
  streak: s.streak,
  learned: s.learned,
  lastActive: s.lastActive,
  joined: s.joinedAt,
});

// @route POST /api/student-auth/register
// Self-registration from the EEDU Lingo app. Creates a lightweight Student
// record (status: active, no group yet) that staff can later assign to a
// group/teacher from the CRM.
exports.register = asyncHandler(async (req, res) => {
  const { username, password, name, city, age, target } = req.body;
  if (!username || !password || !name) {
    return res.status(400).json({ message: 'Login, parol va ism majburiy' });
  }
  const exists = await Student.findOne({ username: username.toLowerCase() });
  if (exists) return res.status(400).json({ message: 'Bu login band' });

  const student = await Student.create({
    username: username.toLowerCase(),
    password,
    fullName: name,
    city,
    targetLang: target || 'en',
    xp: 0,
    level: 1,
    streak: 1,
    learned: 0,
    lastActive: todayKey(),
  });

  res.status(201).json({ ...publicShape(student), token: genToken(student._id) });
});

// @route POST /api/student-auth/login
exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Login va parol kiriting' });
  }
  const student = await Student.findOne({ username: username.toLowerCase() }).select('+password');
  if (!student || !student.password || !(await student.matchPassword(password))) {
    return res.status(401).json({ message: 'Login yoki parol noto\'g\'ri' });
  }
  res.json({ ...publicShape(student), token: genToken(student._id) });
});

// @route GET /api/student-auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json(publicShape(req.student));
});

// @route POST /api/student-auth/progress
// Body: { xpDelta, learnedDelta }. Called by EEDU Lingo after each finished
// exercise/game so the CRM (teacher/admin dashboards) sees up-to-date progress.
exports.updateProgress = asyncHandler(async (req, res) => {
  const { xpDelta = 0, learnedDelta = 0 } = req.body;
  const student = req.student;

  const xp = Math.max(0, student.xp + Number(xpDelta || 0));
  const streak = student.lastActive === todayKey() ? student.streak : student.streak + 1;

  student.xp = xp;
  student.level = levelFromXp(xp);
  student.learned = student.learned + Number(learnedDelta || 0);
  student.streak = streak;
  student.lastActive = todayKey();
  await student.save();

  res.json(publicShape(student));
});

// @route GET /api/student-auth/leaderboard
// Public leaderboard for the EEDU Lingo app.
exports.leaderboard = asyncHandler(async (req, res) => {
  const students = await Student.find({ username: { $exists: true } })
    .sort('-xp')
    .limit(50)
    .select('username fullName city xp streak learned');

  res.json(
    students.map((s) => ({
      username: s.username,
      name: s.fullName,
      city: s.city,
      xp: s.xp,
      streak: s.streak,
      learned: s.learned,
    }))
  );
});
