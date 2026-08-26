import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus, Search, Eye, Edit2 } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { RESIDENT_TYPES } from '../../lib/constants';
import Toast from '../../components/ui/Toast';

export default function ResidentListPage() {
  const location = useLocation();
  const [residents, setResidents] = useState([]);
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
    const fetchResidents = async () => {
      setLoading(true);
      try {
        const response = await api.get('/residents');
        setResidents(response.data);
      } catch (error) {
        console.error('Failed to fetch residents', error);
      } finally {
        setLoading(false);
      }
    };
    fetchResidents();
  }, [refreshKey]);

  const filteredResidents = residents.filter(r => 
    r.full_name.toLowerCase().includes(search.toLowerCase()) || 
    r.phone_number.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Daftar Penghuni</h2>
          <p className="text-slate-500 mt-1">Kelola data warga tetap dan kontrak</p>
        </div>
        <Link to="/residents/new">
          <Button className="gap-2">
            <Plus size={18} />
            Tambah Penghuni
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
        <div className="p-4 border-b border-slate-200/80 bg-slate-50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <Input 
              placeholder="Cari nama atau nomor telepon..." 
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
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">No. HP</th>
                <th className="px-6 py-4">Status Nikah</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    Memuat data...
                  </td>
                </tr>
              ) : filteredResidents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    Tidak ada data penghuni
                  </td>
                </tr>
              ) : (
                filteredResidents.map((resident) => (
                  <tr key={resident.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {resident.full_name}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        resident.resident_type === RESIDENT_TYPES.TETAP 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {resident.resident_type === RESIDENT_TYPES.TETAP ? 'Warga Tetap' : 'Kontrak'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {resident.phone_number}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {resident.is_married ? 'Menikah' : 'Belum Menikah'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link to={`/residents/${resident.id}`}>
                          <Button variant="ghost" size="sm" className="h-8 px-2 text-primary-600 hover:text-primary-700">
                            <Eye size={18} />
                          </Button>
                        </Link>
                        <Link to={`/residents/${resident.id}/edit`}>
                          <Button variant="ghost" size="sm" className="h-8 px-2 text-slate-600">
                            <Edit2 size={18} />
                          </Button>
                        </Link>
                      </div>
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
