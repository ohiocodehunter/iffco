const SoilReport = require('../models/SoilReport');
const SoilSample = require('../models/SoilSample');
const Recommendation = require('../models/Recommendation');

// Helper function: Recommendation Engine
const generateRecommendation = (report) => {
  const fertilizers = [];
  const crops = [];

  // Fertilizer logic
  if (report.nitrogen < 280) { // Example threshold for Low N (kg/ha)
    fertilizers.push({ name: 'Urea', reason: 'Nitrogen levels are low. Urea provides high nitrogen content.' });
  } else if (report.nitrogen > 560) {
    fertilizers.push({ name: 'Reduce Nitrogen Fertilizers', reason: 'Nitrogen levels are high.' });
  }

  if (report.phosphorus < 10) { // Example threshold for Low P
    fertilizers.push({ name: 'DAP (Diammonium Phosphate)', reason: 'Phosphorus is low.' });
  }

  if (report.potassium < 108) { // Example threshold for Low K
    fertilizers.push({ name: 'MOP (Muriate of Potash)', reason: 'Potassium is low.' });
  }

  if (report.pH > 8.0) {
    fertilizers.push({ name: 'Gypsum', reason: 'Soil is alkaline (pH > 8). Gypsum helps lower pH.' });
  } else if (report.pH < 6.0) {
    fertilizers.push({ name: 'Lime', reason: 'Soil is acidic (pH < 6). Lime helps increase pH.' });
  }

  // Basic Organic Carbon Check (assuming if N, P, K all low, OC might be low or just general advice)
  // Or we just add general compost advice if overall fertility seems low
  if (report.nitrogen < 280 && report.phosphorus < 10) {
    fertilizers.push({ name: 'Organic Compost / FYM', reason: 'Overall soil fertility is low. Add organic matter.' });
  }

  // Crop recommendation based on pH
  if (report.pH >= 6.5 && report.pH <= 7.5) {
    crops.push({ name: 'Wheat', reason: 'Grows well in neutral soil.' });
    crops.push({ name: 'Rice', reason: 'Suitable for neutral to slightly acidic soil.' });
    crops.push({ name: 'Maize', reason: 'Requires well-drained, neutral soil.' });
  } else if (report.pH < 6.5) {
    crops.push({ name: 'Tea', reason: 'Thrives in acidic soil.' });
    crops.push({ name: 'Potato', reason: 'Tolerates acidic soil well.' });
  } else if (report.pH > 7.5) {
    crops.push({ name: 'Cotton', reason: 'Tolerates alkaline conditions.' });
    crops.push({ name: 'Mustard', reason: 'Can grow in slightly alkaline soil.' });
  }

  return { fertilizers, crops };
};

// Helper to classify level
const getLevel = (val, low, high) => {
  if (val < low) return 'Low';
  if (val > high) return 'High';
  return 'Medium';
};

// @desc    Create a soil report & automatically generate recommendation
// @route   POST /api/reports
// @access  Private/Admin
exports.createReport = async (req, res) => {
  try {
    const { sampleId, nitrogen, phosphorus, potassium, pH, zinc, iron, copper } = req.body;

    // 1. Find the Soil Sample
    const sample = await SoilSample.findById(sampleId);
    if (!sample) {
      return res.status(404).json({ success: false, error: 'Soil sample not found' });
    }

    // 2. Classify levels (dummy thresholds for example)
    const nitrogenLevel = getLevel(nitrogen, 280, 560);
    const phosphorusLevel = getLevel(phosphorus, 10, 25);
    const potassiumLevel = getLevel(potassium, 108, 280);
    
    let pHLevel = 'Neutral';
    if (pH < 6.5) pHLevel = 'Acidic';
    if (pH > 7.5) pHLevel = 'Alkaline';

    // 3. Create Report
    const report = await SoilReport.create({
      sample: sample._id,
      farmer: sample.farmer,
      nitrogen, phosphorus, potassium, pH, zinc, iron, copper,
      nitrogenLevel, phosphorusLevel, potassiumLevel, pHLevel
    });

    // 4. Update Sample Status
    sample.status = 'Tested';
    await sample.save();

    // 5. Generate and Save Recommendation
    const { fertilizers, crops } = generateRecommendation(report);
    
    const recommendation = await Recommendation.create({
      report: report._id,
      farmer: sample.farmer,
      fertilizers,
      crops
    });

    res.status(201).json({
      success: true,
      data: {
        report,
        recommendation
      }
    });

  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get all reports (filtered by farmer if not admin)
// @route   GET /api/reports
// @access  Private
exports.getReports = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.farmer = req.user.id;
    }

    const reports = await SoilReport.find(query)
      .populate('farmer', 'fullName mobileNumber village district')
      .populate('sample', 'sampleId collectionDate soilType');

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
