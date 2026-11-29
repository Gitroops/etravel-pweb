const router = require('express').Router();
const userController = require('../controllers/user.controller');

router.get('/', userController.getAllUsers);
router.patch('/:id/toggle-status', userController.toggleUserStatus);

module.exports = router;