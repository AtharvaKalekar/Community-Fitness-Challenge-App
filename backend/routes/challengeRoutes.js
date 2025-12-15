const express = require('express');
const router = express.Router();
const {
    createChallenge,
    getAllChallenges,
    getChallengeById,
    joinChallenge,
    getUserChallenges,
    updateChallengeStatus
} = require('../controllers/challengeController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Public (authenticated) routes
router.get('/all', getAllChallenges);
router.get('/user', getUserChallenges);
router.get('/:id', getChallengeById);
router.post('/join/:id', joinChallenge);

// Admin only routes
router.post('/create', authorize('admin'), createChallenge);
router.put('/:id/status', authorize('admin'), updateChallengeStatus);

module.exports = router;
