import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import {
  AlertCircle, LayoutDashboard, Users, Package,
  Tablet, Ticket, Database, LogOut, Wrench, ChevronRight,
  Menu, X, Settings, MapPin, History
} from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/layout/Navbar';
import Login from './Login';
import TicketList from './components/tickets/TicketList';
import KtvJobList from './components/ktv/ktvJobList';
import WarehouseDashboard from './components/warehouse/WarehouseDashboard';
import WarehouseInventory from './components/warehouse/WarehouseInventory';
import WarehouseHistory from './components/warehouse/WarehouseHistory';
import NotificationListener from './components/common/NotificationListener';
import MyInventoryPage from './components/ktv/MyInventoryPage';
import ComplaintList from './components/tickets/ComplaintList';
import ConfigManager from './components/ConfigManager';
import UserManagement from './components/user/UserManagement';
import RegionManagement from './components/region/RegionManagement';
import DashboardManagement from './components/Dashboard/DashboardManagement';
import PartInventory from './components/warehouse/PartInventory';
import MaterialHistoryPage from './components/ktv/MaterialHistoryPage';
import DeviceManager from './components/device/DeviceManager';
import CustomerManager from './components/customer/CustomerManager';
import CustomerDetail from './components/customer/CustomerDetail';

// ─── Menu theo từng role ──────────────────────────────────────────────────────
const MENU = {
  admin: [
    { path: '/dashboard',       icon: LayoutDashboard, label: 'Báo cáo thống kê'   },
    { path: '/tickets',         icon: Ticket,          label: 'Quản lý sự vụ'      },
    { path: '/customers',       icon: Users,           label: 'Khách hàng'          },
    { path: '/complaints',      icon: AlertCircle,     label: 'Khiếu nại'           },
    { path: '/devices',         icon: Tablet,          label: 'Thiết bị'            },
    { path: '/warehouse/parts', icon: Database,        label: 'Tồn kho'             },
    { path: '/users',           icon: Users,           label: 'Quản lý nhân viên'   },
    { path: '/regions',         icon: MapPin,          label: 'Khu vực'             },
    { path: '/config',          icon: Settings,        label: 'Cấu hình hệ thống'  },
  ],
  dispatcher: [
    { path: '/tickets',    icon: Ticket,      label: 'Quản lý sự vụ' },
    { path: '/customers',  icon: Users,       label: 'Khách hàng'    },
    { path: '/complaints', icon: AlertCircle, label: 'Khiếu nại'     },
  ],
  technician: [
    { path: '/my-jobs',      icon: Ticket,          label: 'Công việc của tôi'  },
    { path: '/my-inventory', icon: Package,         label: 'Kho vật tư của tôi' },
    { path: '/my-history',   icon: History,         label: 'Lịch sử linh kiện'  },
  ],
  warehouse: [
    { path: '/warehouse',         icon: Package,         label: 'Duyệt vật tư'     },
    { path: '/warehouse/history', icon: LayoutDashboard, label: 'Lịch sử xuất kho' },
    { path: '/warehouse/stock',   icon: Database,        label: 'Tồn kho'           },
  ],
};

const DEFAULT_ROUTE = {
  admin:      '/dashboard',
  dispatcher: '/tickets',
  technician: '/my-jobs',
  warehouse:  '/warehouse',
};

const ROLE_LABEL = {
  admin:      'Quản trị viên',
  dispatcher: 'Điều phối viên',
  technician: 'Kỹ thuật viên',
  warehouse:  'Thủ kho',
};

