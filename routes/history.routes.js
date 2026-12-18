const express = require('express');
const router = express.Router();
const controller = require('../controllers/history.controller');

router.get('/history', controller.show);
router.get('/api/history', controller.apiList);
router.delete('/api/history', controller.clear);
router.get('/api/history.csv', controller.csv);

module.exports = router;
