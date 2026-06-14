import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  X, Loader2, User, MapPin, Phone, ClipboardList, 
  Settings, FileText, Package, AlertTriangle, Calendar, 
  Zap, Camera, DollarSign, RefreshCw 
} from 'lucide-react';

const TicketDetailModal = ({ ticketId, isOpen, onClose, authConfig }) => {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
const [selectedImage, setSelectedImage] = useState(null);
  useEffect(() => {
    if (isOpen && ticketId) fetchDetail();
  }, [isOpen, ticketId]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/tickets/detail/${ticketId}`, authConfig);
      setTicket(res.data);
    } catch (err) { console.error("Lỗi:", err); }
    finally { setLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-slate-800">
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl max-h-[95vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="p-4 border-b bg-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="font-black uppercase text-sm tracking-tight">Chi tiết sự vụ: <span className="text-blue-600">#{ticket?.ticket_code}</span></h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><X size={20}/></button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6 bg-slate-50/30">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="animate-spin text-blue-600" size={32} />
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Đang tải dữ liệu...</p>
            </div>
          ) : ticket && (
            <>
              {/* TẦNG 1: THÔNG TIN KHÁCH HÀNG */}
              <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-black uppercase text-blue-600 mb-4 flex items-center gap-2"><User size={14}/> Tầng 1: Thông tin khách hàng</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-medium">
                  <div className="space-y-1">
                    <p className="text-slate-400 uppercase text-[9px] font-bold">Họ và tên</p>
                    <p className="text-sm font-bold text-slate-800">{ticket.customer?.full_name}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-400 uppercase text-[9px] font-bold">Số điện thoại</p>
                    <p className="text-sm font-bold text-blue-600">{ticket.customer?.phone}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-400 uppercase text-[9px] font-bold">Địa chỉ lắp đặt</p>
                    <p className="text-sm text-slate-700 italic">{ticket.customer?.address}</p>
                  </div>
                </div>
              </section>

              {/* TẦNG 2: THÔNG TIN THIẾT BỊ */}
              <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-black uppercase text-amber-600 mb-4 flex items-center gap-2"><Settings size={14}/> Tầng 2: Thông tin thiết bị</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100">
                    <p className="text-slate-400 text-[9px] font-bold uppercase mb-1">Tên máy / Thiết bị</p>
                    <p className="font-black text-slate-800 uppercase">{ticket.device?.device_info?.device_name || "N/A"}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-1">SN: {ticket.device?.serial_number}</p>
                  </div>
                  <div className="space-y-1 self-center">
                    <p className="text-slate-400 text-[9px] font-bold uppercase">Ngày lắp đặt</p>
                    <p className="font-bold">{ticket.device?.installation_date ? new Date(ticket.device.installation_date).toLocaleDateString('vi-VN') : '---'}</p>
                  </div>
                  <div className="space-y-1 self-center">
                    <p className="text-slate-400 text-[9px] font-bold uppercase">Ngày hết hạn bảo hành</p>
                    <p className="font-bold text-red-500">{ticket.device?.expiry_date ? new Date(ticket.device.expiry_date).toLocaleDateString('vi-VN') : '---'}</p>
                  </div>
                </div>
              </section>

              {/* TẦNG 3: NỘI DUNG YÊU CẦU & XỬ LÝ */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm border-l-4 border-l-blue-500">
                  <h4 className="text-[9px] font-black uppercase text-slate-400 mb-2">Mô tả lỗi (Khách báo)</h4>
                  <p className="text-xs text-slate-700 italic">"{ticket.issue_summary}"</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm border-l-4 border-l-orange-500">
                  <h4 className="text-[9px] font-black uppercase text-slate-400 mb-2">Nguyên nhân (Kỹ thuật)</h4>
                  <p className="text-xs text-slate-700 font-medium">{ticket.technical_report?.error_cause|| "Chưa cập nhật"}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm border-l-4 border-l-green-500">
                  <h4 className="text-[9px] font-black uppercase text-slate-400 mb-2">Cách xử lý</h4>
                  <p className="text-xs text-slate-700 font-medium">{ticket.technical_report?.handling_detail || "Chưa cập nhật"}</p>
                </div>
              </section>

              {/* TẦNG 4: THÔNG SỐ KỸ THUẬT & ẢNH NGHIỆM THU */}
              <section className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
  <div className="flex justify-between items-center mb-4">
    <h4 className="text-[10px] font-black uppercase text-purple-600 flex items-center gap-2"><Zap size={14}/> Tầng 4: Thông số & Hình ảnh</h4>
    <div className="flex gap-2">
      <div className="bg-purple-50 px-3 py-1 rounded-lg border border-purple-100">
        <span className="text-[10px] font-bold text-purple-700">TDS Vào: {ticket.technical_report?.tds_in || '---'}</span>
      </div>
      <div className="bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
        <span className="text-[10px] font-bold text-blue-700">TDS Ra: {ticket.technical_report?.tds_out || '---'}</span>
      </div>
    </div>
  </div>

  <div className="grid grid-cols-1 gap-4">
    {[
      { label: "Ảnh trạng thái", data: ticket.technical_report?.image_original_status },
      { label: "Ảnh vị trí lỗi", data: ticket.technical_report?.image_damage_location },
      { label: "Ảnh hoàn thành", data: ticket.technical_report?.image_report_final }
    ].map((group, idx) => (
      <div key={idx}>
        <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">{group.label}</p>
        <div className="flex gap-2">
          {group.data && Array.isArray(JSON.parse(group.data || "[]")) ? (
            JSON.parse(group.data).map((img, i) => (
              <img 
                key={i} 
                src={img} 
                onClick={() => setSelectedImage(img)}
                className="w-20 h-20 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                alt="thumbnail"
              />
            ))
          ) : <p className="text-[10px] text-slate-400 italic">Chưa có ảnh</p>}
        </div>
      </div>
    ))}
  </div>
</section>

{/* MODAL PHÓNG TO ẢNH */}
{selectedImage && (
  <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
    <img src={selectedImage} className="max-w-full max-h-[90vh] object-contain rounded-lg" alt="Full view" />
    <button className="absolute top-4 right-4 text-white p-2" onClick={() => setSelectedImage(null)}><X size={32}/></button>
  </div>
)}

              {/* TẦNG 5: LINH KIỆN & TỔNG TIỀN */}
{/* Tầng 5: Tài chính & Linh kiện */}
<section className="bg-slate-900 rounded-xl p-5 text-white shadow-lg">
  <div className="flex justify-between items-center mb-4">
    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">5. Chi tiết tài chính</h4>
    <div className="text-right">
      <p className="text-[9px] uppercase font-bold text-slate-500">Tổng cộng</p>
      <p className="text-lg font-black text-emerald-400">
        {/* Lấy từ ticket.technical_report */}
        {Number(
          (Number(ticket?.technical_report?.service_fee) || 0) + 
          (Number(ticket?.technical_report?.total_parts_fee) || 0)
        ).toLocaleString()} 
      </p>
    </div>
  </div>

<div className="space-y-3 max-h-[150px] overflow-y-auto custom-scrollbar pr-2">
  {(() => {
    const rawParts = ticket?.technical_report?.used_parts_json;
    if (!rawParts) return <p className="text-xs text-slate-500">Không có linh kiện.</p>;

    const parts = typeof rawParts === 'string' ? JSON.parse(rawParts) : rawParts;

    return Array.isArray(parts) ? parts.map((part, idx) => (
      <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0 text-xs">
        <div className="flex flex-col">
           <span className="text-slate-300 font-medium">{part.part_name}</span>
           <span className="text-[10px] text-slate-500">SL: {part.quantity} x {Number(part.price || 0).toLocaleString()}đ</span>
        </div>
        <span className="font-bold text-white">
          {(Number(part.price || 0) * Number(part.quantity || 1)).toLocaleString()}đ
        </span>
      </div>
    )) : null;
  })()}
</div>  

  <div className="mt-4 pt-3 border-t border-slate-800 space-y-1 text-[11px]">
    <div className="flex justify-between">
      <span className="text-slate-400">Phí dịch vụ:</span>
      <span className="font-bold text-white">
        {Number(ticket?.technical_report?.service_fee || 0).toLocaleString()}đ
      </span>
    </div>
    <div className="flex justify-between">
      <span className="text-slate-400">Phí linh kiện:</span>
      <span className="font-bold text-white">
        {Number(ticket?.technical_report?.total_parts_fee || 0).toLocaleString()}đ
      </span>
    </div>
  </div>
</section>

          
              
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t bg-white flex justify-between items-center shrink-0">
          <div className="text-[10px] font-bold text-slate-400 flex gap-4 uppercase tracking-tighter">
            <span>Tạo bởi: {ticket?.creator?.full_name}</span>
            <span className="text-blue-500 font-black">Phụ trách: {ticket?.technician?.full_name || "Chưa giao"}</span>
          </div>
          <button onClick={onClose} className="px-10 py-2.5 bg-slate-900 text-white rounded-xl font-black text-[11px] uppercase tracking-[2px] hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-200">
            Đóng thông tin
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailModal;