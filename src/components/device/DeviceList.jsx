import React from 'react';
import { Edit, Trash2, Plus, Tablet, Calendar, Image, Search, ChevronLeft, ChevronRight } from 'lucide-react';

const DeviceList = ({ 
  devices, 
  totalItems,
  searchQuery, 
  setSearchQuery, 
  currentPage, 
  setCurrentPage, 
  totalPages, 
  onEdit, 
  onDelete, 
  onAdd 
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
    
    {/* Header điều khiển */}
    <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
      <h2 className="font-black uppercase tracking-widest text-xs text-slate-700 flex items-center gap-2 shrink-0">
        <Tablet size={16} className="text-slate-500" /> Danh mục thiết bị
      </h2>
      
      {/* Thanh Tìm Kiếm */}
      <div className="relative w-full max-w-xs sm:max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
        <input
          type="text"
          placeholder="Tìm kiếm nhanh theo tên máy hoặc model..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-semibold"
        />
      </div>

      {/* Nút Thêm */}
      <button 
        onClick={onAdd} 
        className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase hover:bg-black transition-all shrink-0 ml-auto sm:ml-0"
      >
        <Plus size={14} /> Thêm thiết bị
      </button>
    </div>

    {/* Bảng hiển thị dữ liệu */}
    <div className="flex-1 overflow-auto">
      <table className="w-full text-left">
        <thead className="bg-[#F8FAFC]">
          <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest">
            <th className="p-4 pl-6 w-24 text-center">Hình ảnh</th>
            <th className="p-4">Tên thiết bị</th>
            <th className="p-4">Model</th>
            <th className="p-4 text-center">Bảo hành</th>
            <th className="p-4 text-right">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {devices.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400 text-sm font-semibold">
                Không tìm thấy dòng thiết bị nào phù hợp.
              </td>
            </tr>
          ) : (
            devices.map(d => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="p-4 pl-6 text-center">
                  <div className="w-10 h-10 rounded-lg bg-slate-50 border overflow-hidden flex items-center justify-center mx-auto">
                    {d.image_url ? (
                      <img src={d.image_url} alt={d.device_name} className="w-full h-full object-cover" />
                    ) : (
                      <Image size={14} className="text-slate-300" />
                    )}
                  </div>
                </td>
                <td className="p-4 font-semibold text-slate-800 text-sm">{d.device_name}</td>
                <td className="p-4 font-mono text-xs text-slate-600">{d.model || 'N/A'}</td>
                <td className="p-4 text-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-xs border border-blue-100">
                    <Calendar size={12} />
                    {d.warranty_months} tháng
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2 items-center">
                  <button onClick={() => onEdit(d)} className="p-2 border rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all"><Edit size={14}/></button>
                  <button onClick={() => onDelete(d.id, d.device_name)} className="p-2 border rounded-lg hover:border-red-500 hover:text-red-600 transition-all"><Trash2 size={14}/></button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>

    {/* ─── THANH PHÂN TRANG (PAGINATION PANEL) ─── */}
    {totalPages > 1 && (
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center text-xs font-semibold text-slate-500">
        <div>
          Hiển thị trang <span className="text-slate-800">{currentPage}</span> / {totalPages} (Tổng số {totalItems} thiết bị)
        </div>
        
        <div className="flex items-center gap-1">
          {/* Nút lùi trang */}
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`p-2 border rounded-lg transition-all ${currentPage === 1 ? 'text-slate-300 bg-slate-50 cursor-not-allowed' : 'hover:bg-white text-slate-700'}`}
          >
            <ChevronLeft size={14} />
          </button>

          {/* Hiển thị danh sách số trang */}
          {[...Array(totalPages)].map((_, index) => {
            const pageNum = index + 1;
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`px-3 py-1.5 border rounded-lg transition-all text-[11px] uppercase font-black ${
                  currentPage === pageNum
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          {/* Nút tiến trang */}
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`p-2 border rounded-lg transition-all ${currentPage === totalPages ? 'text-slate-300 bg-slate-50 cursor-not-allowed' : 'hover:bg-white text-slate-700'}`}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    )}

  </div>
);

export default DeviceList;