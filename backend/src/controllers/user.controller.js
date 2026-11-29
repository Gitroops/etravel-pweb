const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.getAllUsers = (req, res) => {
  const safeUsers = db.users.map(({ password, ...u }) => u);
  res.json(safeUsers);
};

exports.toggleUserStatus = (req, res) => {
  const { id } = req.params;
  const user = db.users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

  user.status = user.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
  saveDatabase(db);

  const safeUsers = db.users.map(({ password, ...u }) => u);
  getIO().emit('users:updated', safeUsers);

  res.json(safeUsers);
};