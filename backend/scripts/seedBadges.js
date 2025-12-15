const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Badge = require('../models/Badge');

// Load env vars from parent directory
dotenv.config({ path: __dirname + '/../.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    });

const seedBadges = async () => {
    try {
        // Sample badges
        const badges = [
            // Streak Badges
            {
                name: 'First Steps',
                description: 'Log progress for 3 consecutive days',
                icon: '🔥',
                category: 'streak',
                criteria: { type: 'streak_days', value: 3 },
                rarity: 'common'
            },
            {
                name: 'Week Warrior',
                description: 'Maintain a 7-day streak',
                icon: '⚡',
                category: 'streak',
                criteria: { type: 'streak_days', value: 7 },
                rarity: 'rare'
            },
            {
                name: 'Unstoppable',
                description: 'Achieve a 30-day streak',
                icon: '🚀',
                category: 'streak',
                criteria: { type: 'streak_days', value: 30 },
                rarity: 'epic'
            },
            {
                name: 'Legend',
                description: 'Maintain a 100-day streak',
                icon: '👑',
                category: 'streak',
                criteria: { type: 'streak_days', value: 100 },
                rarity: 'legendary'
            },

            // Consistency Badges
            {
                name: 'Getting Started',
                description: 'Log progress for 5 total days',
                icon: '🌱',
                category: 'consistency',
                criteria: { type: 'total_days', value: 5 },
                rarity: 'common'
            },
            {
                name: 'Committed',
                description: 'Log progress for 30 total days',
                icon: '💪',
                category: 'consistency',
                criteria: { type: 'total_days', value: 30 },
                rarity: 'rare'
            },
            {
                name: 'Dedicated',
                description: 'Log progress for 100 total days',
                icon: '🏆',
                category: 'consistency',
                criteria: { type: 'total_days', value: 100 },
                rarity: 'epic'
            },

            // Milestone Badges - Steps
            {
                name: 'Step Starter',
                description: 'Walk 50,000 total steps',
                icon: '👣',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 50000 },
                rarity: 'common'
            },
            {
                name: 'Step Master',
                description: 'Walk 500,000 total steps',
                icon: '🥾',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 500000 },
                rarity: 'rare'
            },
            {
                name: 'Step Legend',
                description: 'Walk 1,000,000 total steps',
                icon: '🦶',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 1000000 },
                rarity: 'epic'
            },

            // Milestone Badges - Distance
            {
                name: 'Distance Rookie',
                description: 'Cover 50km total distance',
                icon: '🏃',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 50 },
                rarity: 'common'
            },
            {
                name: 'Distance Pro',
                description: 'Cover 500km total distance',
                icon: '🏃‍♀️',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 500 },
                rarity: 'rare'
            },

            // Milestone Badges - Calories
            {
                name: 'Calorie Burner',
                description: 'Burn 10,000 total calories',
                icon: '🔥',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 10000 },
                rarity: 'common'
            },
            {
                name: 'Calorie Crusher',
                description: 'Burn 100,000 total calories',
                icon: '💥',
                category: 'milestone',
                criteria: { type: 'total_metric', value: 100000 },
                rarity: 'rare'
            },

            // Challenge Badges
            {
                name: 'Challenger',
                description: 'Join your first challenge',
                icon: '🎯',
                category: 'special',
                criteria: { type: 'challenges_joined', value: 1 },
                rarity: 'common'
            },
            {
                name: 'Challenge Enthusiast',
                description: 'Join 5 challenges',
                icon: '🎪',
                category: 'special',
                criteria: { type: 'challenges_joined', value: 5 },
                rarity: 'rare'
            },
            {
                name: 'Champion',
                description: 'Complete your first challenge',
                icon: '🏅',
                category: 'special',
                criteria: { type: 'challenges_completed', value: 1 },
                rarity: 'rare'
            },
            {
                name: 'Grand Champion',
                description: 'Complete 5 challenges',
                icon: '🥇',
                category: 'special',
                criteria: { type: 'challenges_completed', value: 5 },
                rarity: 'epic'
            }
        ];

        // Clear existing badges (optional)
        await Badge.deleteMany({});
        console.log('🗑️  Cleared existing badges');

        // Insert badges
        const createdBadges = await Badge.insertMany(badges);
        console.log(`✅ Created ${createdBadges.length} badges`);

        console.log('\n🏅 Badges by Category:');
        console.log(`  Streak: ${badges.filter(b => b.category === 'streak').length}`);
        console.log(`  Consistency: ${badges.filter(b => b.category === 'consistency').length}`);
        console.log(`  Milestone: ${badges.filter(b => b.category === 'milestone').length}`);
        console.log(`  Special: ${badges.filter(b => b.category === 'special').length}`);

        console.log('\n✨ Seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedBadges();
