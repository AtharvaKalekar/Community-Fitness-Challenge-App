const express = require('express');
const router = express.Router();
const {
    addComment,
    getComments,
    toggleReaction,
    deleteComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Comment routes
router.post('/:challengeId', addComment);
router.get('/:challengeId', getComments);

// Reaction and delete routes
router.post('/:commentId/react', toggleReaction);
router.delete('/:commentId', deleteComment);

module.exports = router;
