const mongoose = require('mongoose');

const SoilReportSchema = new mongoose.Schema({
  sample: {
    type: mongoose.Schema.ObjectId,
    ref: 'SoilSample',
    required: true
  },
  farmer: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  // Test Results
  nitrogen: { type: Number, required: true },
  phosphorus: { type: Number, required: true },
  potassium: { type: Number, required: true },
  pH: { type: Number, required: true },
  zinc: { type: Number, required: true },
  iron: { type: Number, required: true },
  copper: { type: Number, required: true },
  
  // Classifications (Low, Medium, High)
  nitrogenLevel: { type: String },
  phosphorusLevel: { type: String },
  potassiumLevel: { type: String },
  pHLevel: { type: String },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SoilReport', SoilReportSchema);
