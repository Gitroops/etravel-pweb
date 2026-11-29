const router = require('express').Router();
const pricingController = require('../controllers/pricing.controller');

router.get('/', pricingController.getAllPricing);
router.post('/', pricingController.upsertPricing);
router.patch('/:destinationId/toggle-publish', pricingController.togglePublishPricing);

module.exports = router;