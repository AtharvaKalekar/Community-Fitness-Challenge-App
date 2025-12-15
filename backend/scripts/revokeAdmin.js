const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const revokeAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');

        // Find the specific user
        const user = await User.findOne({ email: 'ameya@gmail.com' });

        if (!user) {
            console.log('❌ User ameya@gmail.com not found.');
            process.exit(1);
        }

        user.role = 'user';
        await user.save();

        console.log(`✅ Successfully revoked admin rights from "${user.name}". Role is now 'user'.`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

revokeAdmin();
