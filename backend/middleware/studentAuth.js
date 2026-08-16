const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

// Protects routes meant for the EEDU Lingo app (student-facing), as opposed to
// `protect` in auth.js which guards staff/CRM routes backed by the User model.
const protectStudent = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.scope !== 'student') {
      return res.status(401).json({ message: 'Not authorized for this resource' });
    }
    const student = await Student.findById(decoded.id);
    if (!student) {
      return res.status(401).json({ message: 'Not authorized, student not found' });
    }
    req.student = student;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

module.exports = { protectStudent };
