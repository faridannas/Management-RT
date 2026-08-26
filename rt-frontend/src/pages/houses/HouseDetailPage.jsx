import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Home, UserCheck, UserMinus, FileText, CheckCircle2 } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { HOUSE_STATUSES } from '../../lib/constants';
import Toast from '../../components/ui/Toast';

export default function HouseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [availableResidents, setAvailableResidents] = useState([]);
  
  // Assign form state
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedResident, setSelectedResident] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchHouseData = async () => {
    try {
      const response = await api.get(`/houses/${id}/history`);
      setHouse(response.data);
    } catch (err) {
      setError('Gagal memuat detail rumah');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableResidents = async () => {
    try {
      const response = await api.get('/residents');
      // Ideally this should be filtered on backend, but doing simple filter here
      // Find residents who don't have an active occupancy in any house
      // For simplicity, we just show all residents in this demo
      setAvailableResidents(response.data);
    } catch (err) {
      console.error('Failed to fetch residents', err);
    }
  };

  useEffect(() => {
    fetchHouseData();
  }, [id]);

  const handleOccupy = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post(`/houses/${id}/occupy`, {
        resident_id: selectedResident,
        start_date: startDate,
      });
      setIsAssigning(false);
      setToast('Penghuni berhasil ditetapkan');
      fetchHouseData();
    } catch (err) {
      setToast(err.response?.data?.message || 'Gagal menetapkan penghuni');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVacate = async () => {
    if (!confirm('Anda yakin ingin mengosongkan rumah ini?')) return;
    setActionLoading(true);
    try {
      await api.post(`/houses/${id}/vacate`);
      setToast('Rumah berhasil dikosongkan');
      fetchHouseData();
    } catch {
      setToast('Gagal mengosongkan rumah');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-slate-500">Memuat data...</div>;
  if (error) return <div className="py-12 text-center text-red-500">{error}</div>;
  if (!house) return <div className="py-12 text-center text-slate-500">Rumah tidak ditemukan</div>;

  const isOccupied = house.status === HOUSE_STATUSES.DIHUNI;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/houses')} className="p-2 -ml-2 rounded-xl hover:bg-slate-200/50 text-slate-600 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              Rumah {house.house_number}
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isOccupied ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
              }`}>
                {isOccupied ? 'Dihuni' : 'Kosong'}
              </span>
            </h2>
          </div>
        </div>
        
        <div className="flex gap-3">
          {isOccupied ? (
            <Button variant="danger" onClick={handleVacate} isLoading={actionLoading} className="gap-2">
              <UserMinus size={18} />
              Kosongkan Rumah
            </Button>
          ) : (
            <Button onClick={() => {
              setIsAssigning(!isAssigning);
              if (!availableResidents.length) fetchAvailableResidents();
            }} className="gap-2">
              <UserCheck size={18} />
              Tetapkan Penghuni
            </Button>
          )}
        </div>
      </div>

      {isAssigning && !isOccupied && (
        <div className="bg-primary-50 rounded-2xl p-6 border border-primary-200/80 shadow-md">
          <h3 className="font-semibold text-primary-900 mb-4">Tetapkan Penghuni Baru</h3>
          <form onSubmit={handleOccupy} className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="w-full sm:w-1/2">
              <label className="block text-sm font-medium text-primary-900 mb-1.5">Pilih Warga</label>
              <select
                required
                value={selectedResident}
                onChange={(e) => setSelectedResident(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-primary-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="" disabled>-- Pilih Warga --</option>
                {availableResidents.map(r => (
                  <option key={r.id} value={r.id}>{r.full_name} ({r.phone_number})</option>
                ))}
              </select>
            </div>
            <div className="w-full sm:w-1/3">
              <Input
                type="date"
                label="Tanggal Mulai Menempati"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsAssigning(false)}>Batal</Button>
              <Button type="submit" isLoading={actionLoading}>Simpan</Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Histori Penghuni */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
          <div className="p-5 border-b border-slate-200/80 bg-slate-100/80 flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <Home size={18} className="text-slate-500" />
              Histori Penghuni
            </h3>
          </div>
          <div className="p-0">
            {(!house.occupancies || house.occupancies.length === 0) ? (
              <div className="p-8 text-center text-slate-500">Belum ada histori penghuni</div>
            ) : (
              <ul className="divide-y divide-slate-200">
                {house.occupancies.sort((a, b) => new Date(b.start_date) - new Date(a.start_date)).map((occ) => (
                  <li key={occ.id} className="p-4 hover:bg-slate-50/50 transition-colors flex items-start gap-4">
                    <div className={`mt-1 p-2 rounded-full ${occ.is_active ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                      {occ.is_active ? <CheckCircle2 size={16} /> : <Home size={16} />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">
                        <Link to={`/residents/${occ.resident_id}`} className="hover:text-primary-600 transition-colors">
                          {occ.resident?.full_name}
                        </Link>
                      </p>
                      <p className="text-sm text-slate-500">
                        {new Date(occ.start_date).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })} 
                        {' - '} 
                        {occ.end_date ? new Date(occ.end_date).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : 'Sekarang'}
                      </p>
                    </div>
                    {occ.is_active && (
                      <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                        Aktif
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Histori Pembayaran */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
          <div className="p-5 border-b border-slate-200/80 bg-slate-100/80 flex justify-between items-center">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <FileText size={18} className="text-slate-500" />
              Histori Tagihan & Pembayaran
            </h3>
            <Link to={`/payments/new?house_id=${house.id}`}>
              <Button size="sm" variant="secondary" className="h-8">Bayar Iuran</Button>
            </Link>
          </div>
          <div className="p-0 max-h-96 overflow-y-auto">
            {(!house.payments || house.payments.length === 0) ? (
              <div className="p-8 text-center text-slate-500">Belum ada transaksi pembayaran</div>
            ) : (
              <ul className="divide-y divide-slate-200">
                {house.payments.sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date)).map((payment) => (
                  <li key={payment.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium mr-2 ${
                          payment.fee_type === 'satpam' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {payment.fee_type === 'satpam' ? 'Satpam' : 'Kebersihan'}
                        </span>
                        <span className="font-medium text-slate-900">
                          Periode {payment.period_month}/{payment.period_year}
                        </span>
                      </div>
                      <span className="font-bold text-slate-900">Rp {parseInt(payment.amount).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm text-slate-500 mt-2">
                      <span>{new Date(payment.payment_date).toLocaleDateString('id-ID')}</span>
                      <span>Oleh: {payment.resident?.full_name}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
