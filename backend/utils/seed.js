require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Group = require('../models/Group');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

const FIRST_NAMES = ['Ali', 'Vali', 'Sardor', 'Jasur', 'Diyor', 'Aziza', 'Malika', 'Nodira', 'Bekzod', 'Shahzod', 'Kamola', 'Dilnoza'];
const LAST_NAMES = ['Karimov', 'Sobirov', 'Aliyev', 'Yusupov', 'Rashidov', 'Tashkentov', 'Nazarov', 'Ergashev'];

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  await Promise.all([
    User.deleteMany(),
    Teacher.deleteMany(),
    Group.deleteMany(),
    Student.deleteMany(),
    Attendance.deleteMany(),
    Payment.deleteMany(),
    Notification.deleteMany(),
  ]);

  // Users
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@crm.uz',
    password: 'admin123',
    role: 'admin',
    phone: '+998 90 123 45 67',
  });

  const managerUser = await User.create({
    name: 'Manager User',
    email: 'manager@crm.uz',
    password: 'manager123',
    role: 'manager',
    phone: '+998 90 111 22 33',
  });

  const teacherUser1 = await User.create({
    name: 'Azizbek Rahimov',
    email: 'azizbek@crm.uz',
    password: 'teacher123',
    role: 'teacher',
    phone: '+998 90 222 33 44',
  });

  const teacherUser2 = await User.create({
    name: 'Nilufar Xolova',
    email: 'nilufar@crm.uz',
    password: 'teacher123',
    role: 'teacher',
    phone: '+998 90 333 44 55',
  });

  // Teachers
  const teacher1 = await Teacher.create({
    user: teacherUser1._id,
    name: 'Azizbek Rahimov',
    subject: 'English',
    phone: teacherUser1.phone,
    email: teacherUser1.email,
  });

  const teacher2 = await Teacher.create({
    user: teacherUser2._id,
    name: 'Nilufar Xolova',
    subject: 'IELTS',
    phone: teacherUser2.phone,
    email: teacherUser2.email,
  });

  const teacher3 = await Teacher.create({
    name: 'Sherzod Yoqubov',
    subject: 'Math',
    phone: '+998 90 555 66 77',
    email: 'sherzod@crm.uz',
  });

  // Groups
  const group1 = await Group.create({
    name: 'English Beginner A1',
    course: 'English',
    teacher: teacher1._id,
    room: 'Room 204',
    days: ['Mon', 'Wed', 'Fri'],
    startTime: '18:00',
    endTime: '19:30',
    maxStudents: 15,
  });

  const group2 = await Group.create({
    name: 'English B1',
    course: 'English',
    teacher: teacher1._id,
    room: 'Room 205',
    days: ['Tue', 'Thu'],
    startTime: '17:00',
    endTime: '18:30',
    maxStudents: 15,
  });

  const group3 = await Group.create({
    name: 'IELTS Intensive',
    course: 'IELTS',
    teacher: teacher2._id,
    room: 'Room 101',
    days: ['Mon', 'Wed', 'Fri'],
    startTime: '19:00',
    endTime: '20:30',
    maxStudents: 12,
  });

  // 10 students for demo group (English A1) + a few for other groups
  const demoStudents = [];
  for (let i = 0; i < 10; i++) {
    const fullName = `${FIRST_NAMES[i]} ${randomFrom(LAST_NAMES)}`;
    const s = await Student.create({
      fullName,
      phone: `+998 9${i} ${100 + i}${10 + i} ${20 + i} ${30 + i}`,
      email: `${fullName.split(' ')[0].toLowerCase()}${i}@mail.com`,
      group: group1._id,
      birthDate: new Date(2005, i % 12, (i % 27) + 1),
      parentPhone: `+998 9${i} 900 00 0${i}`,
      status: 'active',
      joinedAt: new Date(2026, 7, 1),
    });
    demoStudents.push(s);
  }

  const extraStudents = [];
  for (let i = 0; i < 5; i++) {
    const fullName = `${randomFrom(FIRST_NAMES)} ${randomFrom(LAST_NAMES)}`;
    const s = await Student.create({
      fullName,
      phone: `+998 9${i} 200 0${i} 0${i}`,
      group: group2._id,
      status: 'active',
      joinedAt: new Date(2026, 6, 15),
    });
    extraStudents.push(s);
  }

  const ieltsStudents = [];
  for (let i = 0; i < 6; i++) {
    const fullName = `${randomFrom(FIRST_NAMES)} ${randomFrom(LAST_NAMES)}`;
    const s = await Student.create({
      fullName,
      phone: `+998 9${i} 300 0${i} 0${i}`,
      group: group3._id,
      status: 'active',
      joinedAt: new Date(2026, 6, 1),
    });
    ieltsStudents.push(s);
  }

  // Today's attendance for group1: exactly 5 present / 5 absent (matches spec)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < demoStudents.length; i++) {
    await Attendance.create({
      student: demoStudents[i]._id,
      group: group1._id,
      date: today,
      status: i < 5 ? 'present' : 'absent',
      markedBy: teacherUser1._id,
    });
  }

  // Historical attendance for group1 (last 4 sessions)
  const historyRates = [
    { daysAgo: 2, present: 8 },
    { daysAgo: 4, present: 9 },
    { daysAgo: 6, present: 7 },
  ];
  for (const h of historyRates) {
    const d = new Date(today);
    d.setDate(d.getDate() - h.daysAgo);
    for (let i = 0; i < demoStudents.length; i++) {
      await Attendance.create({
        student: demoStudents[i]._id,
        group: group1._id,
        date: d,
        status: i < h.present ? 'present' : 'absent',
        markedBy: teacherUser1._id,
      });
    }
  }

  // Some attendance for group2 and group3 (today, randomish)
  for (let i = 0; i < extraStudents.length; i++) {
    await Attendance.create({
      student: extraStudents[i]._id,
      group: group2._id,
      date: today,
      status: i < 4 ? 'present' : 'absent',
      markedBy: teacherUser1._id,
    });
  }
  for (let i = 0; i < ieltsStudents.length; i++) {
    await Attendance.create({
      student: ieltsStudents[i]._id,
      group: group3._id,
      date: today,
      status: i < 5 ? 'present' : 'late',
      markedBy: teacherUser2._id,
    });
  }

  // Payments
  const allStudents = [...demoStudents, ...extraStudents, ...ieltsStudents];
  for (let i = 0; i < allStudents.length; i++) {
    const statusCycle = ['paid', 'paid', 'pending', 'overdue'];
    const status = statusCycle[i % statusCycle.length];
    await Payment.create({
      student: allStudents[i]._id,
      amount: 500000,
      status,
      period: 'August 2026',
      paidAt: status === 'paid' ? new Date(2026, 7, 3) : undefined,
      nextPaymentDate: new Date(2026, 8, 1),
      method: 'cash',
    });
  }

  // Notifications
  await Notification.create([
    { message: '5 students absent today', type: 'warning', icon: '⚠️', forRole: 'all' },
    { message: '3 payments are overdue', type: 'error', icon: '💳', forRole: 'admin' },
    { message: 'English A1 has a new student', type: 'info', icon: '👥', forRole: 'all' },
  ]);

  console.log('✅ Seed complete!');
  console.log('----------------------------------------');
  console.log('Login credentials:');
  console.log('  Admin:   admin@crm.uz / admin123');
  console.log('  Manager: manager@crm.uz / manager123');
  console.log('  Teacher: azizbek@crm.uz / teacher123');
  console.log('----------------------------------------');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
