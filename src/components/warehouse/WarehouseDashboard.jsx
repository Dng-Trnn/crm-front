import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle2, Package, Inbox } from 'lucide-react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
const WarehouseDashboard = ({ authConfig }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/warehouse/pending-requisitions', authConfig);
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

const handleApprove = async (requisition) => {
  try {
    // Lưu ý: Dựa vào data của bạn, ktvId có thể cần được lấy từ 
    // object chứa thông tin KTV liên kết với Ticket hoặc Requisition
    const payload = {
      ticketId: requisition.ticket_id,
      ticket_code: requisition.Ticket.ticket_code,
      parts: [{
        part_id: requisition.part_id,
        part_name: requisition.part_name,
        quantity: requisition.quantity_requested
      }],
      // QUAN TRỌNG: Bạn phải đảm bảo có ktvId ở đây
      // Nếu trong object requisition không có ktvId, 
      // hãy chắc chắn bạn đã fetch nó từ API trước đó
      ktvId: requisition.ktv_id || requisition.ticket?.ktv_id 
    };

    await axios.post('http://localhost:5000/api/warehouse/approve-and-issue', payload, authConfig);
    toast.success("Duyệt thành công!");
  } catch (error) {
    console.error("Lỗi duyệt:", error);
    toast.error("Lỗi duyệt: " + (error.response?.data?.error || "Có lỗi xảy ra"));
  }
};

  useEffect(() => { fetchPendingRequests(); }, []);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200">
          <Package size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-800">Duyệt Vật Tư</h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Danh sách yêu cầu chờ xử lý</p>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-400 font-bold">Đang tải dữ liệu...</div>
        ) : requests.length === 0 ? (
          <div className="p-20 flex flex-col items-center justify-center text-slate-300">
            <Inbox size={48} className="mb-4" />
            <p className="font-black text-lg">Chưa có yêu cầu nào!</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Mã Ticket</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Linh kiện</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Số lượng</th>
                <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-6 font-black text-slate-700">{req.Ticket?.ticket_code || '---'}</td>
                  <td className="p-6 font-bold text-slate-600">{req.part_name}</td>
                  <td className="p-6 font-black text-indigo-600 bg-indigo-50/50 w-24 text-center rounded-lg">{req.quantity_requested}</td>
                  <td className="p-6">
                    <button 
                    onClick={() => handleApprove(req)} // Truyền nguyên object req vào
                    className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-[11px] uppercase hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-100"
                    >
                    <CheckCircle2 size={14} /> Duyệt đơn
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};


export default WarehouseDashboard;