import React from 'react';
import { Search, Package, AlertTriangle } from 'lucide-react';

const StockTable = ({ stock, searchTerm, setSearchTerm, onAddClick }) => {
  return (
    <div className="flex flex-col gap-6">
      {/* Search Bar */}
      <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex-1 relative pl-4">
          <Search className="absolute left-4 top-3 text-slate-300" size={20} />
          <input 
            className="w-full h-10 pl-10 text-sm outline-none" 
            placeholder="Tìm tên linh kiện trong kho..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)} 
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-50">
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Linh kiện</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Tồn kho</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Trạng thái</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((item) => (
              <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                      <Package size={18} />
                    </div>
                    <span className="text-sm font-bold text-slate-700">{item.part_name}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`text-sm font-black ${item.quantity_in_stock < 10 ? 'text-red-500' : 'text-slate-600'}`}>
                    {item.quantity_in_stock}
                  </span>
                </td>
                <td className="px-8 py-5">
                  {item.quantity_in_stock < 10 ? (
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-orange-500 bg-orange-50 px-3 py-1 rounded-full w-fit border border-orange-100">
                      <AlertTriangle size={12} /> Sắp hết
                    </div>
                  ) : (
                    <div className="text-[10px] font-black uppercase tracking-wider text-green-500 bg-green-50 px-3 py-1 rounded-full w-fit border border-green-100">
                      Sẵn sàng
                    </div>
                  )}
                </td>
                <td className="px-8 py-5 text-right">
                  <button 
                    onClick={() => onAddClick(item)}
                    disabled={item.quantity_in_stock === 0}
                    className="h-8 px-4 bg-slate-900 text-white rounded-lg font-black text-[9px] uppercase hover:bg-blue-600 disabled:bg-slate-200 transition-all"
                  >
                    Lấy đồ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockTable;