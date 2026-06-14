import React from 'react';
import { Edit, Trash2, Plus, MapPin } from 'lucide-react';

const RegionList = ({ regions, onEdit, onDelete, onAdd }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
    <div className="p-4 border-b border-slate-100 flex justify-between items-center">
      <h2 className="font-black uppercase tracking-widest text-xs text-slate-700">Danh mục khu vực</h2>
      <button onClick={onAdd} className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase hover:bg-black transition-all">
        <Plus size={14} /> Thêm khu vực
      </button>
    </div>
    <div className="flex-1 overflow-auto">
      <table className="w-full text-left">
        <thead className="bg-[#F8FAFC]">
          <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest">
            <th className="p-4 pl-6">Tên khu vực</th>
            <th className="p-4 text-right">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {regions.map(r => (
            <tr key={r.id} className="hover:bg-slate-50">
              <td className="p-4 pl-6 font-semibold text-slate-800 text-sm flex items-center gap-2">
                <MapPin size={16} className="text-blue-500" /> {r.region_name}
              </td>
              <td className="p-4 text-right flex justify-end gap-2">
                <button onClick={() => onEdit(r)} className="p-2 border rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all"><Edit size={14}/></button>
                <button onClick={() => onDelete(r.id)} className="p-2 border rounded-lg hover:border-red-500 hover:text-red-600 transition-all"><Trash2 size={14}/></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
export default RegionList;