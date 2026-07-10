const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['farmer', 'admin'],
    default: 'farmer'
  },
  // Common Fields
  mobileNumber: {
    type: String,
    required: true,
    unique: true,
    match: [/^[0-9]{10}$/, 'Please add a valid 10-digit mobile number']
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  // Farmer Specific Fields
  fullName: { type: String },
  fatherName: { type: String },
  aadhaarNumber: { 
    type: String, 
    match: [/^[0-9]{12}$/, 'Please add a valid 12-digit Aadhaar number'] 
  },
  village: { type: String },
  district: { type: String },
  state: { type: String },
  landArea: { type: Number },
  cropName: { type: String },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
