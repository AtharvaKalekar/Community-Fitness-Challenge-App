const mongoose = require('mongoose');

const progressLogSchema = new mongoose.Schema({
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
    userChallenge: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'UserChallenge',
        required: true
    },
    date: {
        type: Date,
        required: [true, 'Please provide a date for this log'],
        // Store as start of day in UTC
        set: function (date) {
            const d = new Date(date);
            d.setUTCHours(0, 0, 0, 0);
            return d;
        }
    },
    metrics: {
        steps: {
            type: Number,
            min: [0, 'Steps cannot be negative']
        },
        distance: {
            type: Number,
            min: [0, 'Distance cannot be negative']
        },
        calories: {
            type: Number,
            min: [0, 'Calories cannot be negative']
        },
        unit: {
            type: String,
            enum: ['km', 'miles', 'meters'],
            lowercase: true
        }
    },
    workoutType: {
        type: String,
        trim: true,
        maxlength: [100, 'Workout type cannot exceed 100 characters']
    },
    notes: {
        type: String,
        trim: true,
        maxlength: [500, 'Notes cannot exceed 500 characters']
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

// Compound unique index to prevent duplicate logs for same day
progressLogSchema.index({ user: 1, challenge: 1, date: 1 }, { unique: true });

// Index for efficient queries
progressLogSchema.index({ userChallenge: 1, date: -1 });

// Update timestamp on save
progressLogSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Method to check if this log meets the challenge target
progressLogSchema.methods.meetsTarget = function (targetMetrics) {
    if (!targetMetrics) return false;

    const type = targetMetrics.type;
    const target = targetMetrics.target;

    switch (type) {
        case 'steps':
            return this.metrics.steps >= target;
        case 'distance':
            return this.metrics.distance >= target;
        case 'calories':
            return this.metrics.calories >= target;
        default:
            return false;
    }
};

// Method to get the value for a specific metric type
progressLogSchema.methods.getMetricValue = function (type) {
    switch (type) {
        case 'steps':
            return this.metrics.steps || 0;
        case 'distance':
            return this.metrics.distance || 0;
        case 'calories':
            return this.metrics.calories || 0;
        default:
            return 0;
    }
};

module.exports = mongoose.model('ProgressLog', progressLogSchema);
