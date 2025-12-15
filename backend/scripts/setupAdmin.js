const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const setupAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');

        const email = 'admin@gmail.com';
        let user = await User.findOne({ email });

        if (user) {
            console.log(`ℹ️ User "${email}" found. Promoting to admin...`);
            user.role = 'admin';
            await user.save();
            console.log(`✅ User "${email}" is now an ADMIN.`);
        } else {
            console.log(`ℹ️ User "${email}" not found. Creating new admin account...`);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            user = await User.create({
                name: 'System Administrator',
                email: email,
                password: hashedPassword,
                role: 'admin'
            });
            console.log(`✅ Created NEW admin account:`);
            console.log(`   Email: ${email}`);
            console.log(`   Password: admin123`);
        }

        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

setupAdmin();
