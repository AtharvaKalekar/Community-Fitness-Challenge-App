const Challenge = require('../models/Challenge');
const UserChallenge = require('../models/UserChallenge');

// @desc    Create a new challenge
// @route   POST /api/challenge/create
// @access  Private/Admin
exports.createChallenge = async (req, res) => {
    try {
        const { title, description, targetMetrics, duration } = req.body;

        // Validate input
        if (!title || !description || !targetMetrics || !duration) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate targetMetrics structure
        if (!targetMetrics.type || !targetMetrics.target || !targetMetrics.unit) {
            return res.status(400).json({
                success: false,
                message: 'Invalid targetMetrics format. Must include type, target, and unit'
            });
        }

        // Create challenge
        const challenge = await Challenge.create({
            title,
            description,
            targetMetrics,
            duration,
            createdBy: req.user.id
        });

        // Populate creator info
        await challenge.populate('createdBy', 'name email');

        res.status(201).json({
            success: true,
            message: 'Challenge created successfully',
            data: { challenge }
        });
    } catch (error) {
        console.error('Create challenge error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error creating challenge'
        });
    }
};

// @desc    Get all challenges
// @route   GET /api/challenge/all
// @access  Private
exports.getAllChallenges = async (req, res) => {
    try {
        const challenges = await Challenge.find({ isActive: true })
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        // Get user's joined challenges to mark them
        const userChallenges = await UserChallenge.find({ user: req.user.id })
            .select('challenge');

        const joinedChallengeIds = userChallenges.map(uc => uc.challenge.toString());

        // Add isJoined flag to each challenge
        const challengesWithJoinStatus = challenges.map(challenge => ({
            ...challenge.toObject(),
            isJoined: joinedChallengeIds.includes(challenge._id.toString())
        }));

        res.status(200).json({
            success: true,
            count: challenges.length,
            data: { challenges: challengesWithJoinStatus }
        });
    } catch (error) {
        console.error('Get challenges error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching challenges'
        });
    }
};

// @desc    Get single challenge by ID
// @route   GET /api/challenge/:id
// @access  Private
exports.getChallengeById = async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: 'Challenge not found'
            });
        }

        // Check if user has joined
        const userChallenge = await UserChallenge.findOne({
            user: req.user.id,
            challenge: challenge._id
        });

        res.status(200).json({
            success: true,
            data: {
                challenge: {
                    ...challenge.toObject(),
                    isJoined: !!userChallenge,
                    userChallengeData: userChallenge || null
                }
            }
        });
    } catch (error) {
        console.error('Get challenge error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching challenge'
        });
    }
};

// @desc    Join a challenge
// @route   POST /api/challenge/join/:id
// @access  Private
exports.joinChallenge = async (req, res) => {
    try {
        const challengeId = req.params.id;

        // Check if challenge exists and is active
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

        // Check if user has already joined
        const existingJoin = await UserChallenge.findOne({
            user: req.user.id,
            challenge: challengeId
        });

        if (existingJoin) {
            return res.status(400).json({
                success: false,
                message: 'You have already joined this challenge'
            });
        }

        // Calculate end date
        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + challenge.duration);

        // Create UserChallenge record
        const userChallenge = await UserChallenge.create({
            user: req.user.id,
            challenge: challengeId,
            startDate,
            endDate
        });

        // Populate challenge details
        await userChallenge.populate('challenge');

        // Increment participant count
        await challenge.incrementParticipants();

        res.status(201).json({
            success: true,
            message: 'Successfully joined challenge!',
            data: {
                userChallenge,
                challenge: {
                    ...challenge.toObject(),
                    participants: challenge.participants
                }
            }
        });
    } catch (error) {
        console.error('Join challenge error:', error);

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'You have already joined this challenge'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error joining challenge'
        });
    }
};

// @desc    Get user's challenges
// @route   GET /api/challenge/user
// @access  Private
exports.getUserChallenges = async (req, res) => {
    try {
        const { status } = req.query;

        // Build query
        const query = { user: req.user.id };
        if (status) {
            query.status = status;
        }

        const userChallenges = await UserChallenge.find(query)
            .populate({
                path: 'challenge',
                populate: {
                    path: 'createdBy',
                    select: 'name'
                }
            })
            .sort({ joinedAt: -1 });

        // Update status for expired challenges
        for (let uc of userChallenges) {
            await uc.updateStatus();
        }

        res.status(200).json({
            success: true,
            count: userChallenges.length,
            data: { challenges: userChallenges }
        });
    } catch (error) {
        console.error('Get user challenges error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching user challenges'
        });
    }
};

// @desc    Update challenge status (Admin only)
// @route   PUT /api/challenge/:id/status
// @access  Private/Admin
exports.updateChallengeStatus = async (req, res) => {
    try {
        const { isActive } = req.body;

        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: 'Challenge not found'
            });
        }

        challenge.isActive = isActive;
        await challenge.save();

        res.status(200).json({
            success: true,
            data: { challenge },
            message: `Challenge ${isActive ? 'activated' : 'ended'} successfully`
        });
    } catch (error) {
        console.error('Update challenge status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating challenge status'
        });
    }
};
