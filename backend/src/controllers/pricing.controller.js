const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.getAllPricing = (req, res) => {
  res.json(db.pricingList);
};

exports.upsertPricing = (req, res) => {
  const { destinationId, isPublished, samePriceAllDays, dailyPrices, quotaPerDay } = req.body;
  const existingIndex = db.pricingList.findIndex((p) => p.destinationId === destinationId);

  let savedItem;
  if (existingIndex !== -1) {
    savedItem = {
      ...db.pricingList[existingIndex],
      isPublished: Boolean(isPublished),
      samePriceAllDays: Boolean(samePriceAllDays),
      dailyPrices,
      quotaPerDay: Number(quotaPerDay)
    };
    db.pricingList[existingIndex] = savedItem;
  } else {
    savedItem = {
      id: `price-${Date.now()}`,
      destinationId,
      isPublished: Boolean(isPublished),
      samePriceAllDays: Boolean(samePriceAllDays),
      dailyPrices,
      quotaPerDay: Number(quotaPerDay)
    };
    db.pricingList.push(savedItem);
  }

  saveDatabase(db);
  getIO().emit('pricing:updated', db.pricingList);

  res.json(savedItem);
};

exports.togglePublishPricing = (req, res) => {
  const { destinationId } = req.params;
  const item = db.pricingList.find((p) => p.destinationId === destinationId);
  if (!item) return res.status(404).json({ message: 'Data harga tidak ditemukan.' });

  item.isPublished = !item.isPublished;
  saveDatabase(db);
  getIO().emit('pricing:updated', db.pricingList);

  res.json(item);
};