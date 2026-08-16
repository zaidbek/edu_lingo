const express = require('express');
const router = express.Router();
const { protectStudent } = require('../middleware/studentAuth');
const ctrl = require('../controllers/studentAuthController');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.get('/leaderboard', ctrl.leaderboard);
router.get('/me', protectStudent, ctrl.getMe);
router.post('/progress', protectStudent, ctrl.updateProgress);

module.exports = router;
