const express = require('express');
const router = express.Router();
const database = require('../controllers/database-api.controller');
const calculator = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const clubSchema = require('../services/club-schema');

const membershipSchema = {
  studentId: { type: 'string', required: true, min: 36, max: 36 },
  role: { type: 'enum', required: true, values: ['member', 'lead'] }
};

router.get('/clubs', database.list);
router.post('/clubs', validate(clubSchema), database.create);
router.get('/clubs/:id', database.detail);
router.put('/clubs/:id', validate(clubSchema), database.update);
router.delete('/clubs/:id', database.remove);
router.get('/clubs/:id/memberships', database.listMemberships);
router.post('/clubs/:id/memberships', validate(membershipSchema), database.addMembership);
router.delete('/clubs/:id/memberships/:membershipId', database.removeMembership);
router.get('/students', database.students);
router.get('/reports/club-memberships', database.report);
router.get('/external/nager-date', database.external);
router.get('/calculate', calculator.apiCalculate);

module.exports = router;
