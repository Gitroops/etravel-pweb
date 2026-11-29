const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.getAllArticles = (req, res) => {
  res.json(db.articles);
};

exports.createArticle = (req, res) => {
  const newArticle = {
    id: `art-${Date.now()}`,
    date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
    readTime: '3 mnt baca',
    image: req.body.image || 'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=800&q=80',
    ...req.body
  };

  db.articles.unshift(newArticle);
  saveDatabase(db);
  getIO().emit('articles:updated', db.articles);

  res.status(201).json(newArticle);
};

exports.deleteArticle = (req, res) => {
  const { id } = req.params;
  db.articles = db.articles.filter((a) => a.id !== id);
  saveDatabase(db);
  getIO().emit('articles:updated', db.articles);
  res.json({ success: true });
};