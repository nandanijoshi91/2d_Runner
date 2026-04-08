const express = require('express');
const router = express.Router();
const gameSessionController = require('../controllers/game_session.controller');

router.post('/start', gameSessionController.startSession);
router.post('/score', gameSessionController.saveScore);
router.put('/:session_id/end', gameSessionController.endSession);

module.exports = router;
