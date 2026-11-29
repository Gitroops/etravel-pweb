const router = require('express').Router();
const articleController = require('../controllers/article.controller');

router.get('/', articleController.getAllArticles);
router.post('/', articleController.createArticle);
router.delete('/:id', articleController.deleteArticle);

module.exports = router;