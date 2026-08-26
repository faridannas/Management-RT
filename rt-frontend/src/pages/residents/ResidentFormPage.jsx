import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, FileImage } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { RESIDENT_TYPES } from '../../lib/constants';

export default function ResidentFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(isEdit);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    resident_type: RESIDENT_TYPES.TETAP,
    is_married: false,
  });
  
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (isEdit) {
      const fetchResident = async () => {
        try {
          const response = await api.get(`/residents/${id}`);
          const res = response.data;
          setFormData({
            full_name: res.full_name,
            phone_number: res.phone_number,
            resident_type: res.resident_type,
            is_married: res.is_married,
          });
          if (res.ktp_image_path) {
            setPreview(`http://localhost:8000/api/residents/${id}/ktp`);
          }
        } catch (err) {
          setError('Gagal memuat data penghuni');
          console.error(err);
        } finally {
          setInitLoading(false);
        }
      };
      fetchResident();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 2 * 1024 * 1024) {
        setError('Ukuran file maksimal 2MB');
        return;
      }
      setFile(selectedFile);
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key] === true ? 1 : formData[key] === false ? 0 : formData[key]);
      });
      
      if (file) {
        data.append('ktp_image', file);
      }
      
      // In Laravel, PUT requests with multipart/form-data need method spoofing
      if (isEdit) {
        data.append('_method', 'PUT');
        await api.post(`/residents/${id}`, data, {
          headers: { 'Content-Type': undefined }
        });
      } else {
        if (!file) throw new Error("Foto KTP wajib diupload");
        await api.post('/residents', data, {
          headers: { 'Content-Type': undefined }
        });
      }

      navigate('/residents', { state: { success: isEdit ? 'Data penghuni berhasil diperbarui' : 'Penghuni berhasil ditambahkan' } });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Terjadi kesalahan saat menyimpan data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (initLoading) return <div className="py-8 text-center text-slate-500">Memuat form...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-xl hover:bg-slate-200/50 text-slate-600 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Penghuni' : 'Tambah Penghuni Baru'}</h2>
          <p className="text-slate-500 mt-1">Lengkapi data pribadi dan upload KTP</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
          
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              Informasi Pribadi
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Nama Lengkap"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
                placeholder="Sesuai KTP"
              />
              <Input
                label="Nomor HP/WA"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                required
                placeholder="081234567890"
              />
              
              <div className="w-full">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Status Hunian</label>
                <select
                  name="resident_type"
                  value={formData.resident_type}
                  onChange={handleChange}
                  className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow"
                >
                  <option value={RESIDENT_TYPES.TETAP}>Warga Tetap</option>
                  <option value={RESIDENT_TYPES.KONTRAK}>Kontrak / Kos</option>
                </select>
              </div>

              <div className="w-full flex items-center h-full pt-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_married"
                    checked={formData.is_married}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-slate-700 font-medium">Sudah Menikah</span>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              Dokumen Identitas
            </h3>
            
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-full md:w-1/2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Foto KTP {isEdit ? '(Opsional)' : '*'}
                </label>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleFileChange}
                />
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-300 hover:border-primary-500 hover:bg-primary-50 transition-colors rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer text-center group h-48"
                >
                  <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Upload size={24} />
                  </div>
                  <p className="font-medium text-slate-700">Klik untuk upload KTP</p>
                  <p className="text-xs text-slate-500 mt-1">Format: JPG, PNG (Max 2MB)</p>
                </div>
              </div>
              
              <div className="w-full md:w-1/2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Preview Dokumen</label>
                <div className="w-full h-48 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden relative">
                  {preview ? (
                    <img src={preview} alt="Preview KTP" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-slate-400 flex flex-col items-center">
                      <FileImage size={32} className="mb-2 opacity-50" />
                      <span className="text-sm">Belum ada dokumen terpilih</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="secondary" onClick={() => navigate('/residents')}>
              Batal
            </Button>
            <Button type="submit" isLoading={loading}>
              Simpan Data Penghuni
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
