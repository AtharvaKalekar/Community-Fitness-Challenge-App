const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const updatePassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');

        const email = 'admin@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`❌ User "${email}" not found.`);
            process.exit(1);
        }

        // Set plain password - model's pre-save hook will hash it
        user.password = 'admindemo123';
        await user.save();

        console.log(`✅ Password updated successfully for "${email}".`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

updatePassword();
