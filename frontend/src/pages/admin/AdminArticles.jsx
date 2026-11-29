import { useState } from 'react';
import { Plus, Pencil, Trash2, ImagePlus, Loader2 } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { uploadImageToStorage } from '../../lib/supabaseClient';

const EMPTY_ARTICLE = {
  title: '',
  author: 'Admin Kelana Jogja',
  excerpt: '',
  content: '',
  image: ''
};

export default function AdminArticles() {
  const { articles, setArticles } = useTravel();
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const publicUrl = await uploadImageToStorage(file, 'articles');
    if (publicUrl) {
      setForm((prev) => ({ ...prev, image: publicUrl }));
    }
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title) return;

    const fallbackImg =
      'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=800&q=80';

    if (editingId) {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? { ...a, ...form, image: form.image || a.image || fallbackImg }
            : a
        )
      );
      setEditingId(null);
    } else {
      setArticles((prev) => [
        {
          ...form,
          id: `art-${Date.now()}`,
          date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
          readTime: '3 mnt baca',
          image: form.image || fallbackImg
        },
        ...prev
      ]);
    }
    setForm(EMPTY_ARTICLE);
  };

  const handleEdit = (article) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      author: article.author,
      excerpt: article.excerpt,
      content: article.content,
      image: article.image
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm('Hapus artikel ini dari Supabase?')) return;
    setArticles((prev) => prev.filter((a) => a.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_ARTICLE);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Artikel Wisata Jogja</h1>
        <p className="text-xs text-stone-500">Publikasikan, ubah, atau hapus tips perjalanan di Beranda Pembeli.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3 text-xs">
        <h2 className="text-sm font-semibold text-stone-900">
          {editingId ? 'Edit Artikel Wisata' : 'Tulis Artikel Baru'}
        </h2>
        <input
          required
          placeholder="Judul Artikel"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-stone-200"
        />
        <input
          placeholder="Ringkasan Singkat (Excerpt)"
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-stone-200"
        />

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF9F6] text-stone-700 font-medium cursor-pointer hover:bg-stone-100">
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 text-emerald-800 animate-spin" />
                <span>Mengunggah Foto Sampul...</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-4 h-4 text-emerald-800" />
                <span>Pilih Foto Sampul dari Penyimpanan</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
          {form.image && (
            <img src={form.image} alt="Preview Sampul" className="w-16 h-12 rounded-lg object-cover border border-stone-200" />
          )}
        </div>

        <textarea
          required
          rows={4}
          placeholder="Isi Lengkap Artikel..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-stone-200"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-white font-medium disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" /> {editingId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_ARTICLE);
              }}
              className="px-4 py-2 rounded-xl border border-stone-300"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2.5">
        {articles.map((art) => (
          <div key={art.id} className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={art.image} alt="" className="w-14 h-14 rounded-xl object-cover bg-stone-100 shrink-0" />
              <div>
                <h3 className="font-semibold text-sm text-stone-900">{art.title}</h3>
                <p className="text-xs text-stone-500">{art.date} · {art.author}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => handleEdit(art)} title="Edit Artikel" className="p-2 text-stone-500 hover:text-stone-900">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(art.id)} title="Hapus Artikel" className="p-2 text-stone-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}