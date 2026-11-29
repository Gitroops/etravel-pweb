import { useState } from 'react';
import { Plus, Pencil, Trash2, ImagePlus, X, Loader2 } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { uploadImageToStorage } from '../../lib/supabaseClient';

const EMPTY_FORM = {
  name: '',
  category: 'Candi',
  location: '',
  zone: 'PUSAT',
  openTime: '08:00',
  closeTime: '17:00',
  avgDurationMinutes: 120,
  images: [],
  description: '',
  notes: ''
};

export default function AdminDestinations() {
  const { destinations, setDestinations } = useTravel();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Upload foto lokal ke Supabase Storage Bucket
  const handleFilesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    const uploadedUrls = [];
    for (const file of files) {
      const publicUrl = await uploadImageToStorage(file, 'destinations');
      if (publicUrl) uploadedUrls.push(publicUrl);
    }

    setForm((prev) => ({
      ...prev,
      images: [...(prev.images || []), ...uploadedUrls]
    }));
    setUploading(false);
  };

  const removePhoto = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) return;

    const fallbackImg =
      'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=800&q=80';
    const finalImages = form.images && form.images.length > 0 ? form.images : [fallbackImg];

    if (editingId) {
      setDestinations((prev) =>
        prev.map((d) =>
          d.id === editingId
            ? { ...d, ...form, images: finalImages, image: finalImages[0] }
            : d
        )
      );
      setEditingId(null);
    } else {
      setDestinations((prev) => [
        {
          ...form,
          id: `dest-${Date.now()}`,
          images: finalImages,
          image: finalImages[0],
          bookingsCount: 10,
          rating: 4.8,
          views: 50
        },
        ...prev
      ]);
    }
    setForm(EMPTY_FORM);
  };

  const handleEdit = (dest) => {
    setEditingId(dest.id);
    setForm({
      ...dest,
      images: Array.isArray(dest.images) && dest.images.length > 0 ? dest.images : dest.image ? [dest.image] : []
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm('Hapus destinasi ini secara permanen dari Supabase?')) return;
    setDestinations((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Manajemen Destinasi</h1>
        <p className="text-xs text-stone-500">Tambah dan kelola master data tempat wisata Yogyakarta beserta galeri foto cloud.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-stone-900">
          {editingId ? 'Edit Destinasi' : 'Tambah Destinasi Baru'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            required
            placeholder="Nama Destinasi"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 rounded-xl border border-stone-200"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-white"
          >
            {['Candi', 'Museum', 'Budaya', 'Alam'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={form.zone}
            onChange={(e) => setForm({ ...form, zone: e.target.value })}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-white"
          >
            <option value="UTARA">Zona Utara (Sleman/Magelang)</option>
            <option value="TIMUR">Zona Timur (Prambanan)</option>
            <option value="PUSAT">Zona Pusat (Kota Jogja)</option>
            <option value="SELATAN">Zona Selatan (Bantul/Gunungkidul)</option>
          </select>
          <input
            placeholder="Lokasi Lengkap (Contoh: Sleman, DIY)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="px-3 py-2 rounded-xl border border-stone-200"
          />
          <div className="flex items-center gap-2">
            <span className="text-stone-500">Buka:</span>
            <input
              type="time"
              value={form.openTime}
              onChange={(e) => setForm({ ...form, openTime: e.target.value })}
              className="flex-1 px-2.5 py-2 rounded-xl border border-stone-200"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-500">Tutup:</span>
            <input
              type="time"
              value={form.closeTime}
              onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
              className="flex-1 px-2.5 py-2 rounded-xl border border-stone-200"
            />
          </div>

          {/* Upload Foto ke Supabase Storage */}
          <div className="sm:col-span-3 space-y-2">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF9F6] text-stone-700 font-medium cursor-pointer hover:bg-stone-100">
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 text-emerald-800 animate-spin" />
                  <span>Mengunggah ke Supabase Storage...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4 text-emerald-800" />
                  <span>Pilih Beberapa Foto dari Penyimpanan Perangkat</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={handleFilesUpload}
                className="hidden"
              />
            </label>

            {form.images && form.images.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {form.images.map((imgSrc, idx) => (
                  <div key={idx} className="relative w-20 h-16 rounded-xl overflow-hidden border border-stone-200">
                    <img src={imgSrc} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1 right-1 p-0.5 rounded-full bg-stone-900/75 text-white hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <textarea
            placeholder="Deskripsi lengkap destinasi"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-200"
            rows={2}
          />
          <textarea
            placeholder="Keterangan tambahan / aturan pengunjung"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="px-3 py-2 rounded-xl border border-stone-200"
            rows={2}
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-medium disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" /> {editingId ? 'Simpan Perubahan' : 'Tambah Destinasi'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="px-4 py-2 rounded-xl border border-stone-300 text-xs"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-stone-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
            <tr>
              <th className="p-3.5">Destinasi</th>
              <th className="p-3.5">Kategori & Zona</th>
              <th className="p-3.5">Operasional</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {destinations.map((d) => (
              <tr key={d.id}>
                <td className="p-3.5 font-medium text-stone-900 flex items-center gap-2.5">
                  <img src={d.images?.[0] || d.image} alt="" className="w-9 h-9 rounded-lg object-cover bg-stone-100" />
                  <span>{d.name}</span>
                </td>
                <td className="p-3.5 text-stone-600">{d.category} · {d.zone}</td>
                <td className="p-3.5 text-stone-600">{d.openTime} – {d.closeTime}</td>
                <td className="p-3.5 text-right space-x-1">
                  <button onClick={() => handleEdit(d)} className="p-1.5 text-stone-500 hover:text-stone-900">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(d.id)} className="p-1.5 text-stone-400 hover:text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}