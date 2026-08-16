const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String },
    email: { type: String },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    birthDate: { type: Date },
    parentPhone: { type: String },
    notes: { type: String },
    status: { type: String, enum: ['active', 'inactive', 'graduated'], default: 'active' },
    joinedAt: { type: Date, default: Date.now },
    avatar: { type: String },

    // --- EEDU Lingo integration ---
    // Login credentials used by the student on the EEDU Lingo app. Optional because
    // students created directly in the CRM by staff don't need lingo access.
    username: { type: String, trim: true, unique: true, sparse: true },
    password: { type: String, minlength: 6, select: false },
    targetLang: { type: String, enum: ['en', 'ru', 'uz', 'ko'], default: 'en' },
    city: { type: String },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    learned: { type: Number, default: 0 },
    lastActive: { type: String }, // YYYY-MM-DD
  },
  { timestamps: true }
);

studentSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

studentSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Student', studentSchema);
