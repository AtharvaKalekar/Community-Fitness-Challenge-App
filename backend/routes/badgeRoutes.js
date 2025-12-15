const express = require('express');
const router = express.Router();
const {
    getAllBadges,
    getUserBadges
} = require('../controllers/badgeController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Badge routes
router.get('/all', getAllBadges);
router.get('/user', getUserBadges);

module.exports = router;
