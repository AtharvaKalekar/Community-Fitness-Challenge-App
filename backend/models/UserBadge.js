const mongoose = require('mongoose');

const userBadgeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    badge: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Badge',
        required: true
    },
    earnedAt: {
        type: Date,
        default: Date.now
    },
    challenge: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Challenge'
    }
});

// Compound unique index to prevent duplicate badges
userBadgeSchema.index({ user: 1, badge: 1 }, { unique: true });

// Index for efficient queries
userBadgeSchema.index({ user: 1, earnedAt: -1 });

module.exports = mongoose.model('UserBadge', userBadgeSchema);
