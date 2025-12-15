const mongoose = require('mongoose');

const userChallengeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    challenge: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Challenge',
        required: true
    },
    joinedAt: {
        type: Date,
        default: Date.now
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'abandoned'],
        default: 'active'
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    }
});

// Compound unique index to prevent duplicate joins
userChallengeSchema.index({ user: 1, challenge: 1 }, { unique: true });

// Index for efficient user queries
userChallengeSchema.index({ user: 1, status: 1, joinedAt: -1 });

// Pre-save hook to calculate end date
userChallengeSchema.pre('save', async function (next) {
    if (this.isNew && !this.endDate) {
        // Populate challenge to get duration
        await this.populate('challenge');

        const endDate = new Date(this.startDate);
        endDate.setDate(endDate.getDate() + this.challenge.duration);
        this.endDate = endDate;
    }
    next();
});

// Method to check if challenge is expired
userChallengeSchema.methods.isExpired = function () {
    return new Date() > this.endDate;
};

// Method to calculate days remaining
userChallengeSchema.methods.daysRemaining = function () {
    const now = new Date();
    const diff = this.endDate - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
};

// Method to update status based on date
userChallengeSchema.methods.updateStatus = async function () {
    if (this.isExpired() && this.status === 'active') {
        // Check if progress is 100% to mark as completed
        this.status = this.progress >= 100 ? 'completed' : 'abandoned';
        return this.save();
    }
    return this;
};

module.exports = mongoose.model('UserChallenge', userChallengeSchema);
