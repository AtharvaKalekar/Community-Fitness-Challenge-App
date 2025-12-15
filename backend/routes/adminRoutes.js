const express = require('express');
const router = express.Router();
const {
    getSystemStats,
    deleteCommentAdmin,
    getAllUsers
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// All routes require authentication and admin role
router.use(protect);
router.use(admin);

// Admin dashboard routes
router.get('/stats', getSystemStats);
router.get('/users', getAllUsers);
router.delete('/comments/:id', deleteCommentAdmin);

module.exports = router;
