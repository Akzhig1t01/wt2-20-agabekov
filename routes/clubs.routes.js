const express = require('express');
const router = express.Router();
const controller = require('../controllers/clubs.controller');
const loadItem = require('../middlewares/load-item');
const validate = require('../middlewares/validate');
const clubSchema = require('../services/club-schema');

router.get('/', controller.list);
router.get('/new', controller.newForm);
router.post('/', validate(clubSchema), controller.create);
router.get('/:id/edit', loadItem, controller.editForm);
router.post('/:id', loadItem, validate(clubSchema), controller.update);
router.post('/:id/delete', loadItem, controller.remove);
router.get('/:id', loadItem, controller.show);

module.exports = router;
