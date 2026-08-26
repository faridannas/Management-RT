import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus, Search, FileText } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import Toast from '../../components/ui/Toast';

export default function PaymentListPage() {
  const location = useLocation();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(location.state?.success || null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (location.state?.success) {
      window.history.replaceState({}, '');
      setRefreshKey(k => k + 1);
    }
  }, []);

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      try {
        const response = await api.get('/payments');
        setPayments(response.data);
      } catch (error) {
        console.error('Failed to fetch payments', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [refreshKey]);

  const filteredPayments = payments.filter(p => 
    p.resident?.full_name.toLowerCase().includes(search.toLowerCase()) || 
    p.house?.house_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Transaksi Iuran</h2>
          <p className="text-slate-500 mt-1">Kelola pembayaran iuran Satpam dan Kebersihan</p>
        </div>
        <Link to="/payments/new">
          <Button className="gap-2">
            <Plus size={18} />
            Catat Pembayaran Baru
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
        <div className="p-4 border-b border-slate-200/80 bg-slate-50 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input 
              placeholder="Cari nama warga atau nomor rumah..." 
              className="pl-10 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100/80 border-b border-slate-200/80 text-slate-600 font-medium">
              <tr>
                <th className="px-6 py-4">Tanggal & Ref</th>
                <th className="px-6 py-4">Warga / Rumah</th>
                <th className="px-6 py-4">Jenis Iuran</th>
                <th className="px-6 py-4">Periode</th>
                <th className="px-6 py-4 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center flex flex-col items-center justify-center text-slate-500">
                    <FileText size={32} className="mb-2 text-slate-300" />
                    Belum ada transaksi pembayaran
                  </td>
                </tr>
              ) : (
                filteredPayments.sort((a, b) => b.id - a.id).map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">
                        {new Date(payment.payment_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">INV-{payment.id.toString().padStart(5, '0')}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{payment.resident?.full_name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">Rumah: {payment.house?.house_number}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${
                        payment.fee_type === 'satpam' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {payment.fee_type === 'satpam' ? 'Iuran Satpam' : 'Iuran Kebersihan'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-medium">
                      Bulan {payment.period_month} / {payment.period_year}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      Rp {parseInt(payment.amount).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
