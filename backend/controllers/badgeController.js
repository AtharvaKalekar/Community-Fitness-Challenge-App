const Badge = require('../models/Badge');
const UserBadge = require('../models/UserBadge');
const ProgressLog = require('../models/ProgressLog');
const UserChallenge = require('../models/UserChallenge');

// Helper function to evaluate and award badges
const evaluateAndAwardBadges = async (userId, challengeId = null) => {
    try {
        const newlyEarnedBadges = [];

        // Get all badges
        const allBadges = await Badge.find();

        // Get user's existing badges
        const userBadges = await UserBadge.find({ user: userId }).populate('badge');
        const earnedBadgeIds = userBadges.map(ub => ub.badge._id.toString());

        // Get user's progress logs
        const allLogs = await ProgressLog.find({ user: userId });

        // Get user's challenges
        const userChallenges = await UserChallenge.find({ user: userId });

        // Calculate stats
        let maxStreak = 0;
        let currentStreak = 0;
        let tempStreak = 0;
        let lastDate = null;

        // Sort logs by date
        const sortedLogs = allLogs.sort((a, b) => new Date(a.date) - new Date(b.date));

        sortedLogs.forEach((log, index) => {
            if (index === 0) {
                tempStreak = 1;
            } else {
                const dayDiff = Math.floor((log.date - lastDate) / (1000 * 60 * 60 * 24));
                if (dayDiff === 1) {
                    tempStreak++;
                } else {
                    tempStreak = 1;
                }
            }

            maxStreak = Math.max(maxStreak, tempStreak);

            // Check if this is part of current streak
            const today = new Date();
            today.setUTCHours(0, 0, 0, 0);
            const logDate = new Date(log.date);
            const daysSinceLog = Math.floor((today - logDate) / (1000 * 60 * 60 * 24));

            if (daysSinceLog === 0 || (daysSinceLog === 1 && index === sortedLogs.length - 1)) {
                currentStreak = tempStreak;
            }

            lastDate = log.date;
        });

        const totalDaysLogged = allLogs.length;
        const challengesJoined = userChallenges.length;
        const challengesCompleted = userChallenges.filter(uc => uc.status === 'completed').length;

        // Calculate total metrics
        let totalSteps = 0;
        let totalDistance = 0;
        let totalCalories = 0;

        allLogs.forEach(log => {
            totalSteps += log.metrics.steps || 0;
            totalDistance += log.metrics.distance || 0;
            totalCalories += log.metrics.calories || 0;
        });

        // Evaluate each badge
        for (const badge of allBadges) {
            // Skip if user already has this badge
            if (earnedBadgeIds.includes(badge._id.toString())) {
                continue;
            }

            let shouldAward = false;

            switch (badge.criteria.type) {
                case 'streak_days':
                    shouldAward = maxStreak >= badge.criteria.value;
                    break;
                case 'total_days':
                    shouldAward = totalDaysLogged >= badge.criteria.value;
                    break;
                case 'total_metric':
                    // Check based on badge name for metric type
                    if (badge.name.toLowerCase().includes('step')) {
                        shouldAward = totalSteps >= badge.criteria.value;
                    } else if (badge.name.toLowerCase().includes('distance')) {
                        shouldAward = totalDistance >= badge.criteria.value;
                    } else if (badge.name.toLowerCase().includes('calorie')) {
                        shouldAward = totalCalories >= badge.criteria.value;
                    }
                    break;
                case 'challenges_joined':
                    shouldAward = challengesJoined >= badge.criteria.value;
                    break;
                case 'challenges_completed':
                    shouldAward = challengesCompleted >= badge.criteria.value;
                    break;
            }

            if (shouldAward) {
                try {
                    const userBadge = await UserBadge.create({
                        user: userId,
                        badge: badge._id,
                        challenge: challengeId
                    });

                    await userBadge.populate('badge');
                    newlyEarnedBadges.push(userBadge.badge);
                } catch (error) {
                    // Ignore duplicate key errors
                    if (error.code !== 11000) {
                        console.error('Error awarding badge:', error);
                    }
                }
            }
        }

        return newlyEarnedBadges;
    } catch (error) {
        console.error('Badge evaluation error:', error);
        return [];
    }
};

// @desc    Get all badges
// @route   GET /api/badges/all
// @access  Private
exports.getAllBadges = async (req, res) => {
    try {
        const badges = await Badge.find().sort({ rarity: 1, createdAt: 1 });

        // Get user's earned badges
        const userBadges = await UserBadge.find({ user: req.user.id });
        const earnedBadgeIds = userBadges.map(ub => ub.badge.toString());

        // Add earned flag to each badge
        const badgesWithStatus = badges.map(badge => ({
            ...badge.toObject(),
            earned: earnedBadgeIds.includes(badge._id.toString())
        }));

        res.status(200).json({
            success: true,
            data: {
                badges: badgesWithStatus,
                totalBadges: badges.length,
                earnedCount: earnedBadgeIds.length
            }
        });
    } catch (error) {
        console.error('Get all badges error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching badges'
        });
    }
};

// @desc    Get user's earned badges
// @route   GET /api/badges/user
// @access  Private
exports.getUserBadges = async (req, res) => {
    try {
        const userBadges = await UserBadge.find({ user: req.user.id })
            .populate('badge')
            .populate('challenge', 'title')
            .sort({ earnedAt: -1 });

        res.status(200).json({
            success: true,
            data: {
                badges: userBadges,
                count: userBadges.length
            }
        });
    } catch (error) {
        console.error('Get user badges error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching user badges'
        });
    }
};

// Export the evaluation function for use in progress controller
exports.evaluateAndAwardBadges = evaluateAndAwardBadges;
