import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, Users, House, Receipt, Wallet, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useState } from 'react';
import Toast from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';

const SidebarItem = ({ icon: Icon, label, href, active, collapsed }) => (
  <a
    href={href}
    title={collapsed ? label : undefined}
    className={`flex items-center gap-3 rounded-xl transition-all duration-200 ${
      collapsed ? 'justify-center px-0 py-3 mx-2' : 'px-4 py-3'
    } ${
      active
        ? 'bg-primary-50 text-primary-700 font-medium'
        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
    }`}
  >
    <Icon size={20} className={`shrink-0 ${active ? 'text-primary-600' : 'text-slate-400'}`} />
    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${
      collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
    }`}>
      {label}
    </span>
  </a>
);

export default function AppLayout() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleLogout = async () => {
    setToast('Berhasil logout');
    await logout();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { label: 'Dashboard', href: '/', icon: Home },
    { label: 'Data Rumah', href: '/houses', icon: House },
    { label: 'Penghuni', href: '/residents', icon: Users },
    { label: 'Transaksi Iuran', href: '/payments', icon: Receipt },
    { label: 'Pengeluaran RT', href: '/expenses', icon: Wallet },
  ];

  const currentPath = window.location.pathname;

  const handleToggle = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen(!mobileOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const sidebarWidth = collapsed ? 'w-[72px]' : 'w-64';

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 h-screen ${sidebarWidth} bg-slate-100 border-r-2 border-slate-300 shadow-[2px_0_12px_rgba(0,0,0,0.06)] flex flex-col z-50 transition-all duration-300 ease-in-out ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Sidebar Header: Toggle + Logo */}
        <div className="h-16 flex items-center gap-2 border-b-2 border-slate-300/60 shrink-0 overflow-hidden px-3">
          <button
            onClick={handleToggle}
            className="shrink-0 p-2 rounded-lg text-slate-500 hover:bg-slate-200/60 hover:text-slate-700 transition-colors"
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
          <div className={`flex items-center gap-2 text-primary-700 font-bold text-lg overflow-hidden whitespace-nowrap transition-all duration-300 ${
            collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
          }`}>
            <div className="w-8 h-8 rounded-lg bg-primary-600 text-white flex items-center justify-center shrink-0">RT</div>
            <span>Sistem Elite</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <SidebarItem
              key={item.href}
              icon={item.icon}
              label={item.label}
              href={item.href}
              active={currentPath === item.href || (item.href !== '/' && currentPath.startsWith(item.href))}
              collapsed={collapsed}
            />
          ))}
        </nav>

        {/* User & Logout */}
        <div className={`border-t-2 border-slate-300/60 shrink-0 overflow-hidden ${
          collapsed ? 'p-2' : 'p-4'
        }`}>
          <div className={`flex items-center gap-3 mb-2 rounded-xl bg-slate-50 transition-all duration-300 ${
            collapsed ? 'justify-center px-0 py-3' : 'px-4 py-3'
          }`}>
            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shrink-0">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className={`flex-1 min-w-0 transition-all duration-300 ${
              collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
            }`}>
              <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200 ${
              collapsed ? 'justify-center px-0 py-3' : 'px-4 py-3'
            }`}
          >
            <LogOut size={20} className="shrink-0" />
            <span className={`whitespace-nowrap overflow-hidden font-medium transition-all duration-300 ${
              collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
            }`}>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200/80 shadow-sm flex items-center px-4 lg:px-8 shrink-0">
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
      {showConfirm && (
        <ConfirmDialog
          message="Apakah anda ingin keluar?"
          onConfirm={() => { setShowConfirm(false); handleLogout(); }}
          onCancel={() => setShowConfirm(false)}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
