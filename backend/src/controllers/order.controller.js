const { db, saveDatabase } = require('../data/store');
const { getIO } = require('../config/socket');

exports.getAllOrders = (req, res) => {
  res.json(db.orders);
};

exports.createOrder = (req, res) => {
  const orderPayload = req.body;
  const newOrder = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toLocaleString('id-ID'),
    orderStatus: 'Aktif',
    paymentStatus: 'Lunas',
    ...orderPayload
  };

  // 1. Potong kuota promo jika item menggunakan promo aktif
  const today = new Date().toISOString().split('T')[0];
  db.promos = db.promos.map((promo) => {
    const usedItem = (orderPayload.items || []).find((i) => i.destinationId === promo.destinationId);
    if (usedItem && promo.isPublished && promo.startDate <= today && promo.endDate >= today) {
      return { ...promo, usedQuota: Math.min(promo.quota, promo.usedQuota + usedItem.ticketCount) };
    }
    return promo;
  });

  // 2. Tambah skor popularitas destinasi
  db.destinations = db.destinations.map((dest) => {
    const ordered = (orderPayload.items || []).find((i) => i.destinationId === dest.id);
    return ordered ? { ...dest, bookingsCount: dest.bookingsCount + ordered.ticketCount } : dest;
  });

  db.orders.unshift(newOrder);
  saveDatabase(db);

  // 3. Broadcast real-time ke seluruh tab (Admin & Pembeli) tanpa perlu refresh
  const io = getIO();
  io.emit('order:created', newOrder);
  io.emit('promos:updated', db.promos);
  io.emit('destinations:updated', db.destinations);

  res.status(201).json(newOrder);
};

exports.updateOrderStatus = (req, res) => {
  const { id } = req.params;
  const { orderStatus, paymentStatus } = req.body;

  const order = db.orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  saveDatabase(db);
  getIO().emit('order:updated', order);

  res.json(order);
};

exports.confirmItemReservation = (req, res) => {
  const { id, itemIndex } = req.params;
  const order = db.orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });

  const idx = Number(itemIndex);
  if (!order.items[idx]) return res.status(404).json({ message: 'Item destinasi tidak ditemukan.' });

  order.items[idx].reservationStatus = 'Terkonfirmasi';
  saveDatabase(db);
  getIO().emit('order:updated', order);

  res.json(order);
};