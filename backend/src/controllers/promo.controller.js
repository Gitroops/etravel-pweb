const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.getAllPromos = (req, res) => {
  res.json(db.promos);
};

exports.createPromo = (req, res) => {
  const newPromo = {
    id: `promo-${Date.now()}`,
    usedQuota: 0,
    isPublished: true,
    ...req.body,
    discountPercent: Number(req.body.discountPercent),
    quota: Number(req.body.quota)
  };

  db.promos.unshift(newPromo);
  saveDatabase(db);
  getIO().emit('promos:updated', db.promos);

  res.status(201).json(newPromo);
};

exports.togglePublishPromo = (req, res) => {
  const { id } = req.params;
  const promo = db.promos.find((p) => p.id === id);
  if (!promo) return res.status(404).json({ message: 'Promo tidak ditemukan.' });

  promo.isPublished = !promo.isPublished;
  saveDatabase(db);
  getIO().emit('promos:updated', db.promos);

  res.json(promo);
};