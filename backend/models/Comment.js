const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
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
    text: {
        type: String,
        required: [true, 'Please provide comment text'],
        trim: true,
        maxlength: [500, 'Comment cannot exceed 500 characters']
    },
    reactions: {
        cheer: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        },
        fire: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        },
        heart: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        },
        thumbsUp: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient queries
commentSchema.index({ challenge: 1, createdAt: -1 });
commentSchema.index({ user: 1 });

// Update timestamp on save
commentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Method to add reaction
commentSchema.methods.addReaction = function (userId, reactionType) {
    if (!this.reactions[reactionType]) {
        return false;
    }

    const userIdStr = userId.toString();
    const hasReacted = this.reactions[reactionType].some(
        id => id.toString() === userIdStr
    );

    if (!hasReacted) {
        this.reactions[reactionType].push(userId);
        return true;
    }

    return false;
};

// Method to remove reaction
commentSchema.methods.removeReaction = function (userId, reactionType) {
    if (!this.reactions[reactionType]) {
        return false;
    }

    const userIdStr = userId.toString();
    const index = this.reactions[reactionType].findIndex(
        id => id.toString() === userIdStr
    );

    if (index > -1) {
        this.reactions[reactionType].splice(index, 1);
        return true;
    }

    return false;
};

// Method to get reaction counts
commentSchema.methods.getReactionCounts = function () {
    return {
        cheer: this.reactions.cheer.length,
        fire: this.reactions.fire.length,
        heart: this.reactions.heart.length,
        thumbsUp: this.reactions.thumbsUp.length
    };
};

module.exports = mongoose.model('Comment', commentSchema);
