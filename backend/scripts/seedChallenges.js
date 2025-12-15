const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Challenge = require('../models/Challenge');
const User = require('../models/User');

// Load env vars from parent directory
dotenv.config({ path: __dirname + '/../.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    });

const seedChallenges = async () => {
    try {
        // Find an admin user or create one
        let admin = await User.findOne({ role: 'admin' });

        if (!admin) {
            console.log('No admin found. Creating admin user...');
            admin = await User.create({
                name: 'Admin User',
                email: 'admin@fittogether.com',
                password: 'admin123',
                role: 'admin'
            });
            console.log('✅ Admin user created');
        }

        // Sample challenges
        const challenges = [
            {
                title: '10K Steps Daily Challenge',
                description: 'Walk 10,000 steps every day for 30 days. Build a consistent walking habit and improve your cardiovascular health!',
                targetMetrics: {
                    type: 'steps',
                    target: 10000,
                    unit: 'steps/day'
                },
                duration: 30,
                createdBy: admin._id
            },
            {
                title: '5K Run Challenge',
                description: 'Run 5 kilometers daily for 2 weeks. Perfect for building endurance and stamina!',
                targetMetrics: {
                    type: 'distance',
                    target: 5,
                    unit: 'km/day'
                },
                duration: 14,
                createdBy: admin._id
            },
            {
                title: 'Calorie Burn Challenge',
                description: 'Burn 500 calories every day for a week through any physical activity. Great for weight management!',
                targetMetrics: {
                    type: 'calories',
                    target: 500,
                    unit: 'calories/day'
                },
                duration: 7,
                createdBy: admin._id
            },
            {
                title: 'Marathon Prep Challenge',
                description: 'Run 10 kilometers daily for 60 days. Prepare yourself for a marathon with this intensive challenge!',
                targetMetrics: {
                    type: 'distance',
                    target: 10,
                    unit: 'km/day'
                },
                duration: 60,
                createdBy: admin._id
            },
            {
                title: 'Step Master Challenge',
                description: 'Achieve 15,000 steps every day for 21 days. Take your fitness to the next level!',
                targetMetrics: {
                    type: 'steps',
                    target: 15000,
                    unit: 'steps/day'
                },
                duration: 21,
                createdBy: admin._id
            }
        ];

        // Clear existing challenges (optional)
        await Challenge.deleteMany({});
        console.log('🗑️  Cleared existing challenges');

        // Insert challenges
        const createdChallenges = await Challenge.insertMany(challenges);
        console.log(`✅ Created ${createdChallenges.length} challenges`);

        console.log('\n📋 Challenges:');
        createdChallenges.forEach(challenge => {
            console.log(`  - ${challenge.title} (${challenge.duration} days)`);
        });

        console.log('\n✨ Seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedChallenges();
