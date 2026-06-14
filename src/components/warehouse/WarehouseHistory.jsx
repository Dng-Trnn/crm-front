import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ChevronLeft, ChevronRight, History } from 'lucide-react';

const WarehouseHistory = ({ authConfig }) => {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('http://localhost:5000/api/warehouse/history', authConfig);
      setLogs(res.data || []);
    } catch (err) {
      console.error("Lỗi tải lịch sử kho:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(logs.length / itemsPerPage));
  const displayedLogs = logs.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="flex flex-col mt-[-10px] w-full bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden min-h-[480px] max-h-[calc(100vh-120px)]">
      
      {/* HEADER */}
      <div className="p-4 border-b border-slate-100 bg-white shrink-0 flex justify-between items-center">
        <h2 className="text-lg font-black uppercase italic flex items-center gap-2 text-slate-800">
          <div className="w-1.5 h-5 bg-emerald-600 rounded-full"></div>
          Lịch sử xuất kho KTV
        </h2>
      </div>

      {/* TABLE AREA */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead className="bg-[#F8FAFC] border-b border-slate-200 sticky top-0 z-10">
            <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest">
              <th className="p-4 pl-6 w-40 text-emerald-700 bg-emerald-50/20">Thời gian</th>
              <th className="p-4 w-40 text-emerald-700 bg-emerald-50/20">Mã sự vụ</th>
              <th className="p-4 w-52 text-emerald-700 bg-emerald-50/20">Kỹ thuật viên</th>
              <th className="p-4 w-60 text-emerald-700 bg-emerald-50/20">Linh kiện</th>
              <th className="p-4 w-24 text-center text-emerald-700 bg-emerald-50/20">Số lượng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {!isLoading && displayedLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 pl-6 text-xs text-slate-500 font-medium">
                  {new Date(log.created_at).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}
                </td>
                <td className="p-4 font-black text-indigo-600 text-sm">
                  {log.ticket?.ticket_code || '---'}
                </td>
                <td className="p-4 text-sm font-bold text-slate-700">
  {log.ticket?.technician?.full_name || '---'}
</td>
                <td className="p-4 text-sm text-slate-600 font-medium">
                  {log.stock_item?.part_name || '---'}
                </td>
                <td className="p-4 text-center font-black text-slate-800">
                  {log.quantity}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div className="p-3 border-t bg-[#F8FAFC] flex justify-between items-center shrink-0">
        <span className="text-[10px] font-black uppercase text-slate-400">
          Trang {page} / {totalPages} — Tổng {logs.length} giao dịch
        </span>
        <div className="flex gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-30 shadow-sm">
            <ChevronLeft size={16}/>
          </button>
          <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-30 shadow-sm">
            <ChevronRight size={16}/>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WarehouseHistory;