const express = require('express');
const { createReport, getReports } = require('../controllers/reports');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(protect, authorize('admin'), createReport)
  .get(protect, getReports);

module.exports = router;
