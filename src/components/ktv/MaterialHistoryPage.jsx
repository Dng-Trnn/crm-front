import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Clock, Database, Search, AlertCircle } from 'lucide-react';

const MaterialHistoryPage = ({ authConfig, user }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

useEffect(() => {
    const fetchHistory = async () => {
      const savedUser = JSON.parse(sessionStorage.getItem('user') || '{}');
      console.log("Cấu trúc thực tế của User trong Storage:", savedUser); 
      const technicianId = savedUser?.id || savedUser?.user_id || savedUser?.userId || 4; 
      if (!technicianId) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`http://localhost:5000/api/tickets/material-history/${technicianId}`, authConfig);
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (e) {
        console.error("Lỗi API:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user, authConfig]);

  // Lọc dữ liệu
  const filteredData = data.filter(item => 
    item.ticket_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.part_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 font-sans">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500 animate-pulse">Đang truy xuất dữ liệu vật tư...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-100 max-w-md mx-auto mt-10">
        <AlertCircle className="mx-auto text-red-500 mb-3" size={40} />
        <p className="text-red-700 font-bold mb-2">Đã xảy ra lỗi!</p>
        <p className="text-red-500 text-sm">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* ... Phần giao diện Header, Search và Table giữ nguyên như bản trước ... */}
      <div className="flex items-center justify-between">
         <h1 className="text-2xl font-bold text-slate-800">Lịch sử linh kiện</h1>
         <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Tìm kiếm..." 
              className="pl-10 pr-4 py-2 border rounded-xl w-full text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Mã Ca</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Ngày</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Linh kiện</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-center">SL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredData.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{item.ticket_code}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{new Date(item.completed_at).toLocaleDateString('vi-VN')}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-700">{item.part_name}</td>
                <td className="px-6 py-4 text-center font-bold">{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredData.length === 0 && <p className="p-10 text-center text-slate-400 italic">Chưa có dữ liệu.</p>}
      </div>
    </div>
  );
};

export default MaterialHistoryPage;