import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Phone, MapPin, Heart, Calendar, Edit2, Shield } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { RESIDENT_TYPES } from '../../lib/constants';

export default function ResidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resident, setResident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResident = async () => {
      try {
        const response = await api.get(`/residents/${id}`);
        setResident(response.data);
      } catch (err) {
        setError('Gagal memuat detail penghuni');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResident();
  }, [id]);

  if (loading) return <div className="py-12 text-center text-slate-500">Memuat data...</div>;
  if (error) return <div className="py-12 text-center text-red-500">{error}</div>;
  if (!resident) return <div className="py-12 text-center text-slate-500">Penghuni tidak ditemukan</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/residents')} className="p-2 -ml-2 rounded-xl hover:bg-slate-200/50 text-slate-600 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Detail Penghuni</h2>
            <p className="text-slate-500 mt-1">Informasi lengkap warga</p>
          </div>
        </div>
        <Link to={`/residents/${resident.id}/edit`}>
          <Button variant="secondary" className="gap-2">
            <Edit2 size={16} />
            Edit Data
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Kolom Info Kiri */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6 md:p-8 flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                <User size={40} />
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-slate-900 truncate">{resident.full_name}</h3>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
                    resident.resident_type === RESIDENT_TYPES.TETAP 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {resident.resident_type === RESIDENT_TYPES.TETAP ? 'Warga Tetap' : 'Kontrak / Kos'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      <Phone size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-400">Nomor Handphone</p>
                      <p className="font-medium text-slate-900">{resident.phone_number}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      <Heart size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-400">Status Pernikahan</p>
                      <p className="font-medium text-slate-900">{resident.is_married ? 'Menikah' : 'Belum Menikah'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-400">Terdaftar Sejak</p>
                      <p className="font-medium text-slate-900">{new Date(resident.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Card untuk melihat rumah yg dihuni (nanti disambung jika di-expand relasinya) */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4 border-b border-slate-200/80 pb-3">
              <MapPin size={20} className="text-primary-500" />
              Informasi Hunian
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center text-slate-500">
              Coming soon
            </div>
          </div>
        </div>
        
        {/* Kolom KTP Kanan */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-5 border-b border-slate-200/80 bg-slate-100/80 flex items-center gap-2">
              <Shield size={18} className="text-slate-400" />
              <h3 className="font-semibold text-slate-800">Dokumen KTP</h3>
            </div>
            <div className="p-4">
              {resident.ktp_image_path ? (
                <div className="aspect-[1.6/1] bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                  <img 
                    src={`http://localhost:8000/api/residents/${resident.id}/ktp`} 
                    alt={`KTP ${resident.full_name}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[1.6/1] bg-slate-50 rounded-xl flex items-center justify-center border border-dashed border-slate-300 text-slate-400">
                  Belum ada KTP
                </div>
              )}
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
