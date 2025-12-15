const ProgressLog = require('../models/ProgressLog');
const UserChallenge = require('../models/UserChallenge');
const Challenge = require('../models/Challenge');

// Helper function to calculate progress for a user's challenge
const calculateProgress = async (userChallengeId) => {
    try {
        const userChallenge = await UserChallenge.findById(userChallengeId).populate('challenge');

        if (!userChallenge) {
            throw new Error('User challenge not found');
        }

        const challenge = userChallenge.challenge;

        // Get all logs for this user challenge
        const logs = await ProgressLog.find({ userChallenge: userChallengeId });

        // Count days where target was met
        let daysMet = 0;
        logs.forEach(log => {
            if (log.meetsTarget(challenge.targetMetrics)) {
                daysMet++;
            }
        });

        // Calculate progress percentage
        const totalDays = challenge.duration;
        const progress = Math.min(Math.round((daysMet / totalDays) * 100), 100);

        // Update user challenge progress
        userChallenge.progress = progress;
        await userChallenge.save();

        return {
            progress,
            daysMet,
            totalDays,
            daysLogged: logs.length
        };
    } catch (error) {
        console.error('Calculate progress error:', error);
        throw error;
    }
};

// @desc    Log or update daily progress
// @route   POST /api/progress/log
// @access  Private
exports.logProgress = async (req, res) => {
    try {
        const { challengeId, date, metrics, workoutType, notes } = req.body;

        // Validate input
        if (!challengeId || !date || !metrics) {
            return res.status(400).json({
                success: false,
                message: 'Please provide challengeId, date, and metrics'
            });
        }

        // Verify user has joined the challenge
        const userChallenge = await UserChallenge.findOne({
            user: req.user.id,
            challenge: challengeId
        });

        if (!userChallenge) {
            return res.status(404).json({
                success: false,
                message: 'You have not joined this challenge'
            });
        }

        // Verify challenge exists and is active
        const challenge = await Challenge.findById(challengeId);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: 'Challenge not found'
            });
        }

        if (!challenge.isActive) {
            return res.status(400).json({
                success: false,
                message: 'This challenge is no longer active'
            });
        }

        // Normalize date to start of day
        const logDate = new Date(date);
        logDate.setUTCHours(0, 0, 0, 0);

        // Check if log already exists for this date
        let progressLog = await ProgressLog.findOne({
            user: req.user.id,
            challenge: challengeId,
            date: logDate
        });

        if (progressLog) {
            // Update existing log
            progressLog.metrics = metrics;
            progressLog.workoutType = workoutType;
            progressLog.notes = notes;
            await progressLog.save();
        } else {
            // Create new log
            progressLog = await ProgressLog.create({
                user: req.user.id,
                challenge: challengeId,
                userChallenge: userChallenge._id,
                date: logDate,
                metrics,
                workoutType,
                notes
            });
        }

        // Calculate and update progress
        const progressStats = await calculateProgress(userChallenge._id);

        // Evaluate and award badges
        const { evaluateAndAwardBadges } = require('./badgeController');
        const newBadges = await evaluateAndAwardBadges(req.user.id, challengeId);

        res.status(200).json({
            success: true,
            message: progressLog.isNew ? 'Progress logged successfully' : 'Progress updated successfully',
            data: {
                log: progressLog,
                progress: progressStats,
                newBadges: newBadges || []
            }
        });
    } catch (error) {
        console.error('Log progress error:', error);

        // Handle duplicate key error (shouldn't happen with findOne/update logic, but just in case)
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Progress already logged for this date. Please update instead.'
            });
        }

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error logging progress'
        });
    }
};

