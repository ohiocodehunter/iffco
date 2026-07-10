const mongoose = require('mongoose');

const SoilSampleSchema = new mongoose.Schema({
  farmer: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  sampleId: {
    type: String,
    required: true,
    unique: true
  },
  soilType: {
    type: String,
    required: true
  },
  collectionDate: {
    type: Date,
    required: true
  },
  pH: { type: Number, required: true },
  nitrogen: { type: Number, required: true },
  phosphorus: { type: Number, required: true },
  potassium: { type: Number, required: true },
  organicCarbon: { type: Number, required: true },
  moisture: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Tested'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SoilSample', SoilSampleSchema);
