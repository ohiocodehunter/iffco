const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a farmer
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { mobileNumber, password, fullName, fatherName, aadhaarNumber, village, district, state, landArea, cropName } = req.body;

    // Check if farmer already exists
    const userExists = await User.findOne({ mobileNumber });

    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      role: 'farmer',
      mobileNumber,
      password,
      fullName,
      fatherName,
      aadhaarNumber,
      village,
      district,
      state,
      landArea,
      cropName
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Login user (farmer or admin)
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { mobileNumber, password } = req.body;

    // Validate email & password
    if (!mobileNumber || !password) {
      return res.status(400).json({ success: false, error: 'Please provide mobile number and password' });
    }

    // Check for user
    const user = await User.findOne({ mobileNumber }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Log user out / clear cookie (if we used cookies, but for localStorage frontend we just send success)
// @route   POST /api/auth/logout
// @access  Public
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {}
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Helper to send token response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = generateToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      mobileNumber: user.mobileNumber,
      role: user.role,
      fullName: user.fullName
    }
  });
};
