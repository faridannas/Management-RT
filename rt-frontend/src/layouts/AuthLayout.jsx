import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading...</div>;

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600 text-white font-bold text-2xl shadow-lg shadow-primary-500/30 mb-4">
            RT
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sistem Administrasi RT</h1>
          <p className="text-slate-500 mt-2">Login untuk mengelola data perumahan Elite</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <Outlet />
        </div>
        
        <p className="text-center text-sm text-slate-400 mt-8">
          &copy; {new Date().getFullYear()} RT Elite Management System
        </p>
      </div>
    </div>
  );
}
