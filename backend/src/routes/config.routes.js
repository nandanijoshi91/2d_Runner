const express = require('express');
const router = express.Router();
const configController = require('../controllers/config.controller');

router.get('/', configController.getConfigs);
router.get('/:id', configController.getConfig);
router.put('/:id', configController.updateConfig);

module.exports = router;
