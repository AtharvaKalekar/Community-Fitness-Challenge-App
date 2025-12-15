const User = require('../models/User');
const Challenge = require('../models/Challenge');
const ProgressLog = require('../models/ProgressLog');
const Comment = require('../models/Comment');

// @desc    Get system stats for admin dashboard
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getSystemStats = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const challengeCount = await Challenge.countDocuments();
        const activeChallenges = await Challenge.countDocuments({
            startDate: { $lte: new Date() },
            endDate: { $gte: new Date() }
        });
        const logCount = await ProgressLog.countDocuments();
        const commentCount = await Comment.countDocuments();

        // Get recent activity (last 5 logs)
        const recentLogs = await ProgressLog.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('user', 'name email')
            .populate('challenge', 'title');

        res.status(200).json({
            success: true,
            data: {
                counts: {
                    users: userCount,
                    challenges: {
                        total: challengeCount,
                        active: activeChallenges
                    },
                    logs: logCount,
                    comments: commentCount
                },
                recentActivity: recentLogs
            }
        });
    } catch (error) {
        console.error('Get system stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching admin stats'
        });
    }
};

// @desc    Delete any comment (Moderation)
// @route   DELETE /api/admin/comments/:id
// @access  Private/Admin
exports.deleteCommentAdmin = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        await comment.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Comment removed by admin'
        });
    } catch (error) {
        console.error('Admin delete comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting comment'
        });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching users'
        });
    }
};
