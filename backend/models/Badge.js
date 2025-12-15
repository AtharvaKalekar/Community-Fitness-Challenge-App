const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a badge name'],
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please provide a badge description'],
        trim: true
    },
    icon: {
        type: String,
        required: [true, 'Please provide a badge icon (emoji)'],
        default: '🏅'
    },
    category: {
        type: String,
        enum: ['streak', 'consistency', 'milestone', 'special'],
        required: true
    },
    criteria: {
        type: {
            type: String,
            enum: ['streak_days', 'total_days', 'total_metric', 'challenges_joined', 'challenges_completed'],
            required: true
        },
        value: {
            type: Number,
            required: true
        }
    },
    rarity: {
        type: String,
        enum: ['common', 'rare', 'epic', 'legendary'],
        default: 'common'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Badge', badgeSchema);
