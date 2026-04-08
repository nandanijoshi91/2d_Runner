const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboard.controller');

router.get('/top', leaderboardController.getTopScores);
router.get('/recent', leaderboardController.getRecentScores);

module.exports = router;
