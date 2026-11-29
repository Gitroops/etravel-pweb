const router = require('express').Router();
const authController = require('../controllers/auth.controller');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.put('/profile/:id', authController.updateProfile);
router.put('/password/:id', authController.changePassword);
router.delete('/:id', authController.deleteAccount);

module.exports = router;