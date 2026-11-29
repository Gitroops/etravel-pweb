const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/destinations', require('./destination.routes'));
router.use('/pricing', require('./pricing.routes'));
router.use('/promos', require('./promo.routes'));
router.use('/orders', require('./order.routes'));
router.use('/articles', require('./article.routes'));
router.use('/users', require('./user.routes'));

module.exports = router;