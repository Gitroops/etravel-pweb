import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MapPin, Ticket, Tag, FileText, ClipboardList, Users, Car,
  LogOut, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { setCurrentUser, setRole, orders } = useTravel();
  const [collapsed, setCollapsed] = useState(false);

  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'Aktif').length;

  const menus = [
    { to: '/admin/destinasi', label: 'Manajemen Destinasi', icon: MapPin },
    { to: '/admin/harga', label: 'Harga & Ketersediaan', icon: Ticket },
    { to: '/admin/pesanan', label: 'Pesanan & Reservasi', icon: ClipboardList, badge: pendingOrdersCount },
    { to: '/admin/promo', label: 'Manajemen Promo', icon: Tag },
    { to: '/admin/artikel', label: 'Artikel Wisata', icon: FileText },
    { to: '/admin/transportasi', label: 'Tarif Transportasi', icon: Car },
    { to: '/admin/pengguna', label: 'Manajemen Pengguna', icon: Users }
  ];

  const handleAdminLogout = () => {
    setCurrentUser(null);
    setRole('buyer');
    navigate('/login');
  };

  return (
    <aside
      className={`bg-white border-b md:border-b-0 md:border-r border-stone-200 p-3.5 flex flex-col justify-between shrink-0 transition-all duration-300 ${
        collapsed ? 'w-full md:w-20' : 'w-full md:w-64'
      }`}
    >
      <div className="space-y-5">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-1`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-emerald-900 text-white flex items-center justify-center font-semibold text-sm shrink-0">
              K.
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 block">
                  Panel Mitra
                </span>
                <h2 className="font-semibold text-stone-900 text-sm">Kelana Jogja</h2>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
            className="hidden md:flex p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
          {menus.map(({ to, label, icon: Icon, badge }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className={`relative flex items-center ${
                  collapsed ? 'md:justify-center px-2.5' : 'justify-between px-3'
                } py-2.5 rounded-xl text-xs whitespace-nowrap transition ${
                  active
                    ? 'bg-emerald-900 text-white font-medium'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{label}</span>}
                </span>

                {!collapsed && badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      active ? 'bg-white text-emerald-900' : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {badge}
                  </span>
                )}

                {collapsed && badge > 0 && (
                  <span className="hidden md:block absolute top-1.5 right-2 w-2 h-2 rounded-full bg-amber-500" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-4 pt-3 border-t border-stone-100">
        <button
          onClick={handleAdminLogout}
          title="Log Out Admin"
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 transition"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Log Out Admin</span>}
        </button>
      </div>
    </aside>
  );
}