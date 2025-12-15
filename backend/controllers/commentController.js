const Comment = require('../models/Comment');
const Challenge = require('../models/Challenge');

// @desc    Add comment to a challenge
// @route   POST /api/comments/:challengeId
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const { challengeId } = req.params;
        const { text } = req.body;

        // Validate input
        if (!text || text.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide comment text'
            });
        }

        // Verify challenge exists
        const challenge = await Challenge.findById(challengeId);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: 'Challenge not found'
            });
        }

        // Create comment
        const comment = await Comment.create({
            user: req.user.id,
            challenge: challengeId,
            text: text.trim()
        });

        // Populate user info
        await comment.populate('user', 'name email');

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            data: {
                comment: {
                    ...comment.toObject(),
                    reactionCounts: comment.getReactionCounts()
                }
            }
        });
    } catch (error) {
        console.error('Add comment error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error adding comment'
        });
    }
};

// @desc    Get comments for a challenge
// @route   GET /api/comments/:challengeId
// @access  Private
exports.getComments = async (req, res) => {
    try {
        const { challengeId } = req.params;

        // Verify challenge exists
        const challenge = await Challenge.findById(challengeId);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: 'Challenge not found'
            });
        }

        // Fetch comments
        const comments = await Comment.find({ challenge: challengeId })
            .populate('user', 'name email')
            .sort({ createdAt: -1 }); // Newest first

        // Add reaction counts and user reaction status
        const commentsWithData = comments.map(comment => {
            const userIdStr = req.user.id.toString();

            return {
                ...comment.toObject(),
                reactionCounts: comment.getReactionCounts(),
                userReactions: {
                    cheer: comment.reactions.cheer.some(id => id.toString() === userIdStr),
                    fire: comment.reactions.fire.some(id => id.toString() === userIdStr),
                    heart: comment.reactions.heart.some(id => id.toString() === userIdStr),
                    thumbsUp: comment.reactions.thumbsUp.some(id => id.toString() === userIdStr)
                }
            };
        });

        res.status(200).json({
            success: true,
            data: {
                comments: commentsWithData,
                count: comments.length
            }
        });
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching comments'
        });
    }
};

// @desc    Toggle reaction on a comment
// @route   POST /api/comments/:commentId/react
// @access  Private
exports.toggleReaction = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { reactionType } = req.body;

        // Validate reaction type
        const validReactions = ['cheer', 'fire', 'heart', 'thumbsUp'];
        if (!validReactions.includes(reactionType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reaction type'
            });
        }

        // Find comment
        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        // Check if user already reacted
        const userIdStr = req.user.id.toString();
        const hasReacted = comment.reactions[reactionType].some(
            id => id.toString() === userIdStr
        );

        if (hasReacted) {
            // Remove reaction
            comment.removeReaction(req.user.id, reactionType);
        } else {
            // Add reaction
            comment.addReaction(req.user.id, reactionType);
        }

        await comment.save();

        res.status(200).json({
            success: true,
            message: hasReacted ? 'Reaction removed' : 'Reaction added',
            data: {
                reactionCounts: comment.getReactionCounts(),
                userReacted: !hasReacted
            }
        });
    } catch (error) {
        console.error('Toggle reaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error toggling reaction'
        });
    }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:commentId
// @access  Private
exports.deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;

        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        // Check if user owns the comment
        if (comment.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this comment'
            });
        }

        await comment.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Comment deleted successfully'
        });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting comment'
        });
    }
};
