import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { Package, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

const PartInventory = ({ authConfig }) => {
  const [parts, setParts] = useState([]);
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // State cho phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchRegions();
    fetchParts();
  }, [selectedRegion]);

  // Reset trang về 1 khi tìm kiếm hoặc đổi khu vực
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedRegion]);

  const fetchRegions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/regions', authConfig);
      setRegions(Array.isArray(res.data) ? res.data : []);
    } catch (err) { console.error("Lỗi tải khu vực:", err); }
  };

  const fetchParts = async () => {
    setIsLoading(true);
    try {
      const url = selectedRegion 
        ? `http://localhost:5000/api/warehouse/parts?region_id=${selectedRegion}`
        : 'http://localhost:5000/api/warehouse/parts';
      
      const res = await axios.get(url, authConfig);
      // Dữ liệu API trả về nằm trong thuộc tính .data
      const partsData = res.data?.data; 
      setParts(Array.isArray(partsData) ? partsData : []);
    } catch (err) {
      console.error("Lỗi tải linh kiện:", err);
      setParts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Logic lọc dữ liệu
  const filteredParts = useMemo(() => {
    if (!Array.isArray(parts)) return [];
    return parts.filter(p => {
      const name = p?.part_name ? String(p.part_name).toLowerCase() : "";
      return name.includes(searchTerm.toLowerCase());
    });
  }, [parts, searchTerm]);

  // Logic phân trang
  const totalPages = Math.ceil(filteredParts.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredParts.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* HEADER & FILTERS */}
      <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Package className="text-blue-600" /> Quản lý kho linh kiện
        </h2>
        
        <div className="flex gap-3">
          <div className="relative">
            <Filter className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <select 
                className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => setSelectedRegion(e.target.value)}
                value={selectedRegion}
                >
                <option value="">Tất cả khu vực</option>
                {regions.map(r => (
                    <option key={r.id} value={r.id}>{r.region_name}</option>
                ))}
            </select>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text" placeholder="Tìm tên linh kiện..." 
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-y-auto h-[350px] scrollbar-thin">
        <table className="w-full text-sm table-fixed">
          <thead className="bg-slate-50 sticky top-0 z-10">
            <tr className="text-left text-slate-400 uppercase text-[10px] font-black tracking-widest">
              <th className="px-6 py-4">Khu vực</th>
              <th className="px-6 py-4">Tên linh kiện</th>
              <th className="px-6 py-4 text-center">Tồn kho</th>
              <th className="px-6 py-4 text-right">Giá bán</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan="4" className="text-center py-10">Đang tải dữ liệu...</td></tr>
            ) : currentItems.length > 0 ? (
              currentItems.map((p) => (
                <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-600">{p.region?.region_name || 'N/A'}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{p.part_name}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${ (p.quantity_in_stock || 0) < 5 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {p.quantity_in_stock ?? 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900">
                    {Number(p.selling_price || 0).toLocaleString()}đ
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="4" className="text-center py-10 text-slate-500">Không tìm thấy linh kiện nào.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION FOOTER */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
          <span className="text-xs text-slate-500">Trang {currentPage} / {totalPages}</span>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="p-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50"
            ><ChevronLeft size={16} /></button>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="p-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50"
            ><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartInventory;