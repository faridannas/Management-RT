import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function PaymentFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialHouseId = searchParams.get('house_id') || '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [houses, setHouses] = useState([]);
  const [formData, setFormData] = useState({
    house_id: initialHouseId,
    fee_type: 'satpam',
    payment_date: new Date().toISOString().split('T')[0],
    period_month: new Date().getMonth() + 1,
    period_year: new Date().getFullYear(),
    period_months: 1, // untuk advanced payment kebersihan
    notes: '',
  });

  useEffect(() => {
    const fetchHouses = async () => {
      try {
        // Ambil data rumah yang saat ini dihuni
        const response = await api.get('/houses');
        const occupiedHouses = response.data.filter(h => h.status === 'dihuni' && h.active_occupancy);
        setHouses(occupiedHouses);
      } catch (err) {
        console.error('Failed to fetch houses', err);
      }
    };
    fetchHouses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/payments', formData);
      navigate('/payments', { state: { success: 'Pembayaran berhasil dicatat' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan transaksi pembayaran');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const amountPerMonth = formData.fee_type === 'satpam' ? 100000 : 15000;
  const totalAmount = formData.fee_type === 'kebersihan' && formData.period_months > 1
    ? amountPerMonth * formData.period_months
    : amountPerMonth;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-xl hover:bg-slate-200/50 text-slate-600 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Catat Pembayaran Baru</h2>
          <p className="text-slate-500 mt-1">Masukkan transaksi iuran bulanan warga</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          
          <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Pilih Rumah & Warga (Hanya Rumah Dihuni)</label>
            <select
              name="house_id"
              value={formData.house_id}
              onChange={handleChange}
              required
              className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="" disabled>-- Pilih Rumah --</option>
              {houses.map(h => (
                <option key={h.id} value={h.id}>
                  {h.house_number} - {h.active_occupancy?.resident?.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Jenis Iuran</label>
              <select
                name="fee_type"
                value={formData.fee_type}
                onChange={handleChange}
                required
                className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="satpam">Iuran Satpam (Rp 100.000)</option>
                <option value="kebersihan">Iuran Kebersihan (Rp 15.000)</option>
              </select>
            </div>
            
            <Input
              type="date"
              label="Tanggal Pembayaran"
              name="payment_date"
              value={formData.payment_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 bg-slate-50 rounded-xl border border-slate-100">
            {formData.fee_type === 'satpam' ? (
              <>
                <div className="w-full">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Periode Bulan</label>
                  <select
                    name="period_month"
                    value={formData.period_month}
                    onChange={handleChange}
                    className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i+1} value={i+1}>Bulan {i+1}</option>
                    ))}
                  </select>
                </div>
                <Input
                  type="number"
                  label="Periode Tahun"
                  name="period_year"
                  value={formData.period_year}
                  onChange={handleChange}
                  min="2000"
                  required
                />
              </>
            ) : (
              <>
                <div className="w-full">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Mulai Bulan (Advance)</label>
                  <div className="flex gap-2">
                    <select
                      name="period_month"
                      value={formData.period_month}
                      onChange={handleChange}
                      className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      {Array.from({ length: 12 }).map((_, i) => (
                        <option key={i+1} value={i+1}>Bulan {i+1}</option>
                      ))}
                    </select>
                    <Input
                      type="number"
                      name="period_year"
                      value={formData.period_year}
                      onChange={handleChange}
                      min="2000"
                      className="w-24"
                      required
                    />
                  </div>
                </div>
                <div className="w-full">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Bayar Berapa Bulan?</label>
                  <select
                    name="period_months"
                    value={formData.period_months}
                    onChange={handleChange}
                    className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i+1} value={i+1}>{i+1} Bulan</option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
          
          <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Keterangan / Catatan (Opsional)</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              className="w-full p-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Misal: Pembayaran titip via transfer"
            ></textarea>
          </div>

          <div className="pt-4 flex flex-col-reverse sm:flex-row justify-between items-center gap-4 border-t border-slate-100">
            <div className="flex items-center gap-3 text-lg">
              <span className="text-slate-500">Total Tagihan:</span>
              <span className="font-bold text-slate-900 text-2xl">Rp {totalAmount.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <Button type="button" variant="secondary" onClick={() => navigate(-1)} className="w-full sm:w-auto">
                Batal
              </Button>
              <Button type="submit" isLoading={loading} className="w-full sm:w-auto">
                Simpan Pembayaran
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
