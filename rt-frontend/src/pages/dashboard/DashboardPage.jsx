import { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { Users, Home, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import api from '../../lib/axios';
import { useAuth } from '../../contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summaryData, setSummaryData] = useState([]);
  const [stats, setStats] = useState({
    totalResidents: 0,
    occupiedHouses: 0,
    currentMonthIncome: 0,
    currentMonthExpense: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [reportsRes, residentsRes, housesRes] = await Promise.all([
          api.get('/reports/summary'),
          api.get('/residents'),
          api.get('/houses'),
        ]);
        
        const summary = reportsRes.data.reverse(); // Reverse so older month is left
        setSummaryData(summary);

        const currentMonthData = summary[summary.length - 1] || { income: 0, expense: 0 };
        
        setStats({
          totalResidents: residentsRes.data.length,
          occupiedHouses: housesRes.data.filter(h => h.status === 'dihuni').length,
          currentMonthIncome: currentMonthData.income,
          currentMonthExpense: currentMonthData.expense,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (loading) return <div className="py-12 text-center text-slate-500">Memuat dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Selamat Datang, {user?.name}!</h2>
          <p className="text-slate-500 mt-1">Berikut ringkasan data Sistem Administrasi RT hari ini.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/80 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Total Warga Terdaftar</p>
              <h3 className="text-2xl font-bold text-slate-800">{stats.totalResidents}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/80 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Home size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Rumah Dihuni</p>
              <h3 className="text-2xl font-bold text-slate-800">{stats.occupiedHouses} <span className="text-sm font-normal text-slate-400">/ 20</span></h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/80 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <ArrowUpRight size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Pemasukan Bulan Ini</p>
              <h3 className="text-xl font-bold text-slate-800">Rp {stats.currentMonthIncome.toLocaleString('id-ID')}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200/80 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <ArrowDownRight size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Pengeluaran Bulan Ini</p>
              <h3 className="text-xl font-bold text-slate-800">Rp {stats.currentMonthExpense.toLocaleString('id-ID')}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart Arus Kas */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity size={20} className="text-primary-500" />
            Arus Kas 6 Bulan Terakhir
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryData.slice(-6)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="period" tick={{fontSize: 12, fill: '#64748b'}} tickLine={false} axisLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} tickLine={false} axisLine={false} tickFormatter={(value) => `Rp${value/1000}k`} />
                <Tooltip cursor={{fill: '#f8fafc'}} formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                <Legend iconType="circle" />
                <Bar dataKey="income" name="Pemasukan" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart Saldo Kas */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity size={20} className="text-blue-500" />
            Tren Saldo Kas (Kumulatif)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summaryData.slice(-6)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="period" tick={{fontSize: 12, fill: '#64748b'}} tickLine={false} axisLine={false} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} tickLine={false} axisLine={false} tickFormatter={(value) => `Rp${value/1000}k`} />
                <Tooltip formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="balance" name="Saldo Kas" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
