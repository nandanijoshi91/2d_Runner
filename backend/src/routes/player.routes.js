const express = require('express');
const router = express.Router();
const playerController = require('../controllers/player.controller');

router.post('/', playerController.createPlayer);
router.get('/:id', playerController.getPlayer);

module.exports = router;
