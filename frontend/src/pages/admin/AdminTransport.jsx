import { useState } from 'react';
import { Car, Check } from 'lucide-react';
import { useTravel } from '../../context/TravelContext';

const ZONES = ['UTARA', 'TIMUR', 'PUSAT', 'SELATAN'];

const ZONE_LABELS = {
  UTARA: 'Zona Utara (Sleman/Magelang)',
  TIMUR: 'Zona Timur (Prambanan)',
  PUSAT: 'Zona Pusat (Kota Jogja)',
  SELATAN: 'Zona Selatan (Bantul/Gunungkidul)'
};

export default function AdminTransport() {
  const { transportRates, setTransportRates } = useTravel();
  const [matrix, setMatrix] = useState(transportRates.zoneMatrix || {});
  const [saved, setSaved] = useState(false);

  const handleRateChange = (fromZone, toZone, value) => {
    const num = Number(value) || 0;
    // Simetris dua arah (Zona A -> Zona B dan Zona B -> Zona A)
    setMatrix((prev) => ({
      ...prev,
      [`${fromZone}-${toZone}`]: num,
      [`${toZone}-${fromZone}`]: num
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setTransportRates({
      ...transportRates,
      zoneMatrix: matrix
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Pengaturan Tarif Transportasi Berbasis Zona</h1>
        <p className="text-xs text-stone-500">
          Tentukan tarif harian kendaraan & driver berdasarkan perpindahan antar 4 zona wisata Yogyakarta.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4" /> Matriks tarif transportasi antar zona berhasil disimpan!
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 text-xs">
        <div className="flex items-center gap-2 font-semibold text-sm text-stone-900">
          <Car className="w-4 h-4 text-emerald-800" /> Matriks Tarif Transportasi & Driver per Hari (Rp)
        </div>
        <p className="text-stone-500">
          Jika dalam 1 hari pembeli mengunjungi 1 destinasi (misal di Zona Utara), tarif yang berlaku adalah kolom <strong>UTARA → UTARA</strong>. Jika menggabungkan 2 destinasi berbeda zona (misal Utara ke Selatan), tarif yang berlaku adalah <strong>UTARA → SELATAN</strong>.
        </p>

        <div className="overflow-x-auto border border-stone-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="p-3 font-semibold">Dari Zona \ Ke Zona</th>
                {ZONES.map((z) => (
                  <th key={z} className="p-3 font-semibold text-center">
                    {z}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ZONES.map((fromZone) => (
                <tr key={fromZone}>
                  <td className="p-3 font-medium text-stone-800 whitespace-nowrap">
                    {ZONE_LABELS[fromZone]}
                  </td>
                  {ZONES.map((toZone) => {
                    const key = `${fromZone}-${toZone}`;
                    return (
                      <td key={toZone} className="p-2.5">
                        <input
                          type="number"
                          min="0"
                          step="5000"
                          value={matrix[key] ?? 250000}
                          onChange={(e) => handleRateChange(fromZone, toZone, e.target.value)}
                          className="w-28 px-2.5 py-1.5 rounded-lg border border-stone-200 text-right font-medium text-stone-900 focus:border-emerald-800 focus:outline-none"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-900 text-white font-medium hover:bg-emerald-800 transition"
        >
          Simpan Tarif Zona Transportasi
        </button>
      </form>
    </div>
  );
}