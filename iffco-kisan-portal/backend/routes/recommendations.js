const express = require('express');
const { getRecommendations, getRecommendation } = require('../controllers/recommendations');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getRecommendations);

router.route('/:id')
  .get(protect, getRecommendation);

module.exports = router;
