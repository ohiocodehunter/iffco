const mongoose = require('mongoose');

const RecommendationSchema = new mongoose.Schema({
  report: {
    type: mongoose.Schema.ObjectId,
    ref: 'SoilReport',
    required: true
  },
  farmer: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  fertilizers: [{
    name: String,
    reason: String
  }],
  crops: [{
    name: String,
    reason: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Recommendation', RecommendationSchema);
