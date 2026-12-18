const express = require('express');
const router = express.Router();
const clubsController = require('../controllers/clubs.controller');
const calculatorController = require('../controllers/calculator.controller');
const loadItem = require('../middlewares/load-item');

router.get('/clubs', clubsController.list);
router.get('/clubs/:id', loadItem, clubsController.show);
router.get('/calculate', calculatorController.apiCalculate);

module.exports = router;
