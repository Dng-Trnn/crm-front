import React from 'react';
import { Edit, Briefcase, MapPin, Search, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

const UserList = ({ users, onEdit, onAdd, search, setSearch, currentPage, totalPages, onPageChange }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
    {/* HEADER */}
    <div className="p-4 border-b border-slate-100 bg-white flex items-center gap-4 shrink-0">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
        <input 
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all shadow-inner"
          placeholder="Tìm nhân viên theo tên, SĐT..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <button 
        onClick={onAdd}
        className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all shadow-md whitespace-nowrap"
      >
        <Plus size={14} /> Thêm nhân viên
      </button>
    </div>

    {/* BẢNG DỮ LIỆU */}
    <div className="flex-1 overflow-auto">
      <table className="w-full text-left border-collapse">
        <thead className="bg-[#F8FAFC] border-b border-slate-200 sticky top-0 z-10">
          <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest">
            <th className="p-4 pl-6">Họ tên</th>
            <th className="p-4">SĐT</th>
            <th className="p-4">Chức vụ</th>
            <th className="p-4">Khu vực</th>
            <th className="p-4 text-center">Max Load</th>
            <th className="p-4 text-right">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {users.length > 0 ? users.map(u => (
            <tr key={u.id} className="hover:bg-slate-50 transition-colors">
              <td className="p-4 pl-6 font-semibold text-slate-800 text-sm">{u.full_name}</td>
              <td className="p-4 text-sm text-slate-600">{u.phone}</td>
              <td className="p-4">
                <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium capitalize">
                  <Briefcase size={12} className="text-slate-400"/> {u.role}
                </div>
              </td>
              <td className="p-4">
                <div className="flex items-center gap-1.5 text-blue-700 bg-blue-50 w-fit px-2 py-1 rounded-md text-[10px] font-bold uppercase">
                  <MapPin size={10} />
                  {u.region?.region_name || 'Chưa phân vùng'}
                </div>
              </td>
              <td className="p-4 text-center text-sm font-medium text-slate-600">
                {u.max_load}
              </td>
              <td className="p-4 text-right">
                <button 
                  onClick={() => onEdit(u)} 
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 rounded-lg transition-all"
                >
                  <Edit size={12}/> Sửa
                </button>
              </td>
            </tr>
          )) : (
            <tr><td colSpan="6" className="p-10 text-center text-slate-400 font-medium">Không tìm thấy dữ liệu</td></tr>
          )}
        </tbody>
      </table>
    </div>

    {/* FOOTER PHÂN TRANG */}
    <div className="p-3 border-t bg-[#F8FAFC] flex justify-between items-center shrink-0">
      <span className="text-[10px] font-black uppercase text-slate-400">Trang {currentPage} / {totalPages}</span>
      <div className="flex gap-2">
        <button 
          disabled={currentPage === 1} 
          onClick={() => onPageChange(currentPage - 1)} 
          className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-30 shadow-sm"
        >
          <ChevronLeft size={16}/>
        </button>
        <button 
          disabled={currentPage >= totalPages} 
          onClick={() => onPageChange(currentPage + 1)} 
          className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-30 shadow-sm"
        >
          <ChevronRight size={16}/>
        </button>
      </div>
    </div>
  </div>
);

export default UserList;