const ROLE_COLOR = {
  admin:      'bg-violet-100 text-violet-700',
  dispatcher: 'bg-blue-100 text-blue-700',
  technician: 'bg-emerald-100 text-emerald-700',
  warehouse:  'bg-amber-100 text-amber-700',
};

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const Sidebar = ({ menuItems, user, handleLogout }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (user?.full_name || user?.username || 'U')
    .split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-100 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm shadow-blue-200 shrink-0">
          <Wrench size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-bold text-slate-800 text-sm leading-tight">CRM</p>
            <p className="text-[10px] text-slate-400">Field Service</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="hidden lg:flex ml-auto text-slate-300 hover:text-slate-600 transition-colors"
        >
          <ChevronRight size={16} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {menuItems.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${collapsed ? 'justify-center' : ''}
                ${isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-700 truncate">
                {user?.full_name || user?.username || 'Người dùng'}
              </p>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${ROLE_COLOR[user?.role] || 'bg-slate-100 text-slate-500'}`}>
                {ROLE_LABEL[user?.role] || user?.role}
              </span>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Đăng xuất"
          className={`flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm font-medium text-slate-500
            hover:bg-red-50 hover:text-red-600 transition-colors
            ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={17} className="shrink-0" />
          {!collapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="lg:hidden fixed top-3 left-3 z-[60] bg-white border border-slate-200 p-2 rounded-xl shadow-sm"
        onClick={() => setMobileOpen(o => !o)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/40 z-40" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile drawer */}
      <aside className={`lg:hidden fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-50 shadow-xl transition-transform duration-200 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex flex-col bg-white border-r border-slate-200 shrink-0 transition-all duration-200 ${collapsed ? 'w-16' : 'w-60 xl:w-64'}`}>
        <SidebarContent />
      </aside>
    </>
  );
};

// ─── Layout chính ─────────────────────────────────────────────────────────────
const MainLayout = ({ children, user, handleLogout, notifications }) => (
  <div className="flex h-screen w-screen bg-[#F8FAFC] overflow-hidden text-slate-900 font-sans">
    <Sidebar menuItems={MENU[user?.role] ?? []} user={user} handleLogout={handleLogout} />
    <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
      <Navbar user={user} notifications={notifications} />
      <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 md:p-8">
        {children}
      </div>
    </main>
  </div>
);

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [isLoggedIn] = useState(() => !!sessionStorage.getItem('token'));
  const [user]       = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('user') || '{}'); }
    catch { return {}; }
  });

  const [notifications, setNotifications] = useState([]);

  const authConfig = useMemo(() => ({
    headers: { Authorization: `Bearer ${sessionStorage.getItem('token')}` }
  }), [isLoggedIn]);

  const handleLogout = useCallback(() => {
    sessionStorage.clear();
    window.location.href = '/';
  }, []);

  if (!isLoggedIn) return <Login onLoginSuccess={() => window.location.reload()} />;

  const role        = user?.role;
  const defaultPath = DEFAULT_ROUTE[role] ?? '/';

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <NotificationListener user={user} setNotifications={setNotifications} />
      <MainLayout user={user} handleLogout={handleLogout} notifications={notifications}>
        <Routes>

          {/* ── ADMIN ── */}
          {role === 'admin' && <>
            <Route path="/dashboard"       element={<DashboardManagement authConfig={authConfig} />} />
            <Route path="/tickets"         element={<TicketList authConfig={authConfig} />} />
            <Route path="/customers"       element={<CustomerManager authConfig={authConfig} />} />
            <Route path="/customers/:id"   element={<CustomerDetail authConfig={authConfig} />} />
            <Route path="/complaints"      element={<ComplaintList authConfig={authConfig} />} />
            <Route path="/devices"         element={<DeviceManager authConfig={authConfig} />} />
            <Route path="/warehouse/parts" element={<PartInventory authConfig={authConfig} />} />
            <Route path="/users"           element={<UserManagement authConfig={authConfig} />} />
            <Route path="/regions"         element={<RegionManagement authConfig={authConfig} />} />
            <Route path="/config"          element={<ConfigManager authConfig={authConfig} />} />
          </>}

          {/* ── DISPATCHER ── */}
          {role === 'dispatcher' && <>
            <Route path="/tickets"       element={<TicketList authConfig={authConfig} />} />
            <Route path="/customers"     element={<CustomerManager authConfig={authConfig} />} />
            <Route path="/customers/:id" element={<CustomerDetail authConfig={authConfig} />} />
            <Route path="/complaints"    element={<ComplaintList authConfig={authConfig} />} />
          </>}

          {/* ── KTV ── */}
          {role === 'technician' && <>
            <Route path="/my-jobs"      element={<KtvJobList authConfig={authConfig} />} />
            <Route path="/my-inventory" element={<MyInventoryPage authConfig={authConfig} />} />
            <Route path="/my-history"   element={<MaterialHistoryPage authConfig={authConfig} user={user} />} />
          </>}

          {/* ── THỦ KHO ── */}
          {role === 'warehouse' && <>
            <Route path="/warehouse"         element={<WarehouseDashboard authConfig={authConfig} />} />
            <Route path="/warehouse/history" element={<WarehouseHistory authConfig={authConfig} />} />
            <Route path="/warehouse/stock"   element={<WarehouseInventory authConfig={authConfig} />} />
          </>}

          {/* ── Fallback ── */}
          <Route path="/" element={<Navigate to={defaultPath} replace />} />
          <Route path="*" element={<Navigate to={defaultPath} replace />} />

        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;