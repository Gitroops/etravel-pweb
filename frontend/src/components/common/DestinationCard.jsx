import { useState } from 'react';
import {
  Clock, MapPin, Plus, Check, Tag, Info, X, Star, Compass, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { formatRupiah, getEffectivePrice } from '../../utils/formatters';

export default function DestinationCard({ destination }) {
  const { pricingList, promos, cart, toggleCart } = useTravel();
  const [showDetail, setShowDetail] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  const priceInfo = getEffectivePrice(destination.id, pricingList, promos);
  const inCart = cart.includes(destination.id);

  if (!priceInfo) return null;

  const gallery =
    Array.isArray(destination.images) && destination.images.length > 0
      ? destination.images
      : [destination.image];

  const pricingDetail = pricingList.find((p) => p.destinationId === destination.id);

  const handlePrevPhoto = (e) => {
    e?.stopPropagation();
    setActivePhotoIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNextPhoto = (e) => {
    e?.stopPropagation();
    setActivePhotoIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  // Dukungan gestur swipe kiri/kanan pada layar sentuh
  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null || gallery.length <= 1) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 40) handleNextPhoto();
    if (diff < -40) handlePrevPhoto();
    setTouchStartX(null);
  };

  return (
    <>
      <article className="group bg-white rounded-2xl border border-stone-200/90 overflow-hidden flex flex-col justify-between transition hover:border-stone-300">
        <div
          onClick={() => {
            setActivePhotoIdx(0);
            setShowDetail(true);
          }}
          className="cursor-pointer"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
            <img
              src={gallery[0]}
              alt={destination.name}
              className="w-full h-full object-cover group-hover:scale-103 transition duration-500"
            />
            <div className="absolute top-3 left-3 flex gap-1.5">
              <span className="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur text-xs font-medium text-stone-800">
                {destination.category}
              </span>
              {priceInfo.hasPromo && (
                <span className="px-2.5 py-1 rounded-md bg-amber-600 text-white text-xs font-medium flex items-center gap-1">
                  <Tag className="w-3 h-3" /> -{priceInfo.promo.discountPercent}%
                </span>
              )}
            </div>
            {gallery.length > 1 && (
              <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-stone-900/75 text-white text-[10px]">
                {gallery.length} Foto
              </span>
            )}
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                {destination.location}
              </span>
              <span className="flex items-center gap-1 text-amber-600 font-medium">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {destination.rating || 4.8}
              </span>
            </div>
            <h3 className="font-semibold text-stone-900 text-base leading-snug mb-1.5 group-hover:text-emerald-900 transition">
              {destination.name}
            </h3>
            <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed mb-3">
              {destination.description}
            </p>
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {destination.openTime} – {destination.closeTime} WIB
              </span>
              <span className="text-emerald-800 font-medium">Lihat detail →</span>
            </div>
          </div>
        </div>

        <div className="px-4 py-3.5 border-t border-stone-100 flex items-center justify-between bg-stone-50/50">
          <div>
            <span className="text-[11px] text-stone-400 block">Tiket hari ini</span>
            {priceInfo.hasPromo ? (
              <div className="flex items-baseline gap-1.5">
                <span className="font-semibold text-emerald-900 text-sm">
                  {formatRupiah(priceInfo.finalPrice)}
                </span>
                <span className="text-xs text-stone-400 line-through">
                  {formatRupiah(priceInfo.basePrice)}
                </span>
              </div>
            ) : (
              <span className="font-semibold text-stone-900 text-sm">
                {formatRupiah(priceInfo.finalPrice)}
              </span>
            )}
          </div>

          <button
            onClick={() => toggleCart(destination.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition ${
              inCart
                ? 'bg-emerald-900 text-white'
                : 'bg-stone-900 text-white hover:bg-stone-800'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-3.5 h-3.5" /> Tersimpan
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" /> Pilih
              </>
            )}
          </button>
        </div>
      </article>

      {/* POPUP PREVIEW DETAIL DESTINASI DENGAN SWIPE & NAVIGASI PANAH KIRI/KANAN */}
      {showDetail && (
        <div
          onClick={() => setShowDetail(false)}
          className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden border border-stone-200 max-h-[90vh] flex flex-col"
          >
            {/* Header Slider Gambar Utama (Swipe & Klik Panah Kiri/Kanan) */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative h-64 sm:h-80 bg-stone-900 shrink-0 select-none"
            >
              <img
                src={gallery[activePhotoIdx] || gallery[0]}
                alt={destination.name}
                className="w-full h-full object-cover transition-all duration-300"
              />

              <button
                onClick={() => setShowDetail(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-stone-800 hover:bg-white transition z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-stone-900 hover:bg-white shadow-sm transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-stone-900 hover:bg-white shadow-sm transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Indikator Titik & Counter Foto */}
                  <div className="absolute bottom-3 right-4 flex items-center gap-1.5 bg-stone-900/75 px-2.5 py-1 rounded-full">
                    {gallery.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activePhotoIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}

              <div className="absolute bottom-3 left-4 flex gap-2">
                <span className="px-3 py-1 rounded-lg bg-stone-900/80 text-white text-xs font-medium">
                  {destination.category} · Zona {destination.zone}
                </span>
              </div>
            </div>

            {/* Konten Informasi Detail */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                  <span>{destination.location}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1 text-amber-600 font-medium">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {destination.rating || 4.8} ({destination.bookingsCount} kunjungan)
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-stone-900 mt-1">{destination.name}</h2>
              </div>

              <p className="text-sm text-stone-600 leading-relaxed">{destination.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-stone-200/80 space-y-1">
                  <span className="text-stone-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-800" /> Jam Operasional & Durasi
                  </span>
                  <p className="font-semibold text-stone-900">
                    {destination.openTime} – {destination.closeTime} WIB
                  </p>
                  <p className="text-stone-500">Estimasi durasi wisata: ±{destination.avgDurationMinutes || 120} menit</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-stone-200/80 space-y-1">
                  <span className="text-stone-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-emerald-800" /> Tarif Tiket Masuk
                  </span>
                  <p className="font-semibold text-stone-900">
                    Weekday: {formatRupiah(pricingDetail?.dailyPrices?.Senin)}
                  </p>
                  <p className="text-stone-500">
                    Weekend: {formatRupiah(pricingDetail?.dailyPrices?.Sabtu)} · Kuota {pricingDetail?.quotaPerDay}/hari
                  </p>
                </div>
              </div>

              {destination.notes && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-950">
                  <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block mb-0.5">Catatan & Ketentuan Pengunjung:</span>
                    <span>{destination.notes}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Aksi */}
            <div className="px-6 py-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-stone-400 block">Harga Berlaku Hari Ini</span>
                <span className="font-bold text-emerald-900 text-base">
                  {formatRupiah(priceInfo.finalPrice)}
                </span>
              </div>
              <button
                onClick={() => {
                  toggleCart(destination.id);
                  setShowDetail(false);
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  inCart
                    ? 'bg-stone-200 text-stone-800'
                    : 'bg-emerald-900 text-white hover:bg-emerald-800'
                }`}
              >
                {inCart ? 'Hapus dari Keranjang' : '+ Tambahkan ke Keranjang'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}