const SoilReport = require('../models/SoilReport');
const SoilSample = require('../models/SoilSample');
const Recommendation = require('../models/Recommendation');

// Helper function: Recommendation Engine
const generateRecommendation = (report, soilType = '') => {
  const fertilizers = [];
  const crops = [];
  const type = soilType.toLowerCase();

  // 1. Fertilizer & Micronutrient Logic
  if (report.nitrogen < 280) {
    fertilizers.push({ name: 'Urea', reason: 'Nitrogen levels are low. Urea provides high nitrogen content.' });
  } else if (report.nitrogen > 560) {
    fertilizers.push({ name: 'Reduce Nitrogen Fertilizers', reason: 'Nitrogen levels are high.' });
  }

  if (report.phosphorus < 10) {
    fertilizers.push({ name: 'DAP (Diammonium Phosphate)', reason: 'Phosphorus is low.' });
  }

  if (report.potassium < 108) {
    fertilizers.push({ name: 'MOP (Muriate of Potash)', reason: 'Potassium is low.' });
  }

  // Micronutrients
  if (report.zinc < 0.6) {
    fertilizers.push({ name: 'Zinc Sulphate', reason: 'Zinc is deficient. Required for healthy crop growth.' });
  }
  if (report.iron < 4.5) {
    fertilizers.push({ name: 'Ferrous Sulphate', reason: 'Iron is deficient. Helps prevent chlorosis (yellowing).' });
  }
  if (report.copper < 0.2) {
    fertilizers.push({ name: 'Copper Sulphate', reason: 'Copper is deficient.' });
  }

  if (report.pH > 8.0) {
    fertilizers.push({ name: 'Gypsum', reason: 'Soil is alkaline (pH > 8). Gypsum helps lower pH.' });
  } else if (report.pH < 6.0) {
    fertilizers.push({ name: 'Lime', reason: 'Soil is acidic (pH < 6). Lime helps increase pH.' });
  }

  if (report.nitrogen < 280 && report.phosphorus < 10) {
    fertilizers.push({ name: 'Organic Compost / FYM', reason: 'Overall soil fertility is low. Add organic matter.' });
  }

  // 2. Crop recommendation based on Soil Type and pH
  if (type.includes('alluvial')) {
    if (report.pH >= 6.5 && report.pH <= 7.5) {
      crops.push({ name: 'Wheat', reason: 'Excellent for neutral alluvial soil.' });
      crops.push({ name: 'Rice', reason: 'Grows extremely well in fertile alluvial soil with good water capacity.' });
      crops.push({ name: 'Sugarcane', reason: 'Thrives in well-drained alluvial soil.' });
    } else {
      crops.push({ name: 'Jute', reason: 'Can tolerate varying pH levels in alluvial soil.' });
    }
  } else if (type.includes('black')) {
    crops.push({ name: 'Cotton', reason: 'Black soil is highly suitable for cotton due to moisture retention.' });
    if (report.pH >= 6.5) {
      crops.push({ name: 'Sunflower', reason: 'Grows well in neutral to alkaline black soil.' });
      crops.push({ name: 'Millets', reason: 'Drought-resistant and suitable for black soil.' });
    }
  } else if (type.includes('red')) {
    crops.push({ name: 'Groundnut', reason: 'Thrives in well-drained red soil.' });
    crops.push({ name: 'Potato', reason: 'Grows well in loose red soil.' });
    if (report.pH >= 6.0) {
      crops.push({ name: 'Maize', reason: 'Suitable for red soil with adequate fertilization.' });
    }
  } else if (type.includes('laterite')) {
    crops.push({ name: 'Tea', reason: 'Thrives in acidic laterite soil.' });
    crops.push({ name: 'Coffee', reason: 'Suitable for well-drained laterite slopes.' });
    crops.push({ name: 'Cashew', reason: 'Hardy crop that grows well in laterite soil.' });
  } else if (type.includes('sandy') || type.includes('desert')) {
    crops.push({ name: 'Bajra (Pearl Millet)', reason: 'Highly drought-resistant, perfect for sandy soil.' });
    crops.push({ name: 'Pulses', reason: 'Requires less water, suitable for sandy soil.' });
  } else {
    // Fallback if soil type is unknown or general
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
  }

  // Ensure at least some crops are recommended
  if (crops.length === 0) {
    crops.push({ name: 'Millets', reason: 'Hardy crop adaptable to various challenging conditions.' });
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
    const { fertilizers, crops } = generateRecommendation(report, sample.soilType);
    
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
