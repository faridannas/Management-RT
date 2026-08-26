import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../lib/axios';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from '../../lib/constants';

export default function ExpenseFormPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    category: EXPENSE_CATEGORIES.LAIN_LAIN,
    description: '',
  });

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
      await api.post('/expenses', formData);
      navigate('/expenses', { state: { success: 'Pengeluaran berhasil dicatat' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan catatan pengeluaran');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-xl hover:bg-slate-200/50 text-slate-600 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Catat Pengeluaran RT</h2>
          <p className="text-slate-500 mt-1">Masukkan rincian pengeluaran kas RT</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 overflow-hidden hover:shadow-lg transition-shadow">
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          
          <Input
            label="Judul / Nama Pengeluaran"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Contoh: Beli Token Listrik Pos"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Kategori</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {Object.entries(EXPENSE_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            
            <Input
              type="date"
              label="Tanggal Pengeluaran"
              name="expense_date"
              value={formData.expense_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nominal (Rp)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">Rp</span>
              <Input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                min="0"
                required
                className="pl-12"
                placeholder="100000"
              />
            </div>
          </div>

          <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Deskripsi / Rincian</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full p-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Jelaskan secara singkat rincian pengeluaran ini..."
            ></textarea>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Batal
            </Button>
            <Button type="submit" isLoading={loading}>
              Simpan Pengeluaran
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
