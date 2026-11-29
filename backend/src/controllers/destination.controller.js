const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.getAllDestinations = (req, res) => {
  res.json(db.destinations);
};

exports.createDestination = (req, res) => {
  const newDest = {
    id: `dest-${Date.now()}`,
    bookingsCount: 0,
    rating: 4.8,
    views: 1,
    avgDurationMinutes: 120,
    ...req.body
  };

  db.destinations.unshift(newDest);
  saveDatabase(db);
  getIO().emit('destinations:updated', db.destinations);

  res.status(201).json(newDest);
};

exports.updateDestination = (req, res) => {
  const { id } = req.params;
  const index = db.destinations.findIndex((d) => d.id === id);
  if (index === -1) return res.status(404).json({ message: 'Destinasi tidak ditemukan.' });

  db.destinations[index] = { ...db.destinations[index], ...req.body };
  saveDatabase(db);
  getIO().emit('destinations:updated', db.destinations);

  res.json(db.destinations[index]);
};

exports.deleteDestination = (req, res) => {
  const { id } = req.params;
  db.destinations = db.destinations.filter((d) => d.id !== id);
  db.pricingList = db.pricingList.filter((p) => p.destinationId !== id);
  db.promos = db.promos.filter((p) => p.destinationId !== id);

  saveDatabase(db);
  getIO().emit('destinations:updated', db.destinations);
  getIO().emit('pricing:updated', db.pricingList);
  getIO().emit('promos:updated', db.promos);

  res.json({ success: true });
};