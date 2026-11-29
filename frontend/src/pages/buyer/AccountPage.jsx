import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, Globe, LogOut, Trash2, Check, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export default function AccountPage() {
  const navigate = useNavigate();
  const {
    currentUser,
    setCurrentUser,
    updateUserProfile,
    changeUserPassword,
    deleteUserAccount
  } = useTravel();

  const [profile, setProfile] = useState({ name: '', email: '', phone: '', language: 'ID' });
  const [passwords, setPasswords] = useState({ current: '', next: '' });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNextPw, setShowNextPw] = useState(false);

  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (currentUser) {
      setProfile({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        language: currentUser.language || 'ID'
      });
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-semibold text-stone-900">Kamu Telah Keluar dari Akun</h2>
        <p className="text-xs text-stone-500">Silakan masuk kembali atau buat akun baru untuk memesan wisata.</p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium"
          >
            Masuk ke Akun
          </Link>
          <Link
            to="/daftar"
            className="px-5 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium"
          >
            Daftar Baru
          </Link>
        </div>
      </div>
    );
  }

  const showNotice = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 3500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUserProfile(currentUser.id, profile);
    showNotice('success', 'Informasi pribadi & preferensi bahasa berhasil diperbarui.');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    const res = changeUserPassword(currentUser.id, passwords.current, passwords.next);
    if (!res.success) {
      showNotice('error', res.message);
      return;
    }
    setPasswords({ current: '', next: '' });
    showNotice('success', res.message);
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        'Yakin ingin menghapus akun secara permanen? Akun Anda tidak akan bisa digunakan untuk login kembali.'
      )
    ) {
      deleteUserAccount(currentUser.id);
      navigate('/login');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">Pengaturan Akun</h1>
        <p className="text-sm text-stone-500 mt-1">Kelola informasi pribadi, keamanan, dan preferensi aplikasi.</p>
      </div>

      {feedback.text && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Informasi Pribadi & Bahasa */}
      <form onSubmit={handleSaveProfile} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-sm text-stone-900">
          <User className="w-4 h-4 text-emerald-800" /> Informasi Pribadi & Bahasa
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-stone-500 block mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-stone-500 block mb-1">Email</label>
            <input
              type="email"
              required
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-stone-500 block mb-1">Nomor Telepon</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-stone-500 flex items-center gap-1 mb-1">
              <Globe className="w-3.5 h-3.5" /> Bahasa Aplikasi
            </label>
            <select
              value={profile.language}
              onChange={(e) => setProfile({ ...profile, language: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm bg-white"
            >
              <option value="ID">Bahasa Indonesia</option>
              <option value="EN">English</option>
            </select>
          </div>
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-medium">
          Simpan Perubahan
        </button>
      </form>

      {/* Ganti Password dengan Fitur Lihat Tulisan Password */}
      <form onSubmit={handleChangePassword} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-sm text-stone-900">
          <Lock className="w-4 h-4 text-emerald-800" /> Ganti Password
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <input
              type={showCurrentPw ? 'text' : 'password'}
              required
              placeholder="Password Saat Ini"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-stone-200 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPw(!showCurrentPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
            >
              {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative">
            <input
              type={showNextPw ? 'text' : 'password'}
              required
              placeholder="Password Baru (min. 6 karakter)"
              value={passwords.next}
              onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
              className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-stone-200 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowNextPw(!showNextPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
            >
              {showNextPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-medium hover:bg-stone-50">
          Perbarui Password
        </button>
      </form>

      {/* Log Out & Hapus Akun */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            setCurrentUser(null);
            navigate('/login');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-100"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </button>

        <button
          onClick={handleDeleteAccount}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100"
        >
          <Trash2 className="w-4 h-4" /> Hapus Akun Permanen
        </button>
      </div>
    </div>
  );
}