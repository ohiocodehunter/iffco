const Recommendation = require('../models/Recommendation');

// @desc    Get all recommendations (filtered by farmer if not admin)
// @route   GET /api/recommendations
// @access  Private
exports.getRecommendations = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.farmer = req.user.id;
    }

    const recommendations = await Recommendation.find(query)
      .populate('farmer', 'fullName')
      .populate({
        path: 'report',
        populate: { path: 'sample', select: 'sampleId collectionDate' }
      });

    res.status(200).json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single recommendation
// @route   GET /api/recommendations/:id
// @access  Private
exports.getRecommendation = async (req, res) => {
  try {
    const recommendation = await Recommendation.findById(req.params.id)
      .populate('farmer', 'fullName mobileNumber village district state landArea cropName')
      .populate({
        path: 'report',
        populate: { path: 'sample', select: 'sampleId collectionDate soilType' }
      });

    if (!recommendation) {
      return res.status(404).json({ success: false, error: 'Recommendation not found' });
    }

    // Verify ownership
    if (req.user.role !== 'admin' && recommendation.farmer._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.status(200).json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
