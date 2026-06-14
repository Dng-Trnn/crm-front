import React, { useState } from 'react';
import { ChevronRight, Bell, X } from 'lucide-react';

const Navbar = ({ user, notifications = [] }) => {
  const [showPanel, setShowPanel] = useState(false);
  if (!user) return null;
  const isKtv = user.role === 'technician';

  return (
    <header className="h-20 bg-white border-b border-slate-50 px-10 flex justify-between items-center shrink-0 relative">
      <div className="flex items-center gap-4">
        <h1 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">TDS CRM v5.5</h1>
        <ChevronRight size={16} className="text-slate-200" />
        <span className={`text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${
          isKtv ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
        }`}>
          {isKtv ? 'Kỹ thuật viên' : user.role}
        </span>
      </div>
      
      <div className="flex items-center gap-6">
        {/* ICON CHUÔNG */}
        {isKtv && (
          <button onClick={() => setShowPanel(!showPanel)} className="relative p-2 hover:bg-slate-50 rounded-full transition-colors">
            <Bell size={20} className={notifications.length > 0 ? "text-indigo-600" : "text-slate-400"} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
            )}
          </button>
        )}

        <div className="text-right leading-none">
          <p className="text-sm font-black text-slate-800">{user.full_name}</p>
          <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">
            {isKtv ? `ID: ${user.id}` : 'Quản trị hệ thống'}
          </p>
        </div>
        <div className="w-12 h-12 bg-gradient-to-br from-slate-800 to-slate-950 rounded-2xl flex items-center justify-center text-white font-black text-lg border-4 border-white shadow-lg">
          {user.full_name?.charAt(0)}
        </div>
      </div>

      {/* DROPDOWN THÔNG BÁO */}
      {showPanel && (
  <div className="absolute top-20 right-10 w-[400px] bg-white rounded-3xl border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] p-6 z-50 animate-in fade-in zoom-in duration-200">
    <div className="flex justify-between items-center mb-6">
      <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Thông báo từ kho</h3>
      <button onClick={() => setShowPanel(false)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
        <X size={16} className="text-slate-400" />
      </button>
    </div>
    
    <div className="max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
      {notifications.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-10">Chưa có thông báo nào.</p>
      ) : (
        notifications.map((n, idx) => (
          <div key={idx} className={`p-4 mb-3 rounded-2xl text-xs font-semibold leading-relaxed border ${
            n.type === 'error' 
              ? 'bg-red-50 text-red-700 border-red-100' 
              : 'bg-indigo-50 text-indigo-800 border-indigo-100'
          }`}>
            <p className="mb-1.5">{n.message}</p>
            {/* Hiển thị display_time mà chúng ta đã xử lý ở backend */}
            <span className="text-[10px] opacity-60 font-bold block mt-2">
              {n.display_time || 'Vừa xong'}
            </span>
          </div>
        ))
      )}
    </div>
  </div>
)}
    </header>
  );
};

export default Navbar;