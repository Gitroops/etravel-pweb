const router = require('express').Router();
const promoController = require('../controllers/promo.controller');

router.get('/', promoController.getAllPromos);
router.post('/', promoController.createPromo);
router.patch('/:id/toggle-publish', promoController.togglePublishPromo);

module.exports = router;