// @desc    Get progress logs for a challenge
// @route   GET /api/progress/user/:challengeId
// @access  Private
exports.getProgressByChallenge = async (req, res) => {
    try {
        const challengeId = req.params.challengeId;

        // Verify user has joined the challenge
        const userChallenge = await UserChallenge.findOne({
            user: req.user.id,
            challenge: challengeId
        }).populate('challenge');

        if (!userChallenge) {
            return res.status(404).json({
                success: false,
                message: 'You have not joined this challenge'
            });
        }

        // Fetch all logs for this user challenge
        const logs = await ProgressLog.find({
            user: req.user.id,
            challenge: challengeId
        }).sort({ date: 1 }); // Oldest first for timeline view

        // Calculate statistics
        const challenge = userChallenge.challenge;
        let daysMet = 0;
        let currentStreak = 0;
        let bestStreak = 0;
        let tempStreak = 0;
        let lastDate = null;

        logs.forEach((log, index) => {
            // Check if target met
            if (log.meetsTarget(challenge.targetMetrics)) {
                daysMet++;

                // Calculate streak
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

                bestStreak = Math.max(bestStreak, tempStreak);

                // Check if this is part of current streak (up to today)
                const today = new Date();
                today.setUTCHours(0, 0, 0, 0);
                const logDate = new Date(log.date);
                const daysSinceLog = Math.floor((today - logDate) / (1000 * 60 * 60 * 24));

                if (daysSinceLog === 0 || (daysSinceLog === 1 && index === logs.length - 1)) {
                    currentStreak = tempStreak;
                }
            } else {
                tempStreak = 0;
            }

            lastDate = log.date;
        });

        const stats = {
            totalDaysLogged: logs.length,
            daysMet,
            successRate: logs.length > 0 ? Math.round((daysMet / logs.length) * 100) : 0,
            currentStreak,
            bestStreak,
            progress: userChallenge.progress
        };

        res.status(200).json({
            success: true,
            data: {
                logs,
                stats,
                challenge: {
                    id: challenge._id,
                    title: challenge.title,
                    targetMetrics: challenge.targetMetrics,
                    duration: challenge.duration
                }
            }
        });
    } catch (error) {
        console.error('Get progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching progress'
        });
    }
};

// @desc    Get leaderboard for a challenge
// @route   GET /api/leaderboard/:challengeId
// @access  Private
exports.getLeaderboard = async (req, res) => {
    try {
        const challengeId = req.params.challengeId;

        // Verify challenge exists
        const challenge = await Challenge.findById(challengeId);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: 'Challenge not found'
            });
        }

        const metricType = challenge.targetMetrics.type;

        // Get all users who joined this challenge
        const userChallenges = await UserChallenge.find({
            challenge: challengeId
        }).populate('user', 'name email');

        // Aggregate total metrics for each user
        const leaderboardData = await Promise.all(
            userChallenges.map(async (userChallenge) => {
                // Get all logs for this user's challenge
                const logs = await ProgressLog.find({
                    userChallenge: userChallenge._id
                });

                // Calculate total based on metric type
                let total = 0;
                logs.forEach(log => {
                    switch (metricType) {
                        case 'steps':
                            total += log.metrics.steps || 0;
                            break;
                        case 'distance':
                            total += log.metrics.distance || 0;
                            break;
                        case 'calories':
                            total += log.metrics.calories || 0;
                            break;
                    }
                });

                return {
                    userId: userChallenge.user._id,
                    username: userChallenge.user.name,
                    email: userChallenge.user.email,
                    total,
                    daysLogged: logs.length,
                    progress: userChallenge.progress,
                    joinedAt: userChallenge.joinedAt
                };
            })
        );

        // Sort by total (descending)
        leaderboardData.sort((a, b) => b.total - a.total);

        // Add rank to each entry
        const leaderboard = leaderboardData.map((entry, index) => ({
            rank: index + 1,
            ...entry,
            isCurrentUser: entry.userId.toString() === req.user.id
        }));

        res.status(200).json({
            success: true,
            data: {
                leaderboard,
                challenge: {
                    id: challenge._id,
                    title: challenge.title,
                    targetMetrics: challenge.targetMetrics,
                    participants: challenge.participants
                },
                totalParticipants: leaderboard.length
            }
        });
    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching leaderboard'
        });
    }
};
