const SoilSample = require('../models/SoilSample');

// @desc    Create a soil sample
// @route   POST /api/soil-samples
// @access  Private/Admin
exports.createSoilSample = async (req, res) => {
  try {
    const sample = await SoilSample.create(req.body);
    res.status(201).json({
      success: true,
      data: sample
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all soil samples (filtered by farmer if not admin)
// @route   GET /api/soil-samples
// @access  Private
exports.getSoilSamples = async (req, res) => {
  try {
    let query = {};
    
    // If not admin, only show farmer's own samples
    if (req.user.role !== 'admin') {
      query.farmer = req.user.id;
    }

    const samples = await SoilSample.find(query).populate('farmer', 'fullName mobileNumber district');

    res.status(200).json({
      success: true,
      count: samples.length,
      data: samples
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update a soil sample
// @route   PUT /api/soil-samples/:id
// @access  Private/Admin
exports.updateSoilSample = async (req, res) => {
  try {
    let sample = await SoilSample.findById(req.params.id);

    if (!sample) {
      return res.status(404).json({ success: false, error: 'Sample not found' });
    }

    sample = await SoilSample.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: sample
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete a soil sample
// @route   DELETE /api/soil-samples/:id
// @access  Private/Admin
exports.deleteSoilSample = async (req, res) => {
  try {
    const sample = await SoilSample.findById(req.params.id);

    if (!sample) {
      return res.status(404).json({ success: false, error: 'Sample not found' });
    }

    await SoilSample.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
