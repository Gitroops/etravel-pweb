import { useState } from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, XCircle, Star, MessageSquarePlus } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { formatRupiah } from '../../utils/formatters';

export default function OrdersPage() {
  const { orders, setOrders, submitOrderReview } = useTravel();
  const [tab, setTab] = useState('Aktif');

  // State form penilaian per orderId
  const [openReviewOrderId, setOpenReviewOrderId] = useState(null);
  const [destRatings, setDestRatings] = useState({});
  const [webRating, setWebRating] = useState(5);
  const [comment, setComment] = useState('');

  const filteredOrders = orders.filter((o) =>
    tab === 'Aktif' ? o.orderStatus === 'Aktif' : o.orderStatus !== 'Aktif'
  );

  const handleCancelOrder = (orderId) => {
    if (!window.confirm('Yakin ingin membatalkan pesanan ini? Dana akan diproses Refund.')) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: 'Dibatalkan',
              paymentStatus: 'Refund',
              items: o.items.map((item) => ({ ...item, reservationStatus: 'Dibatalkan' }))
            }
          : o
      )
    );
  };

  const handleOpenReviewForm = (order) => {
    setOpenReviewOrderId(order.id);
    const initialRatings = {};
    order.items.forEach((it) => {
      initialRatings[it.destinationId] = 5;
    });
    setDestRatings(initialRatings);
    setWebRating(5);
    setComment('');
  };

  const handleSaveReview = (e, orderId) => {
    e.preventDefault();
    submitOrderReview(orderId, {
      destinationRatings: destRatings,
      webServiceRating: webRating,
      comment,
      submittedAt: new Date().toLocaleDateString('id-ID')
    });
    setOpenReviewOrderId(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Daftar Pesanan</h1>
          <p className="text-sm text-stone-500 mt-1">
            Pantau status pembayaran, jadwal perjalanan, dan berikan penilaian setelah wisata selesai.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-stone-200/70 self-start">
          {['Aktif', 'Riwayat'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === t ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
              }`}
            >
              {t === 'Aktif' ? 'Pesanan Aktif' : 'Sudah Pernah Dipesan'}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center text-sm text-stone-500">
          Belum ada pesanan pada kategori {tab.toLowerCase()}.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isCancelled = order.orderStatus === 'Dibatalkan';
            const isCompleted = order.orderStatus === 'Selesai';
            const displayPaymentStatus = isCancelled ? 'Refund' : order.paymentStatus;

            return (
              <div key={order.id} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
                  <div>
                    <span className="text-xs font-mono text-stone-400">{order.id} · {order.createdAt}</span>
                    <p className="font-semibold text-stone-900 text-sm mt-0.5">
                      Total: {formatRupiah(order.grandTotal)} ({order.paymentMethod})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                        isCancelled
                          ? 'bg-red-50 text-red-700'
                          : isCompleted
                          ? 'bg-stone-900 text-white'
                          : 'bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      Pesanan: {order.orderStatus}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                        displayPaymentStatus === 'Refund'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-sky-50 text-sky-900'
                      }`}
                    >
                      Pembayaran: {displayPaymentStatus}
                    </span>
                  </div>
                </div>

                {/* Status Reservasi Per Destinasi */}
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-stone-500">Status Reservasi Destinasi:</p>
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#FAF9F6] border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-medium text-stone-400">
                          Hari ke-{item.dayNumber} · Urutan #{item.orderInDay}
                        </span>
                        <h4 className="font-semibold text-sm text-stone-900">{item.destinationName}</h4>
                        <div className="flex items-center gap-3 text-xs text-stone-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> {item.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {item.visitTime} WIB
                          </span>
                          <span>{item.ticketCount} Tiket</span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium self-start sm:self-center ${
                          item.reservationStatus === 'Terkonfirmasi'
                            ? 'bg-emerald-900 text-white'
                            : item.reservationStatus === 'Dibatalkan'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {item.reservationStatus}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bagian Jemput + Tombol / Form Penilaian Ketika Pesanan Selesai */}
                <div className="pt-2 border-t border-stone-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-stone-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span>
                        Jemput di <strong>{order.pickup?.hotelOrPlace}</strong> ({order.pickup?.landmark}) · Telp: {order.pickup?.phone}
                      </span>
                    </div>

                    {order.orderStatus === 'Aktif' && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Batalkan Pesanan
                      </button>
                    )}

                    {isCompleted && !order.review && openReviewOrderId !== order.id && (
                      <button
                        onClick={() => handleOpenReviewForm(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-medium hover:bg-amber-600 transition"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" /> Beri Penilaian Wisata & Layanan
                      </button>
                    )}
                  </div>

                  {/* Form Penilaian Tempat Wisata & Layanan Web Kelana Jogja */}
                  {isCompleted && openReviewOrderId === order.id && (
                    <form
                      onSubmit={(e) => handleSaveReview(e, order.id)}
                      className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 space-y-3.5 text-xs"
                    >
                      <h4 className="font-semibold text-stone-900">
                        Penilaian Pengalaman Wisata & Layanan Kelana Jogja
                      </h4>

                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.destinationId} className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-stone-700 font-medium">{item.destinationName}</span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  type="button"
                                  key={star}
                                  onClick={() =>
                                    setDestRatings({ ...destRatings, [item.destinationId]: star })
                                  }
                                  className="p-0.5"
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      star <= (destRatings[item.destinationId] || 5)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-stone-300'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/70">
                        <span className="text-stone-700 font-medium">Layanan Aplikasi & Transportasi Kelana Jogja</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              type="button"
                              key={star}
                              onClick={() => setWebRating(star)}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  star <= webRating ? 'fill-emerald-700 text-emerald-700' : 'text-stone-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        required
                        placeholder="Tuliskan ulasan kesan selama mengunjungi destinasi dan menggunakan layanan Kelana Jogja..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                      />

                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setOpenReviewOrderId(null)}
                          className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-stone-600"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-emerald-900 text-white font-medium"
                        >
                          Kirim Penilaian
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Tampilan Hasil Penilaian yang Sudah Dikirim */}
                  {order.review && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-emerald-950">Penilaian Anda Terkirim</span>
                        <span className="text-emerald-800 font-medium">
                          Rating Layanan Web: {order.review.webServiceRating}/5 ★
                        </span>
                      </div>
                      <p className="text-stone-700 italic">"{order.review.comment}"</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}