import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowUpDown, ArrowUp, ArrowDown, Calendar, AlertCircle, AlertTriangle,
  Users, CopyCheck, MapPin, CreditCard, CheckCircle2, ChevronRight, ChevronLeft, ShieldAlert
} from 'lucide-react';
import { useTravel } from '../../context/TravelContext';
import { autoGroupDestinations, validateDaySchedule } from '../../utils/algorithms';
import { formatRupiah, getEffectivePrice } from '../../utils/formatters';

export default function ScheduleWizardPage() {
  const navigate = useNavigate();
  const {
    cart,
    publishedDestinations,
    pricingList,
    promos,
    currentUser,
    createOrder,
    transportRates
  } = useTravel();

  const selectedDestinations = publishedDestinations.filter((d) => cart.includes(d.id));
  const isAccountDeactivated = currentUser?.status === 'Nonaktif';

  const [step, setStep] = useState(1);
  const [dayGroups, setDayGroups] = useState([]);
  const [checkedIds, setCheckedIds] = useState([]);
  const [dayDates, setDayDates] = useState({});
  const [visitTimes, setVisitTimes] = useState({});
  const [ticketCounts, setTicketCounts] = useState({});
  const [visitors, setVisitors] = useState({});
  const [sameAsFirstChecked, setSameAsFirstChecked] = useState({});

  const [pickup, setPickup] = useState({
    hotelOrPlace: '',
    landmark: '',
    phone: currentUser?.phone || ''
  });
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');

  useEffect(() => {
    if (selectedDestinations.length > 0 && dayGroups.length === 0) {
      setDayGroups(selectedDestinations.map((d) => [d]));
      const initTickets = {};
      const initVisitors = {};
      const initTimes = {};
      selectedDestinations.forEach((d) => {
        initTickets[d.id] = 1;
        initVisitors[d.id] = [{ fullName: currentUser?.name || '', idNumber: '' }];
        initTimes[d.id] = d.openTime;
      });
      setTicketCounts(initTickets);
      setVisitors(initVisitors);
      setVisitTimes(initTimes);
    }
  }, [selectedDestinations.length]);

  if (isAccountDeactivated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 space-y-2 text-red-900">
          <div className="flex items-center gap-2 font-semibold text-base">
            <ShieldAlert className="w-5 h-5 text-red-700" />
            <span>Akun Anda Dinonaktifkan Sementara</span>
          </div>
          <p className="text-xs leading-relaxed">
            Mohon maaf, akun Anda sedang dinonaktifkan oleh Admin sehingga tidak dapat melakukan pemesanan tiket maupun penjadwalan wisata. Silakan hubungi email resmi perusahaan di{' '}
            <a href="mailto:support@kelanajogja.id" className="underline font-semibold">
              support@kelanajogja.id
            </a>{' '}
            untuk menindaklanjuti alasan penonaktifan dan prosedur pengaktifan kembali.
          </p>
        </div>
      </div>
    );
  }

  if (selectedDestinations.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-stone-600 text-sm">Tidak ada destinasi di keranjang untuk dijadwalkan.</p>
      </div>
    );
  }

  // --- STEP 1: KELOMPOK HARI & URUTAN HARI ---
  const handleToggleCheck = (destId) => {
    setCheckedIds((prev) => {
      if (prev.includes(destId)) return prev.filter((id) => id !== destId);
      if (prev.length >= 2) return [prev[1], destId];
      return [...prev, destId];
    });
  };

  const handleMergeChecked = () => {
    if (checkedIds.length !== 2) return;
    const destA = selectedDestinations.find((d) => d.id === checkedIds[0]);
    const destB = selectedDestinations.find((d) => d.id === checkedIds[1]);

    const cleaned = dayGroups
      .map((group) => group.filter((d) => !checkedIds.includes(d.id)))
      .filter((group) => group.length > 0);

    setDayGroups([...cleaned, [destA, destB]]);
    setCheckedIds([]);
  };

  const handleSplitGroup = (dayIdx) => {
    const target = dayGroups[dayIdx];
    if (target.length < 2) return;
    const updated = [...dayGroups];
    updated.splice(dayIdx, 1, [target[0]], [target[1]]);
    setDayGroups(updated);
  };

  const handleSwapOrderInDay = (dayIdx) => {
    const updated = [...dayGroups];
    updated[dayIdx] = [updated[dayIdx][1], updated[dayIdx][0]];
    setDayGroups(updated);
  };

  const handleMoveDayOrder = (dayIdx, direction) => {
    const targetIdx = dayIdx + direction;
    if (targetIdx < 0 || targetIdx >= dayGroups.length) return;
    const updatedGroups = [...dayGroups];
    [updatedGroups[dayIdx], updatedGroups[targetIdx]] = [updatedGroups[targetIdx], updatedGroups[dayIdx]];
    setDayGroups(updatedGroups);

    const updatedDates = { ...dayDates };
    const tempDate = updatedDates[dayIdx];
    updatedDates[dayIdx] = updatedDates[targetIdx];
    updatedDates[targetIdx] = tempDate;
    setDayDates(updatedDates);
  };

  const handleAutoRecommend = () => {
    setDayGroups(autoGroupDestinations(selectedDestinations));
    setCheckedIds([]);
  };

  // --- STEP 2: VALIDASI TANGGAL ---
  const dayValidations = dayGroups.map((group, idx) =>
    validateDaySchedule(group, dayDates[idx], visitTimes, idx, dayDates)
  );
  const allSchedulesValid = dayValidations.every((v) => v.isValid);

  // --- STEP 3: JUMLAH TIKET & DATA PENGUNJUNG ---
  const handleTicketChange = (destId, count) => {
    const validCount = Math.max(1, Math.min(10, Number(count) || 1));
    setTicketCounts((prev) => ({ ...prev, [destId]: validCount }));
    setVisitors((prev) => {
      const currentList = prev[destId] || [];
      if (validCount > currentList.length) {
        const extra = Array.from({ length: validCount - currentList.length }, () => ({
          fullName: '',
          idNumber: ''
        }));
        return { ...prev, [destId]: [...currentList, ...extra] };
      }
      return { ...prev, [destId]: currentList.slice(0, validCount) };
    });
  };

  const handleToggleCopyFromTop = (currentDestId, topDestId, checked) => {
    setSameAsFirstChecked((prev) => ({ ...prev, [currentDestId]: checked }));
    if (!checked) return;

    const topCount = ticketCounts[topDestId] || 1;
    const topVisitors = visitors[topDestId] || [];
    const clonedVisitors = topVisitors.map((v) => ({ ...v }));

    setTicketCounts((prev) => ({ ...prev, [currentDestId]: topCount }));
    setVisitors((prev) => ({ ...prev, [currentDestId]: clonedVisitors }));
  };

  // --- KALKULASI HARGA CHECKOUT BERDASARKAN MATRIKS ZONA ---
  const orderedFlatDestinations = dayGroups.flatMap((group, dayIdx) =>
    group.map((dest, orderInDay) => {
      const dateStr = dayDates[dayIdx];
      const priceInfo = getEffectivePrice(dest.id, pricingList, promos, dateStr);
      const count = ticketCounts[dest.id] || 1;
      const unitPrice = priceInfo?.finalPrice || 0;
      return {
        destinationId: dest.id,
        destinationName: dest.name,
        dayNumber: dayIdx + 1,
        orderInDay: orderInDay + 1,
        date: dateStr,
        visitTime: visitTimes[dest.id],
        ticketCount: count,
        unitPrice,
        subtotal: unitPrice * count,
        visitors: visitors[dest.id] || [],
        reservationStatus: 'Menunggu Konfirmasi Mitra'
      };
    })
  );

  // Hitung tarif transportasi per hari berdasarkan zona destinasi
  const getDayTransportFee = (group) => {
    if (group.length === 1) {
      const z = group[0].zone;
      return Number(transportRates?.zoneMatrix?.[`${z}-${z}`] || transportRates?.baseSingleZone || 250000);
    }
    const z1 = group[0].zone;
    const z2 = group[1].zone;
    return Number(transportRates?.zoneMatrix?.[`${z1}-${z2}`] || 350000);
  };

  const ticketsTotal = orderedFlatDestinations.reduce((acc, item) => acc + item.subtotal, 0);
  const transportTotal = dayGroups.reduce((acc, g) => acc + getDayTransportFee(g), 0);
  const grandTotal = ticketsTotal + transportTotal;

  const handleConfirmCheckout = () => {
    if (!pickup.hotelOrPlace || !pickup.landmark || !pickup.phone || !agreedTerms) return;
    createOrder({
      items: orderedFlatDestinations,
      pickup,
      paymentMethod,
      ticketsTotal,
      transportTotal,
      grandTotal
    });
    navigate('/pesanan');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-28 space-y-6">
      {/* Progress Stepper */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center justify-between text-xs">
        {[
          { num: 1, label: 'Kelompok & Urutan Hari' },
          { num: 2, label: 'Tanggal & Jam' },
          { num: 3, label: 'Tiket & Pengunjung' },
          { num: 4, label: 'Jemput & Checkout' }
        ].map((s) => (
          <div
            key={s.num}
            className={`flex items-center gap-2 ${
              step === s.num ? 'text-emerald-900 font-semibold' : step > s.num ? 'text-stone-700' : 'text-stone-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                step >= s.num ? 'bg-emerald-900 text-white' : 'bg-stone-100 text-stone-500'
              }`}
            >
              {s.num}
            </span>
            <span className="hidden sm:inline">{s.label}</span>
          </div>
        ))}
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-stone-900">1. Susun Kelompok & Urutan Hari</h2>
              <p className="text-xs text-stone-500 mt-1">
                Ceklis 2 destinasi untuk digabung dalam 1 hari, atur urutan destinasi dalam hari, atau geser urutan Hari ke-1, ke-2, dst.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {checkedIds.length === 2 && (
                <button
                  onClick={handleMergeChecked}
                  className="px-3.5 py-2 rounded-xl bg-emerald-900 text-white text-xs font-medium"
                >
                  Gabungkan 2 Terpilih
                </button>
              )}
              <button
                onClick={handleAutoRecommend}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-medium text-stone-800 hover:bg-stone-100"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-800" />
                Rekomendasi Otomatis
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {dayGroups.map((group, dayIdx) => (
              <div key={dayIdx} className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-900">
                      Hari ke-{dayIdx + 1} ({group.length}/2 Destinasi)
                    </span>
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        disabled={dayIdx === 0}
                        onClick={() => handleMoveDayOrder(dayIdx, -1)}
                        className="p-1 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={dayIdx === dayGroups.length - 1}
                        onClick={() => handleMoveDayOrder(dayIdx, 1)}
                        className="p-1 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {group.length === 2 && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSwapOrderInDay(dayIdx)}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200"
                      >
                        <ArrowUpDown className="w-3 h-3" /> Tukar Urutan Tujuan
                      </button>
                      <button
                        onClick={() => handleSplitGroup(dayIdx)}
                        className="text-xs px-2.5 py-1 rounded-lg text-stone-500 hover:bg-stone-100"
                      >
                        Pisahkan
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {group.map((dest, idx) => (
                    <label
                      key={dest.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F6] border border-stone-200/70 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checkedIds.includes(dest.id)}
                          onChange={() => handleToggleCheck(dest.id)}
                          className="rounded text-emerald-900 focus:ring-emerald-800"
                        />
                        <div>
                          <span className="text-[11px] font-medium text-stone-400">
                            Tujuan #{idx + 1} · Zona {dest.zone}
                          </span>
                          <p className="text-sm font-medium text-stone-900">{dest.name}</p>
                        </div>
                      </div>
                      <span className="text-xs text-stone-500">
                        Buka {dest.openTime}–{dest.closeTime}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium"
            >
              Lanjut Pilih Tanggal & Jam <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="bg-white border border-stone-200 rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-stone-900">2. Tentukan Tanggal & Jam Kunjungan</h2>
            <p className="text-xs text-stone-500 mt-1">
              Setiap hari perjalanan harus memiliki tanggal berbeda. Sistem memvalidasi jam operasional dan estimasi waktu tempuh.
            </p>
          </div>

          {dayGroups.map((group, dayIdx) => {
            const validation = dayValidations[dayIdx];
            return (
              <div key={dayIdx} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                  <span className="font-semibold text-sm text-stone-900">Hari ke-{dayIdx + 1}</span>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-stone-400" />
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={dayDates[dayIdx] || ''}
                      onChange={(e) => setDayDates({ ...dayDates, [dayIdx]: e.target.value })}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {group.map((dest, idx) => (
                    <div key={dest.id} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-stone-200/80 space-y-2">
                      <span className="text-[11px] font-medium text-emerald-900">
                        Destinasi #{idx + 1} · Jam Buka {dest.openTime}–{dest.closeTime}
                      </span>
                      <p className="font-medium text-sm text-stone-900">{dest.name}</p>
                      <div className="pt-1 flex items-center justify-between">
                        <label className="text-xs text-stone-500">Jam Mulai Kunjungan:</label>
                        <input
                          type="time"
                          value={visitTimes[dest.id] || ''}
                          onChange={(e) => setVisitTimes({ ...visitTimes, [dest.id]: e.target.value })}
                          className="px-2.5 py-1 rounded-lg border border-stone-300 text-xs bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {group.length === 2 && (
                  <p className="text-xs text-stone-500">
                    Estimasi waktu perjalanan antar destinasi: <strong>±{validation.travelMinutes} menit</strong>.
                  </p>
                )}

                {validation.errors.map((err, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{err}</span>
                  </div>
                ))}

                {validation.warnings.map((warn, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 text-amber-800 text-xs">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{warn}</span>
                  </div>
                ))}
              </div>
            );
          })}

          <div className="flex justify-between">
            <button onClick={() => setStep(1)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 text-sm">
              <ChevronLeft className="w-4 h-4" /> Kembali
            </button>
            <button
              disabled={!allSchedulesValid}
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium disabled:opacity-40"
            >
              Lanjut Jumlah & Data Pengunjung <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="bg-white border border-stone-200 rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-stone-900">3. Jumlah Pesanan & Data Diri Pengunjung</h2>
            <p className="text-xs text-stone-500 mt-1">
              Lengkapi jumlah tiket dan identitas pengunjung. Kamu bisa menyamakan jumlah tiket sekaligus seluruh data diri dari destinasi urutan paling atas.
            </p>
          </div>

          {orderedFlatDestinations.map((item, idx) => {
            const destVisitors = visitors[item.destinationId] || [];
            const topDest = orderedFlatDestinations[0];

            return (
              <div key={item.destinationId} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                  <div>
                    <span className="text-xs text-emerald-800 font-medium">
                      Hari ke-{item.dayNumber} ({item.date}) · {formatRupiah(item.unitPrice)}/tiket
                    </span>
                    <h3 className="font-semibold text-stone-900">{item.destinationName}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-stone-400" />
                    <span className="text-xs text-stone-600">Jumlah Tiket:</span>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={item.ticketCount}
                      onChange={(e) => {
                        setSameAsFirstChecked((prev) => ({ ...prev, [item.destinationId]: false }));
                        handleTicketChange(item.destinationId, e.target.value);
                      }}
                      className="w-16 px-2.5 py-1 rounded-lg border border-stone-300 text-xs text-center"
                    />
                  </div>
                </div>

                {idx > 0 && topDest && (
                  <label className="inline-flex items-center gap-2 text-xs text-emerald-900 font-medium cursor-pointer bg-emerald-50/70 px-3 py-2 rounded-lg">
                    <input
                      type="checkbox"
                      checked={Boolean(sameAsFirstChecked[item.destinationId])}
                      onChange={(e) =>
                        handleToggleCopyFromTop(item.destinationId, topDest.destinationId, e.target.checked)
                      }
                    />
                    <CopyCheck className="w-3.5 h-3.5" />
                    Samakan jumlah tiket & data diri pengunjung dari {topDest.destinationName}
                  </label>
                )}

                <div className="space-y-2.5">
                  {destVisitors.map((vis, vIdx) => (
                    <div key={vIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder={`Nama Lengkap Pengunjung #${vIdx + 1}`}
                        value={vis.fullName}
                        onChange={(e) => {
                          setSameAsFirstChecked((prev) => ({ ...prev, [item.destinationId]: false }));
                          const updated = [...destVisitors];
                          updated[vIdx] = { ...updated[vIdx], fullName: e.target.value };
                          setVisitors({ ...visitors, [item.destinationId]: updated });
                        }}
                        className="px-3 py-2 rounded-xl border border-stone-200 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="NIK / Nomor Identitas"
                        value={vis.idNumber}
                        onChange={(e) => {
                          setSameAsFirstChecked((prev) => ({ ...prev, [item.destinationId]: false }));
                          const updated = [...destVisitors];
                          updated[vIdx] = { ...updated[vIdx], idNumber: e.target.value };
                          setVisitors({ ...visitors, [item.destinationId]: updated });
                        }}
                        className="px-3 py-2 rounded-xl border border-stone-200 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="flex justify-between">
            <button onClick={() => setStep(2)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 text-sm">
              <ChevronLeft className="w-4 h-4" /> Kembali
            </button>
            <button
              onClick={() => setStep(4)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium"
            >
              Lanjut Titik Jemput & Checkout <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-5">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-800" />
                <h2 className="text-base font-semibold text-stone-900">Titik Penjemputan Wisatawan</h2>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-stone-600 block mb-1">Nama Hotel / Stasiun / Alamat Lengkap *</label>
                  <input
                    type="text"
                    placeholder="Contoh: Hotel Tentrem Yogyakarta / Stasiun Tugu"
                    value={pickup.hotelOrPlace}
                    onChange={(e) => setPickup({ ...pickup, hotelOrPlace: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-stone-600 block mb-1">Patokan Lokasi *</label>
                  <input
                    type="text"
                    placeholder="Contoh: Lobi utama dekat resepsionis"
                    value={pickup.landmark}
                    onChange={(e) => setPickup({ ...pickup, landmark: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-stone-600 block mb-1">Nomor Telepon / WhatsApp Aktif *</label>
                  <input
                    type="tel"
                    placeholder="0812xxxxxxxx"
                    value={pickup.phone}
                    onChange={(e) => setPickup({ ...pickup, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-800" />
                <h2 className="text-base font-semibold text-stone-900">Metode Pembayaran</h2>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {['QRIS', 'Virtual Account BCA', 'Transfer Mandiri'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`p-3 rounded-xl border text-xs font-medium text-left transition ${
                      paymentMethod === method
                        ? 'border-emerald-800 bg-emerald-50/60 text-emerald-950'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 sticky top-24">
              <h3 className="font-semibold text-stone-900">Ringkasan & Rincian Biaya</h3>

              <div className="space-y-2 text-xs border-b border-stone-100 pb-3">
                {orderedFlatDestinations.map((item) => (
                  <div key={item.destinationId} className="flex justify-between gap-2">
                    <span className="text-stone-600">
                      H{item.dayNumber} · {item.destinationName} ({item.ticketCount}x)
                    </span>
                    <span className="font-medium text-stone-900">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))}

                {/* Rincian Tarif Transportasi Per Hari Berdasarkan Rute Zona */}
                {dayGroups.map((group, idx) => {
                  const zoneLabel =
                    group.length === 2
                      ? `Zona ${group[0].zone} → ${group[1].zone}`
                      : `Zona ${group[0].zone}`;
                  return (
                    <div key={idx} className="flex justify-between gap-2 pt-1 text-stone-600">
                      <span>Transport H{idx + 1} ({zoneLabel})</span>
                      <span className="font-medium text-stone-900">{formatRupiah(getDayTransportFee(group))}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-stone-700">Total Pembayaran</span>
                <span className="text-lg font-bold text-emerald-900">{formatRupiah(grandTotal)}</span>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF9F6] text-[11px] text-stone-600 space-y-1.5">
                <p className="font-semibold text-stone-800">Syarat & Ketentuan Mitra:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Driver standby 15 menit sebelum jam penjemputan pertama.</li>
                  <li>Tiket masuk yang sudah diterbitkan tidak dapat di-refund H-1.</li>
                </ul>
              </div>

              <label className="flex items-start gap-2 text-xs text-stone-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-900"
                />
                <span>Saya menyetujui jadwal kunjungan dan syarat ketentuan mitra Kelana Jogja.</span>
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setStep(3)}
                  className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-medium"
                >
                  Kembali
                </button>
                <button
                  disabled={!pickup.hotelOrPlace || !pickup.landmark || !pickup.phone || !agreedTerms}
                  onClick={handleConfirmCheckout}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-40"
                >
                  <CheckCircle2 className="w-4 h-4" /> Bayar & Terbitkan Pesanan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}