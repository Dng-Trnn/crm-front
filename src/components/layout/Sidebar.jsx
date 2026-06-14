import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, LogOut } from 'lucide-react';

const Sidebar = ({ menuItems, handleLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="w-[86px] h-full bg-white border-r border-slate-100 flex flex-col items-center py-10 gap-10 shrink-0 shadow-sm">
      {/* LOGO */}
      <div 
        className="p-4 bg-blue-600 rounded-[22px] shadow-lg shadow-blue-100 cursor-pointer transition-transform active:scale-90" 
        onClick={() => navigate('/')}
      >
        <Shield size={28} className="text-white" />
      </div>

      {/* MENU ITEMS */}
      <nav className="flex flex-col gap-6">
        {menuItems.map(item => item.show && (
          <button 
            key={item.path} 
            onClick={() => navigate(item.path)} 
            className={`p-4 rounded-[22px] transition-all duration-300 ${
  location.pathname === item.path 
    ? 'bg-slate-900 text-white shadow-xl' 
    : 'text-slate-300 hover:text-slate-600 hover:bg-slate-50'
}`}
            title={item.label}
          >
            <item.icon size={24} strokeWidth={2.5} />
          </button>
        ))}
      </nav>

      {/* LOGOUT BUTTON */}
      <button 
        onClick={handleLogout} 
        className="mt-auto p-4 text-slate-300 hover:text-red-500 transition-colors"
      >
        <LogOut size={24}/>
      </button>
    </aside>
  );
};

export default Sidebar;