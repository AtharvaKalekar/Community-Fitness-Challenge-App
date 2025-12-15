const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a challenge title'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters long'],
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Please provide a challenge description'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters long'],
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    targetMetrics: {
        type: {
            type: String,
            required: true,
            enum: ['steps', 'distance', 'calories'],
            lowercase: true
        },
        target: {
            type: Number,
            required: true,
            min: [1, 'Target must be at least 1']
        },
        unit: {
            type: String,
            required: true,
            trim: true
        }
    },
    duration: {
        type: Number,
        required: [true, 'Please provide challenge duration'],
        min: [1, 'Duration must be at least 1 day'],
        max: [365, 'Duration cannot exceed 365 days']
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    participants: {
        type: Number,
        default: 0,
        min: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient queries
challengeSchema.index({ isActive: 1, createdAt: -1 });

// Virtual for formatting target metrics display
challengeSchema.virtual('targetDisplay').get(function () {
    return `${this.targetMetrics.target} ${this.targetMetrics.unit}`;
});

// Method to increment participant count
challengeSchema.methods.incrementParticipants = async function () {
    this.participants += 1;
    return this.save();
};

// Method to decrement participant count
challengeSchema.methods.decrementParticipants = async function () {
    if (this.participants > 0) {
        this.participants -= 1;
        return this.save();
    }
};

module.exports = mongoose.model('Challenge', challengeSchema);
