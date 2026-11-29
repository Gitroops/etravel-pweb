import { MapPin, Phone, CreditCard, Users, Calendar, Clock } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { formatRupiah } from '../../utils/formatters';

export default function AdminOrders() {
  const { orders, setOrders } = useTravel();

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const isCancelled = newStatus === 'Dibatalkan';
        return {
          ...o,
          orderStatus: newStatus,
          paymentStatus: isCancelled ? 'Refund' : 'Lunas',
          items: isCancelled
            ? o.items.map((it) => ({ ...it, reservationStatus: 'Dibatalkan' }))
            : o.items
        };
      })
    );
  };

  const confirmDestinationReservation = (orderId, destIdx) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updatedItems = o.items.map((item, idx) =>
          idx === destIdx ? { ...item, reservationStatus: 'Terkonfirmasi' } : item
        );
        return { ...o, items: updatedItems };
      })
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Manajemen Pesanan & Reservasi Mitra</h1>
        <p className="text-xs text-stone-500">
          Rincian lengkap pemesan, data pengunjung tiap destinasi, titik penjemputan, dan konfirmasi tiket mitra.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-xs text-stone-500">
          Belum ada transaksi pesanan masuk dari pembeli.
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const isCancelled = order.orderStatus === 'Dibatalkan';
            const displayPayment = isCancelled ? 'Refund' : order.paymentStatus;

            return (
              <div key={order.id} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 text-xs">
                {/* Header Order */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-stone-500">{order.id}</span>
                      <span className="text-stone-400">· {order.createdAt}</span>
                    </div>
                    <h3 className="font-semibold text-base text-stone-900">
                      Pemesan: {order.customerName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-stone-600">
                      <span className="inline-flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-emerald-800" />
                        Metode: <strong>{order.paymentMethod}</strong> ({displayPayment})
                      </span>
                      <span>·</span>
                      <span>
                        Tiket: {formatRupiah(order.ticketsTotal)} + Transport: {formatRupiah(order.transportTotal)} ={' '}
                        <strong className="text-emerald-900">{formatRupiah(order.grandTotal)}</strong>
                      </span>
                    </div>
                  </div>

                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className={`px-3 py-1.5 rounded-xl border font-medium ${
                      isCancelled
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-stone-300 bg-white text-stone-800'
                    }`}
                  >
                    <option value="Aktif">Status Pesanan: Aktif</option>
                    <option value="Selesai">Status Pesanan: Selesai</option>
                    <option value="Dibatalkan">Status Pesanan: Dibatalkan (Refund)</option>
                  </select>
                </div>

                {/* Informasi Penjemputan */}
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/70 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-stone-400 block text-[11px]">Lokasi & Patokan Penjemputan</span>
                      <p className="font-semibold text-stone-900">{order.pickup?.hotelOrPlace}</p>
                      <p className="text-stone-600">Patokan: {order.pickup?.landmark}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-stone-400 block text-[11px]">Nomor Telepon / WhatsApp Pemesan</span>
                      <p className="font-semibold text-stone-900">{order.pickup?.phone}</p>
                    </div>
                  </div>
                </div>

                {/* Rincian Destinasi & Daftar Data Diri Pengunjung */}
                <div className="space-y-3">
                  <p className="font-semibold text-stone-700">Rincian Jadwal & Data Pengunjung Tiap Destinasi:</p>
                  {order.items.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-[#FAF9F6] border border-stone-200/80 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-emerald-900">
                            Hari ke-{item.dayNumber} · Urutan #{item.orderInDay}
                          </span>
                          <h4 className="font-semibold text-sm text-stone-900">{item.destinationName}</h4>
                          <div className="flex items-center gap-3 text-stone-500 mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" /> {item.date}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> {item.visitTime} WIB
                            </span>
                            <span>
                              {item.ticketCount} Tiket ({formatRupiah(item.subtotal)})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                              item.reservationStatus === 'Terkonfirmasi'
                                ? 'bg-emerald-900 text-white'
                                : item.reservationStatus === 'Dibatalkan'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {item.reservationStatus}
                          </span>

                          {item.reservationStatus === 'Menunggu Konfirmasi Mitra' && (
                            <button
                              onClick={() => confirmDestinationReservation(order.id, idx)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-900 text-white font-medium hover:bg-emerald-800"
                            >
                              Konfirmasi Tiket
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Daftar Nama & NIK Pengunjung */}
                      {item.visitors && item.visitors.length > 0 && (
                        <div className="pt-2 border-t border-stone-200/70">
                          <span className="text-[11px] text-stone-500 flex items-center gap-1 mb-1">
                            <Users className="w-3 h-3" /> Daftar Pengunjung Terdaftar:
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {item.visitors.map((v, vIdx) => (
                              <div key={vIdx} className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200/70 text-[11px]">
                                <span className="font-medium text-stone-800">
                                  {vIdx + 1}. {v.fullName || 'Tanpa Nama'}
                                </span>
                                {v.idNumber && <span className="text-stone-400"> · NIK: {v.idNumber}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}