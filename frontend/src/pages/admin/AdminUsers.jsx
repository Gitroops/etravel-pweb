import { AlertTriangle } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export default function AdminUsers() {
  const { usersList, setUsersList } = useTravel();

  const toggleUserStatus = (id) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id !== id || u.status === 'Terhapus') return u;
        return { ...u, status: u.status === 'Aktif' ? 'Nonaktif' : 'Aktif' };
      })
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Manajemen Pengguna</h1>
        <p className="text-xs text-stone-500">
          Kelola status keaktifan akun pengguna. Akun yang dinonaktifkan otomatis diblokir dari pemesanan sampai pengguna menghubungi email perusahaan.
        </p>
      </div>

      <div className="bg-white border border-stone-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
            <tr>
              <th className="p-3.5">Nama Pengguna</th>
              <th className="p-3.5">Email & Telepon</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status & Catatan Sistem</th>
              <th className="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {usersList.map((u) => {
              const isDeleted = u.status === 'Terhapus';
              const isDeactivated = u.status === 'Nonaktif';

              return (
                <tr key={u.id} className={isDeleted ? 'opacity-60 bg-stone-50/60' : ''}>
                  <td className="p-3.5 font-medium text-stone-900 align-top">{u.name}</td>
                  <td className="p-3.5 text-stone-600 align-top">
                    <div>{u.email}</div>
                    <div className="text-[11px] text-stone-400">{u.phone}</div>
                  </td>
                  <td className="p-3.5 capitalize text-stone-600 align-top">{u.role || 'buyer'}</td>
                  <td className="p-3.5 align-top space-y-1.5 max-w-xs">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                        u.status === 'Aktif'
                          ? 'bg-emerald-50 text-emerald-800'
                          : isDeleted
                          ? 'bg-stone-200 text-stone-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.status}
                    </span>

                    {isDeactivated && (
                      <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          <strong>Notes:</strong> Akun dinonaktifkan. Mohon hubungi email perusahaan (<strong>support@kelanajogja.id</strong>) untuk menindaklanjuti pengaktifan kembali.
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="p-3.5 text-right align-top">
                    {isDeleted ? (
                      <span className="text-[11px] text-stone-400 italic">Dihapus oleh pengguna</span>
                    ) : (
                      <button
                        onClick={() => toggleUserStatus(u.id)}
                        className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 font-medium"
                      >
                        {u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    )}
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