const router = require('express').Router();
const orderController = require('../controllers/order.controller');

router.get('/', orderController.getAllOrders);
router.post('/', orderController.createOrder);
router.patch('/:id/status', orderController.updateOrderStatus);
router.patch('/:id/items/:itemIndex/confirm', orderController.confirmItemReservation);

module.exports = router;