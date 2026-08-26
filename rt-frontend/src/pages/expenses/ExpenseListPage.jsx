import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus, Search, Wallet } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { EXPENSE_CATEGORY_LABELS } from '../../lib/constants';
import Toast from '../../components/ui/Toast';

export default function ExpenseListPage() {
  const location = useLocation();
  const [expenses, setExpenses] = useState([]);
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
    const fetchExpenses = async () => {
      setLoading(true);
      try {
        const response = await api.get('/expenses');
        setExpenses(response.data);
      } catch (error) {
        console.error('Failed to fetch expenses', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, [refreshKey]);

  const filteredExpenses = expenses.filter(e => 
    e.title.toLowerCase().includes(search.toLowerCase()) || 
    EXPENSE_CATEGORY_LABELS[e.category]?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Pengeluaran RT</h2>
          <p className="text-slate-500 mt-1">Catat dan pantau pengeluaran operasional perumahan</p>
        </div>
        <Link to="/expenses/new">
          <Button className="gap-2">
            <Plus size={18} />
            Catat Pengeluaran
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
        <div className="p-4 border-b border-slate-200/80 bg-slate-50 flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input 
              placeholder="Cari judul atau kategori pengeluaran..." 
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
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Judul Pengeluaran</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Dicatat Oleh</th>
                <th className="px-6 py-4 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    Memuat data pengeluaran...
                  </td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center flex flex-col items-center justify-center text-slate-500">
                    <Wallet size={32} className="mb-2 text-slate-300" />
                    Belum ada catatan pengeluaran
                  </td>
                </tr>
              ) : (
                filteredExpenses.sort((a, b) => new Date(b.expense_date) - new Date(a.expense_date)).map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {new Date(expense.expense_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{expense.title}</div>
                      {expense.description && (
                        <div className="text-xs text-slate-500 mt-1 truncate max-w-xs">{expense.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {EXPENSE_CATEGORY_LABELS[expense.category] || expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {expense.user?.name}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-red-600">
                      - Rp {parseInt(expense.amount).toLocaleString('id-ID')}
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
