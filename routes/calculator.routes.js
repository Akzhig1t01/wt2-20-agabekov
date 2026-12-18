const express = require('express');
const router = express.Router();
const controller = require('../controllers/calculator.controller');

router.get('/calculator', controller.show);
router.post('/calculator', controller.calculate);
router.post('/calculate', controller.calculate);

module.exports = router;
