const mongoose = require('mongoose');
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Admin credentials (can be overridden in .env)
const ADMIN_MOBILE = process.env.ADMIN_MOBILE || '9999999999';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Super Admin';

// Connect to DB
connectDB();

const importAdmin = async () => {
  try {
    // Check if an admin already exists with this mobile number
    let admin = await User.findOne({ mobileNumber: ADMIN_MOBILE });

    if (admin) {
      console.log('Admin user already exists with this mobile number. Updating credentials...');
      // Update password
      admin.password = ADMIN_PASSWORD;
      admin.fullName = ADMIN_NAME;
      admin.role = 'admin';
      await admin.save();
      console.log('Admin user updated successfully.');
    } else {
      console.log('Creating new Admin user...');
      admin = await User.create({
        mobileNumber: ADMIN_MOBILE,
        password: ADMIN_PASSWORD,
        fullName: ADMIN_NAME,
        role: 'admin'
      });
      console.log('Admin user created successfully.');
    }
    
    console.log(`\n--- Admin Credentials ---`);
    console.log(`Mobile Number : ${ADMIN_MOBILE}`);
    console.log(`Password      : ${ADMIN_PASSWORD}`);
    console.log(`-------------------------\n`);
    
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    console.log('Data Destroyed...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importAdmin();
}
