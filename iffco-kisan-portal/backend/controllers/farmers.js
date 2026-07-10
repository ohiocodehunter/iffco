const User = require('../models/User');

// @desc    Get all farmers
// @route   GET /api/farmers
// @access  Private/Admin
exports.getFarmers = async (req, res) => {
  try {
    const farmers = await User.find({ role: 'farmer' }).select('-password');
    res.status(200).json({
      success: true,
      count: farmers.length,
      data: farmers
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single farmer
// @route   GET /api/farmers/:id
// @access  Private
exports.getFarmer = async (req, res) => {
  try {
    const farmer = await User.findById(req.params.id).select('-password');

    if (!farmer || farmer.role !== 'farmer') {
      return res.status(404).json({ success: false, error: 'Farmer not found' });
    }

    res.status(200).json({
      success: true,
      data: farmer
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update farmer
// @route   PUT /api/farmers/:id
// @access  Private
exports.updateFarmer = async (req, res) => {
  try {
    // Only allow admin or the farmer themselves to update
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ success: false, error: 'Not authorized to update this farmer' });
    }

    let farmer = await User.findById(req.params.id);

    if (!farmer || farmer.role !== 'farmer') {
      return res.status(404).json({ success: false, error: 'Farmer not found' });
    }

    // Don't allow password or role updates through this route
    const { password, role, ...updateData } = req.body;

    farmer = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).select('-password');

    res.status(200).json({
      success: true,
      data: farmer
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete farmer
// @route   DELETE /api/farmers/:id
// @access  Private/Admin
exports.deleteFarmer = async (req, res) => {
  try {
    const farmer = await User.findById(req.params.id);

    if (!farmer || farmer.role !== 'farmer') {
      return res.status(404).json({ success: false, error: 'Farmer not found' });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
