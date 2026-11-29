const router = require('express').Router();
const destinationController = require('../controllers/destination.controller');

router.get('/', destinationController.getAllDestinations);
router.post('/', destinationController.createDestination);
router.put('/:id', destinationController.updateDestination);
router.delete('/:id', destinationController.deleteDestination);

module.exports = router;