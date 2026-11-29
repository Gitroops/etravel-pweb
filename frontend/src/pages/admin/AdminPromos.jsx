import { useState } from 'react';
import { Tag, Globe, Pencil, Trash2 } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { formatRupiah } from '../../utils/formatters';

export default function AdminPromos() {
  const { destinations, pricingList, promos, setPromos } = useTravel();
  const eligibleDestinations = destinations.filter((d) =>
    pricingList.some((p) => p.destinationId === d.id)
  );

  const EMPTY_PROMO = {
    destinationId: eligibleDestinations[0]?.id || '',
    title: '',
    discountPercent: 15,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    quota: 30
  };

  const [form, setForm] = useState(EMPTY_PROMO);
  const [editingId, setEditingId] = useState(null);

  const handleSubmitPromo = (e) => {
    e.preventDefault();
    if (!form.destinationId || !form.title) return;

    if (editingId) {
      setPromos((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                ...form,
                discountPercent: Number(form.discountPercent),
                quota: Number(form.quota)
              }
            : p
        )
      );
      setEditingId(null);
    } else {
      setPromos((prev) => [
        {
          ...form,
          id: `promo-${Date.now()}`,
          discountPercent: Number(form.discountPercent),
          quota: Number(form.quota),
          usedQuota: 0,
          isPublished: true
        },
        ...prev
      ]);
    }
    setForm(EMPTY_PROMO);
  };

  const handleEditPromo = (promo) => {
    setEditingId(promo.id);
    setForm({
      destinationId: promo.destinationId,
      title: promo.title,
      discountPercent: promo.discountPercent,
      startDate: promo.startDate,
      endDate: promo.endDate,
      quota: promo.quota
    });
  };

  const handleDeletePromo = (id) => {
    if (!window.confirm('Hapus promo wisata ini?')) return;
    setPromos((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_PROMO);
    }
  };

  const togglePublishPromo = (id) => {
    setPromos((prev) => prev.map((p) => (p.id === id ? { ...p, isPublished: !p.isPublished } : p)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Manajemen Promo Wisata</h1>
        <p className="text-xs text-stone-500">
          Kelola diskon, periode promo, dan pantau perbandingan harga tiket sebelum dan sesudah diskon.
        </p>
      </div>

      <form onSubmit={handleSubmitPromo} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 text-xs">
        <h2 className="text-sm font-semibold text-stone-900">
          {editingId ? 'Edit Program Promo' : 'Buat Program Promo Baru'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-stone-500 block mb-1">Pilih Destinasi Terdaftar</label>
            <select
              value={form.destinationId}
              onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
            >
              {eligibleDestinations.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-stone-500 block mb-1">Nama Program Promo</label>
            <input
              required
              placeholder="Contoh: Promo Liburan Sekolah"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div>
            <label className="text-stone-500 block mb-1">Diskon (%)</label>
            <input
              type="number"
              min="1"
              max="90"
              value={form.discountPercent}
              onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div>
            <label className="text-stone-500 block mb-1">Tanggal Mulai</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div>
            <label className="text-stone-500 block mb-1">Tanggal Berakhir</label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div>
            <label className="text-stone-500 block mb-1">Kuota Tiket Promo</label>
            <input
              type="number"
              min="1"
              value={form.quota}
              onChange={(e) => setForm({ ...form, quota: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-900 text-white font-medium">
            <Tag className="w-3.5 h-3.5" /> {editingId ? 'Simpan Perubahan Promo' : 'Publikasikan Promo'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_PROMO);
              }}
              className="px-4 py-2 rounded-xl border border-stone-300"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {/* Tabel Promo dengan Kolom Harga Sebelum & Sesudah Diskon */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
            <tr>
              <th className="p-3.5">Promo & Destinasi</th>
              <th className="p-3.5">Diskon</th>
              <th className="p-3.5">Harga Sebelum Diskon</th>
              <th className="p-3.5">Harga Sesudah Diskon</th>
              <th className="p-3.5">Periode & Kuota</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {promos.map((p) => {
              const dest = destinations.find((d) => d.id === p.destinationId);
              const pricing = pricingList.find((pr) => pr.destinationId === p.destinationId);
              const baseWeekday = pricing?.dailyPrices?.Senin || 0;
              const baseWeekend = pricing?.dailyPrices?.Sabtu || 0;
              const discountedWeekday = Math.round(baseWeekday * (1 - p.discountPercent / 100));
              const discountedWeekend = Math.round(baseWeekend * (1 - p.discountPercent / 100));

              return (
                <tr key={p.id}>
                  <td className="p-3.5">
                    <p className="font-semibold text-stone-900">{p.title}</p>
                    <span className="text-stone-500">{dest?.name}</span>
                  </td>
                  <td className="p-3.5 font-semibold text-amber-700">-{p.discountPercent}%</td>
                  <td className="p-3.5 text-stone-500">
                    <div className="line-through">WD: {formatRupiah(baseWeekday)}</div>
                    <div className="line-through text-[11px]">WE: {formatRupiah(baseWeekend)}</div>
                  </td>
                  <td className="p-3.5 font-semibold text-emerald-900">
                    <div>WD: {formatRupiah(discountedWeekday)}</div>
                    <div className="text-[11px]">WE: {formatRupiah(discountedWeekend)}</div>
                  </td>
                  <td className="p-3.5 text-stone-600">
                    <div>{p.startDate} s/d {p.endDate}</div>
                    <div className="text-[11px] text-stone-400">Kuota: {p.usedQuota} / {p.quota}</div>
                  </td>
                  <td className="p-3.5">
                    <button
                      onClick={() => togglePublishPromo(p.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                        p.isPublished ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      <Globe className="w-3 h-3" /> {p.isPublished ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="p-3.5 text-right space-x-1">
                    <button onClick={() => handleEditPromo(p)} title="Edit Promo" className="p-1.5 text-stone-500 hover:text-stone-900">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDeletePromo(p.id)} title="Hapus Promo" className="p-1.5 text-stone-400 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}