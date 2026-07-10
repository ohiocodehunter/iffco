const express = require('express');
const { getFarmers, getFarmer, updateFarmer, deleteFarmer } = require('../controllers/farmers');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, authorize('admin'), getFarmers);

router.route('/:id')
  .get(protect, getFarmer)
  .put(protect, updateFarmer)
  .delete(protect, authorize('admin'), deleteFarmer);

module.exports = router;
