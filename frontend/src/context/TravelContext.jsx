import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import {
  INITIAL_DESTINATIONS,
  INITIAL_PRICING,
  INITIAL_PROMOS,
  INITIAL_ARTICLES
} from '../data/initialData';

const TravelContext = createContext();

const DEFAULT_TRANSPORT_RATES = {
  baseSingleZone: 250000,
  zoneMatrix: {
    'UTARA-UTARA': 250000,
    'UTARA-TIMUR': 325000,
    'UTARA-PUSAT': 300000,
    'UTARA-SELATAN': 450000,
    'TIMUR-UTARA': 325000,
    'TIMUR-TIMUR': 250000,
    'TIMUR-PUSAT': 275000,
    'TIMUR-SELATAN': 375000,
    'PUSAT-UTARA': 300000,
    'PUSAT-TIMUR': 275000,
    'PUSAT-PUSAT': 225000,
    'PUSAT-SELATAN': 325000,
    'SELATAN-UTARA': 450000,
    'SELATAN-TIMUR': 375000,
    'SELATAN-PUSAT': 325000,
    'SELATAN-SELATAN': 275000
  }
};

// Helper konversi snake_case (DB) <-> camelCase (Frontend)
const mapDestFromDB = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  location: row.location,
  zone: row.zone,
  openTime: row.open_time,
  closeTime: row.close_time,
  avgDurationMinutes: row.avg_duration_minutes,
  image: row.image,
  images: Array.isArray(row.images) && row.images.length > 0 ? row.images : [row.image],
  description: row.description,
  notes: row.notes,
  bookingsCount: row.bookings_count,
  rating: Number(row.rating),
  views: row.views
});

const mapDestToDB = (d) => ({
  id: d.id,
  name: d.name,
  category: d.category,
  location: d.location,
  zone: d.zone,
  open_time: d.openTime,
  close_time: d.closeTime,
  avg_duration_minutes: d.avgDurationMinutes || 120,
  image: d.images?.[0] || d.image,
  images: d.images || (d.image ? [d.image] : []),
  description: d.description,
  notes: d.notes,
  bookings_count: d.bookingsCount || 0,
  rating: d.rating || 4.8,
  views: d.views || 0
});

const mapPricingFromDB = (row) => ({
  id: row.id,
  destinationId: row.destination_id,
  isPublished: row.is_published,
  samePriceAllDays: row.same_price_all_days,
  dailyPrices: row.daily_prices,
  quotaPerDay: row.quota_per_day
});

const mapPricingToDB = (p) => ({
  id: p.id,
  destination_id: p.destinationId,
  is_published: p.isPublished,
  same_price_all_days: p.samePriceAllDays,
  daily_prices: p.dailyPrices,
  quota_per_day: p.quotaPerDay
});

const mapPromoFromDB = (row) => ({
  id: row.id,
  destinationId: row.destination_id,
  title: row.title,
  discountPercent: row.discount_percent,
  startDate: row.start_date,
  endDate: row.end_date,
  quota: row.quota,
  usedQuota: row.used_quota,
  isPublished: row.is_published
});

const mapPromoToDB = (p) => ({
  id: p.id,
  destination_id: p.destinationId,
  title: p.title,
  discount_percent: p.discountPercent,
  start_date: p.startDate,
  end_date: p.endDate,
  quota: p.quota,
  used_quota: p.usedQuota,
  is_published: p.isPublished
});

const mapArticleFromDB = (row) => ({
  id: row.id,
  title: row.title,
  author: row.author,
  date: row.date,
  readTime: row.read_time,
  excerpt: row.excerpt,
  content: row.content,
  image: row.image
});

const mapArticleToDB = (a) => ({
  id: a.id,
  title: a.title,
  author: a.author,
  date: a.date,
  read_time: a.readTime,
  excerpt: a.excerpt,
  content: a.content,
  image: a.image
});

