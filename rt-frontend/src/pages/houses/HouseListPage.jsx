import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Users, ArrowRight } from 'lucide-react';
import api from '../../lib/axios';
import { HOUSE_STATUSES } from '../../lib/constants';

export default function HouseListPage() {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHouses = async () => {
      try {
        const response = await api.get('/houses');
        setHouses(response.data);
      } catch (error) {
        console.error('Failed to fetch houses', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHouses();
  }, []);

  if (loading) return <div className="py-12 text-center text-slate-500">Memuat data rumah...</div>;

  const occupiedCount = houses.filter(h => h.status === HOUSE_STATUSES.DIHUNI).length;
  const vacantCount = houses.filter(h => h.status === HOUSE_STATUSES.TIDAK_DIHUNI).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Data Rumah</h2>
          <p className="text-slate-500 mt-1">Kelola 20 unit rumah di perumahan</p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white px-4 py-2 rounded-xl shadow-md border border-slate-200/80 flex items-center gap-3 hover:shadow-lg transition-shadow">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-sm font-medium text-slate-700">Dihuni: {occupiedCount}</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl shadow-md border border-slate-200/80 flex items-center gap-3 hover:shadow-lg transition-shadow">
            <div className="w-2 h-2 rounded-full bg-slate-300"></div>
            <span className="text-sm font-medium text-slate-700">Kosong: {vacantCount}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {houses.map((house) => (
          <Link key={house.id} to={`/houses/${house.id}`} className="group block">
            <div className={`bg-white rounded-2xl shadow-md border overflow-hidden h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
              house.status === HOUSE_STATUSES.DIHUNI 
                ? 'border-emerald-200/80 hover:border-emerald-300' 
                : 'border-slate-200/80 hover:border-primary-300'
            }`}>
              <div className={`p-4 border-b flex justify-between items-center ${
                house.status === HOUSE_STATUSES.DIHUNI ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-100'
              }`}>
                <h3 className="text-xl font-bold text-slate-800 tracking-tight">{house.house_number}</h3>
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  house.status === HOUSE_STATUSES.DIHUNI 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {house.status === HOUSE_STATUSES.DIHUNI ? 'Dihuni' : 'Kosong'}
                </span>
              </div>
              
              <div className="p-4 flex flex-col justify-between">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 p-2 rounded-lg shrink-0 ${
                    house.status === HOUSE_STATUSES.DIHUNI ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {house.status === HOUSE_STATUSES.DIHUNI ? <Users size={18} /> : <Home size={18} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Penghuni Aktif</p>
                    <p className={`font-medium truncate ${
                      house.status === HOUSE_STATUSES.DIHUNI ? 'text-slate-900' : 'text-slate-400 italic'
                    }`}>
                      {house.status === HOUSE_STATUSES.DIHUNI && house.active_occupancy 
                        ? house.active_occupancy.resident.full_name 
                        : '-'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-end text-sm text-primary-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Detail <ArrowRight size={16} className="ml-1" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
