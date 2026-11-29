const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.login = (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ success: false, message: 'Email atau password tidak sesuai.' });
  }
  if (user.status !== 'Aktif') {
    return res.status(403).json({ success: false, message: 'Akun Anda sedang dinonaktifkan oleh Admin.' });
  }

  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
};

exports.register = (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi.' });
  }

  const exists = db.users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(409).json({ success: false, message: 'Email sudah terdaftar. Silakan masuk.' });
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name,
    email,
    phone: phone || '',
    password,
    language: 'ID',
    role: 'buyer',
    status: 'Aktif'
  };

  db.users.push(newUser);
  saveDatabase(db);

  const { password: _, ...safeUser } = newUser;
  getIO().emit('users:updated', db.users.map(({ password, ...u }) => u));

  res.status(201).json({ success: true, user: safeUser });
};

exports.updateProfile = (req, res) => {
  const { id } = req.params;
  const { name, email, phone, language } = req.body;

  const index = db.users.findIndex((u) => u.id === id);
  if (index === -1) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });

  db.users[index] = {
    ...db.users[index],
    name: name ?? db.users[index].name,
    email: email ?? db.users[index].email,
    phone: phone ?? db.users[index].phone,
    language: language ?? db.users[index].language
  };

  saveDatabase(db);
  const { password: _, ...safeUser } = db.users[index];
  getIO().emit('users:updated', db.users.map(({ password, ...u }) => u));

  res.json({ success: true, user: safeUser });
};

exports.changePassword = (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;

  const user = db.users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });

  if (user.password !== currentPassword) {
    return res.status(400).json({ success: false, message: 'Password saat ini salah.' });
  }

  user.password = newPassword;
  saveDatabase(db);
  res.json({ success: true, message: 'Password berhasil diperbarui.' });
};

exports.deleteAccount = (req, res) => {
  const { id } = req.params;
  db.users = db.users.filter((u) => u.id !== id);
  saveDatabase(db);
  getIO().emit('users:updated', db.users.map(({ password, ...u }) => u));
  res.json({ success: true, message: 'Akun berhasil dihapus.' });
};