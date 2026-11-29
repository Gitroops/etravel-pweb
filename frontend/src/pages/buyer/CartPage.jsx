import { Link } from 'react-router-dom';
import { Trash2, CalendarRange, MapPin, Clock, ShoppingBag, ShieldAlert } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { formatRupiah, getEffectivePrice } from '../../utils/formatters';

export default function CartPage() {
  const { cart, publishedDestinations, pricingList, promos, toggleCart, currentUser } = useTravel();
  const cartItems = publishedDestinations.filter((d) => cart.includes(d.id));
  const isAccountDeactivated = currentUser?.status === 'Nonaktif';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">Keranjang Destinasi</h1>
        <p className="text-sm text-stone-500 mt-1">
          Kumpulkan tempat wisata yang ingin dikunjungi sebelum mengatur jadwal hari dan jam kunjungan.
        </p>
      </div>

      {/* Notifikasi Akun Dinonaktifkan oleh Admin */}
      {isAccountDeactivated && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-900">
          <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold">Akun Anda Dinonaktifkan oleh Admin</p>
            <p className="leading-relaxed">
              Anda tidak dapat melanjutkan pemesanan menggunakan akun ini. Mohon hubungi email resmi perusahaan di{' '}
              <a href="mailto:support@kelanajogja.id" className="underline font-semibold">
                support@kelanajogja.id
              </a>{' '}
              untuk menindaklanjuti penyebab penonaktifan dan prosedur pengaktifan kembali akun Anda.
            </p>
          </div>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-3xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 mx-auto flex items-center justify-center text-stone-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-stone-900">Keranjang masih kosong</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Tambahkan minimal satu destinasi wisata dari halaman Beranda atau Cari Wisata untuk mulai menyusun rute perjalanan.
          </p>
          <Link
            to="/cari"
            className="inline-block px-5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-medium"
          >
            Pilih Destinasi Sekarang
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {cartItems.map((dest) => {
              const priceInfo = getEffectivePrice(dest.id, pricingList, promos);
              return (
                <div
                  key={dest.id}
                  className="bg-white border border-stone-200/90 rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={dest.images?.[0] || dest.image}
                      alt={dest.name}
                      className="w-20 h-20 rounded-xl object-cover bg-stone-100 shrink-0"
                    />
                    <div>
                      <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        Zona {dest.zone} · {dest.category}
                      </span>
                      <h3 className="font-semibold text-stone-900 text-base mt-1">{dest.name}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {dest.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {dest.openTime}–{dest.closeTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-stone-400 block">Estimasi tiket</span>
                      <span className="font-semibold text-stone-900 text-sm">
                        {formatRupiah(priceInfo?.finalPrice)}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleCart(dest.id)}
                      className="p-2 rounded-xl text-stone-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Hapus dari keranjang"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-stone-900">
                {cartItems.length} Destinasi Siap Dijadwalkan
              </p>
              <p className="text-xs text-stone-500 mt-0.5">
                Lanjutkan untuk mengelompokkan destinasi per hari, memilih tanggal & jam, serta mengisi data pengunjung.
              </p>
            </div>
            {isAccountDeactivated ? (
              <button
                disabled
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-stone-300 text-stone-500 text-sm font-medium cursor-not-allowed shrink-0"
              >
                <CalendarRange className="w-4 h-4" /> Akun Dinonaktifkan
              </button>
            ) : (
              <Link
                to="/atur-jadwal"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-900 text-white text-sm font-medium hover:bg-emerald-800 transition shrink-0"
              >
                <CalendarRange className="w-4 h-4" /> Atur Jadwal & Pesan
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}