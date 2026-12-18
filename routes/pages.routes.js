const express = require('express');
const router = express.Router();
const calculatorController = require('../controllers/calculator.controller');

router.get('/', calculatorController.show);

router.get('/about', (req, res) => {
  res.render('about', { title: 'About' });
});

module.exports = router;
