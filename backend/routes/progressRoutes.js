const express = require('express');
const router = express.Router();
const {
    logProgress,
    getProgressByChallenge,
    getLeaderboard
} = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Progress routes
router.post('/log', logProgress);
router.get('/user/:challengeId', getProgressByChallenge);

// Leaderboard route
router.get('/leaderboard/:challengeId', getLeaderboard);

module.exports = router;