const mapOrderFromDB = (row) => ({
  id: row.id,
  createdAt: row.created_at,
  userId: row.user_id,
  customerName: row.customer_name,
  orderStatus: row.order_status,
  paymentStatus: row.payment_status,
  paymentMethod: row.payment_method,
  ticketsTotal: row.tickets_total,
  transportTotal: row.transport_total,
  grandTotal: row.grand_total,
  pickup: row.pickup,
  items: row.items,
  review: row.review
});

const mapOrderToDB = (o) => ({
  id: o.id,
  created_at: o.createdAt,
  user_id: o.userId,
  customer_name: o.customerName,
  order_status: o.orderStatus,
  payment_status: o.paymentStatus,
  payment_method: o.paymentMethod,
  tickets_total: o.ticketsTotal,
  transport_total: o.transportTotal,
  grand_total: o.grandTotal,
  pickup: o.pickup,
  items: o.items,
  review: o.review || null
});

export function TravelProvider({ children }) {
  const [role, setRole] = useState('buyer');
  const [loading, setLoading] = useState(true);

  const [destinations, setDestinationsState] = useState([]);
  const [pricingList, setPricingListState] = useState([]);
  const [promos, setPromosState] = useState([]);
  const [articles, setArticlesState] = useState([]);
  const [orders, setOrdersState] = useState([]);
  const [usersList, setUsersListState] = useState([]);
  const [transportRates, setTransportRatesState] = useState(DEFAULT_TRANSPORT_RATES);

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('kelanajogja_cart');
    return saved ? JSON.parse(saved) : ['dest-1', 'dest-3'];
  });

  const [currentUserId, setCurrentUserId] = useState(() => {
    return localStorage.getItem('kelanajogja_current_user_id') || 'usr-1';
  });

  useEffect(() => localStorage.setItem('kelanajogja_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => {
    if (currentUserId) localStorage.setItem('kelanajogja_current_user_id', currentUserId);
    else localStorage.removeItem('kelanajogja_current_user_id');
  }, [currentUserId]);

  // Fetch & Seed Awal dari Supabase PostgreSQL
  useEffect(() => {
    async function initSupabaseData() {
      setLoading(true);
      try {
        // 1. Destinasi
        let { data: destRows } = await supabase.from('destinations').select('*');
        if (!destRows || destRows.length === 0) {
          const seededDests = INITIAL_DESTINATIONS.map(mapDestToDB);
          await supabase.from('destinations').upsert(seededDests);
          destRows = seededDests;
        }
        setDestinationsState(destRows.map(mapDestFromDB));

        // 2. Pricing
        let { data: priceRows } = await supabase.from('destination_pricing').select('*');
        if (!priceRows || priceRows.length === 0) {
          const seededPrices = INITIAL_PRICING.map(mapPricingToDB);
          await supabase.from('destination_pricing').upsert(seededPrices);
          priceRows = seededPrices;
        }
        setPricingListState(priceRows.map(mapPricingFromDB));

        // 3. Promos
        let { data: promoRows } = await supabase.from('promos').select('*');
        if (!promoRows || promoRows.length === 0) {
          const seededPromos = INITIAL_PROMOS.map(mapPromoToDB);
          await supabase.from('promos').upsert(seededPromos);
          promoRows = seededPromos;
        }
        setPromosState(promoRows.map(mapPromoFromDB));

        // 4. Articles
        let { data: artRows } = await supabase.from('articles').select('*');
        if (!artRows || artRows.length === 0) {
          const seededArts = INITIAL_ARTICLES.map(mapArticleToDB);
          await supabase.from('articles').upsert(seededArts);
          artRows = seededArts;
        }
        setArticlesState(artRows.map(mapArticleFromDB));

        // 5. Transport Settings
        const { data: transRow } = await supabase
          .from('transport_settings')
          .select('*')
          .eq('id', 1)
          .single();
        if (transRow) {
          setTransportRatesState({
            baseSingleZone: transRow.base_single_zone,
            zoneMatrix: transRow.zone_matrix
          });
        }

        // 6. Users
        const { data: userRows } = await supabase.from('users').select('*');
        if (userRows && userRows.length > 0) {
          setUsersListState(userRows);
        }

        // 7. Orders
        const { data: orderRows } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        if (orderRows) {
          setOrdersState(orderRows.map(mapOrderFromDB));
        }
      } catch (err) {
        console.error('Error memuat data Supabase:', err);
      } finally {
        setLoading(false);
      }
    }

    initSupabaseData();
  }, []);

  // --- WRAPPER SETTER YANG OTOMATIS SINKRON KE SUPABASE ---
  const setDestinations = (updater) => {
    setDestinationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const nextIds = new Set(next.map((d) => d.id));
      const deletedIds = prev.filter((d) => !nextIds.has(d.id)).map((d) => d.id);

      if (deletedIds.length > 0) {
        supabase.from('destinations').delete().in('id', deletedIds).then();
      }
      if (next.length > 0) {
        supabase.from('destinations').upsert(next.map(mapDestToDB)).then();
      }
      return next;
    });
  };

  const setPricingList = (updater) => {
    setPricingListState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const nextIds = new Set(next.map((p) => p.id));
      const deletedIds = prev.filter((p) => !nextIds.has(p.id)).map((p) => p.id);

      if (deletedIds.length > 0) {
        supabase.from('destination_pricing').delete().in('id', deletedIds).then();
      }
      if (next.length > 0) {
        supabase.from('destination_pricing').upsert(next.map(mapPricingToDB)).then();
      }
      return next;
    });
  };

  const setPromos = (updater) => {
    setPromosState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const nextIds = new Set(next.map((p) => p.id));
      const deletedIds = prev.filter((p) => !nextIds.has(p.id)).map((p) => p.id);

      if (deletedIds.length > 0) {
        supabase.from('promos').delete().in('id', deletedIds).then();
      }
      if (next.length > 0) {
        supabase.from('promos').upsert(next.map(mapPromoToDB)).then();
      }
      return next;
    });
  };

  const setArticles = (updater) => {
    setArticlesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const nextIds = new Set(next.map((a) => a.id));
      const deletedIds = prev.filter((a) => !nextIds.has(a.id)).map((a) => a.id);

      if (deletedIds.length > 0) {
        supabase.from('articles').delete().in('id', deletedIds).then();
      }
      if (next.length > 0) {
        supabase.from('articles').upsert(next.map(mapArticleToDB)).then();
      }
      return next;
    });
  };

  const setOrders = (updater) => {
    setOrdersState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next.length > 0) {
        supabase.from('orders').upsert(next.map(mapOrderToDB)).then();
      }
      return next;
    });
  };

  const setUsersList = (updater) => {
    setUsersListState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next.length > 0) {
        supabase.from('users').upsert(next).then();
      }
      return next;
    });
  };

  const setTransportRates = (newRates) => {
    setTransportRatesState(newRates);
    supabase
      .from('transport_settings')
      .upsert({
        id: 1,
        base_single_zone: newRates.baseSingleZone || 250000,
        zone_matrix: newRates.zoneMatrix
      })
      .then();
  };

  const currentUser = usersList.find((u) => u.id === currentUserId) || null;
  const setCurrentUser = (userObj) => setCurrentUserId(userObj ? userObj.id : null);

  // --- AUTENTIKASI & AKUN ---
  const loginUser = (email, password) => {
    const found = usersList.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return { success: false, message: 'Email atau password tidak sesuai.' };
    if (found.status === 'Terhapus') {
      return { success: false, message: 'Akun ini telah dihapus secara permanen.' };
    }
    setCurrentUserId(found.id);
    setRole(found.role || 'buyer');
    return { success: true, role: found.role || 'buyer' };
  };

  const registerUser = ({ name, email, phone, password }) => {
    const exists = usersList.some(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.status !== 'Terhapus'
    );
    if (exists) return { success: false, message: 'Email sudah terdaftar. Silakan masuk.' };

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      password,
      language: 'ID',
      role: 'buyer',
      status: 'Aktif'
    };
    setUsersList((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    setRole('buyer');
    return { success: true };
  };

  const updateUserProfile = (userId, updatedFields) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updatedFields } : u))
    );
  };

  const changeUserPassword = (userId, currentPassword, newPassword) => {
    const target = usersList.find((u) => u.id === userId);
    if (!target) return { success: false, message: 'Akun tidak ditemukan.' };
    if (target.password !== currentPassword) {
      return { success: false, message: 'Password saat ini tidak sesuai.' };
    }
    if (newPassword.length < 6) {
      return { success: false, message: 'Password baru minimal 6 karakter.' };
    }

    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: newPassword } : u))
    );
    return { success: true, message: 'Password berhasil diperbarui & tersimpan di Supabase.' };
  };

  const deleteUserAccount = (userId) => {
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'Terhapus' } : u))
    );
    setCurrentUserId(null);
  };

  const submitOrderReview = (orderId, reviewPayload) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, review: reviewPayload } : o))
    );

    setDestinations((prev) =>
      prev.map((d) => {
        const destRating = reviewPayload.destinationRatings?.[d.id];
        if (!destRating) return d;
        const currentRating = d.rating || 4.8;
        const newRating = Number(((currentRating * 10 + Number(destRating)) / 11).toFixed(1));
        return { ...d, rating: newRating };
      })
    );
  };

  const publishedDestinations = destinations.filter((dest) =>
    pricingList.some((p) => p.destinationId === dest.id && p.isPublished)
  );

  const toggleCart = (destinationId) => {
    setCart((prev) =>
      prev.includes(destinationId) ? prev.filter((id) => id !== destinationId) : [...prev, destinationId]
    );
  };

  const createOrder = (orderPayload) => {
    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString('id-ID'),
      userId: currentUser?.id || 'guest',
      customerName: currentUser?.name || 'Tamu',
      orderStatus: 'Aktif',
      paymentStatus: 'Lunas',
      review: null,
      ...orderPayload
    };

    const today = new Date().toISOString().split('T')[0];
    setPromos((prev) =>
      prev.map((promo) => {
        const usedInOrder = orderPayload.items.find((item) => item.destinationId === promo.destinationId);
        if (usedInOrder && promo.isPublished && promo.startDate <= today && promo.endDate >= today) {
          return { ...promo, usedQuota: Math.min(promo.quota, promo.usedQuota + usedInOrder.ticketCount) };
        }
        return promo;
      })
    );

    setDestinations((prev) =>
      prev.map((d) => {
        const ordered = orderPayload.items.find((i) => i.destinationId === d.id);
        return ordered ? { ...d, bookingsCount: d.bookingsCount + ordered.ticketCount } : d;
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    const orderedIds = orderPayload.items.map((i) => i.destinationId);
    setCart((prev) => prev.filter((id) => !orderedIds.includes(id)));
    return newOrder;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-semibold animate-pulse">
          K.
        </div>
        <p className="text-xs text-stone-500">Menghubungkan Kelana Jogja ke Supabase...</p>
      </div>
    );
  }

  return (
    <TravelContext.Provider
      value={{
        role,
        setRole,
        destinations,
        setDestinations,
        publishedDestinations,
        pricingList,
        setPricingList,
        promos,
        setPromos,
        articles,
        setArticles,
        cart,
        toggleCart,
        orders,
        setOrders,
        createOrder,
        submitOrderReview,
        transportRates,
        setTransportRates,
        currentUser,
        setCurrentUser,
        usersList,
        setUsersList,
        loginUser,
        registerUser,
        updateUserProfile,
        changeUserPassword,
        deleteUserAccount
      }}
    >
      {children}
    </TravelContext.Provider>
  );
}

export const useTravel = () => useContext(TravelContext);