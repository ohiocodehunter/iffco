const express = require('express');
const { createSoilSample, getSoilSamples, updateSoilSample, deleteSoilSample } = require('../controllers/soilSamples');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(protect, createSoilSample)
  .get(protect, getSoilSamples);

router.route('/:id')
  .put(protect, authorize('admin'), updateSoilSample)
  .delete(protect, authorize('admin'), deleteSoilSample);

module.exports = router;
