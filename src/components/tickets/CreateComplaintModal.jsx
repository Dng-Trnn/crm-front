import React, { useState } from 'react';
import axios from 'axios';
import { X, Search, AlertCircle, Send, Loader2, Wrench, Package, Phone, Calendar } from 'lucide-react';

const CreateComplaintModal = ({ isOpen, onClose, authConfig, onSuccess }) => {
  const [phone, setPhone] = useState('');
  const [foundTickets, setFoundTickets] = useState([]); // Danh sách ca tìm được
  const [selectedTicket, setSelectedTicket] = useState(null); // Ca được chọn để khiếu nại
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ reason: '', complaintType: 'technician_error' });

  if (!isOpen) return null;

  // Tìm kiếm danh sách ca theo số điện thoại
  const handleSearchByPhone = async () => {
    if (phone.length < 3) return;
    setIsSearching(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/tickets/search-by-phone/${phone}`, authConfig);
      setFoundTickets(res.data.data || []);
      setSelectedTicket(null); // Reset ca cũ
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTicket || !formData.reason) return alert("Vui lòng chọn ca và nhập lý do");
    setIsSubmitting(true);
    try {
      await axios.post('http://localhost:5000/api/tickets/create-complaint', {
        ticketId: selectedTicket.id,
        reason: formData.reason,
        complaintType: formData.complaintType
      }, authConfig);
      alert("Tạo khiếu nại thành công!");
      onSuccess();
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi khi gửi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <AlertCircle size={20} className="text-orange-500" /> Tạo khiếu nại cho khách hàng
          </h3>
          <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Ô TÌM KIẾM SỐ ĐIỆN THOẠI */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest"> Tìm khách hàng (SĐT)</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  className="w-full pl-10 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50"
                  placeholder="Nhập số điện thoại khách..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearchByPhone()}
                />
              </div>
              <button onClick={handleSearchByPhone} className="bg-blue-600 text-white px-5 rounded-xl font-bold text-sm hover:bg-blue-700">
                {isSearching ? <Loader2 className="animate-spin" size={18} /> : "Tìm"}
              </button>
            </div>
          </div>

          {/* DANH SÁCH CA MÁY TÌM THẤY */}
          {foundTickets.length > 0 && !selectedTicket && (
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-slate-500 italic">Chọn một ca để khiếu nại:</p>
              {foundTickets.map(t => (
                <div 
                  key={t.id} 
                  onClick={() => setSelectedTicket(t)}
                  className="p-3 border rounded-xl hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all group"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-blue-600">#{t.ticket_code}</span>
                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded font-bold uppercase">{t.status}</span>
                  </div>
                  <p className="text-sm font-medium mt-1">{t.device?.device_info?.device_name}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                    <Calendar size={12}/> {new Date(t.created_at).toLocaleDateString('vi-VN')}
                    <span className="text-slate-300">|</span>
                    <Wrench size={12}/> {t.assigned_to_name || 'KTV cũ'}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* FORM NHẬP LÝ DO (Chỉ hiện khi đã chọn được Ticket) */}
          {selectedTicket && (
            <div className="animate-in slide-in-from-bottom-4 duration-300 space-y-4 pt-4 border-t">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 flex justify-between items-center">
                <div>
                  <p className="text-emerald-800 font-bold text-sm">Đang chọn ca: #{selectedTicket.ticket_code}</p>
                  <p className="text-emerald-600 text-[11px]">Khách: {selectedTicket.customer?.full_name}</p>
                </div>
                <button onClick={() => setSelectedTicket(null)} className="text-[10px] text-emerald-600 underline font-bold">Đổi ca khác</button>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung khiếu nại</label>
                <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setFormData({...formData, complaintType: 'technician_error'})}
                        className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${formData.complaintType === 'technician_error' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-100 text-slate-400'}`}>
                        <Wrench size={20} /> <span className="text-[10px] font-bold">LỖI KTV</span>
                    </button>
                    <button type="button" onClick={() => setFormData({...formData, complaintType: 'external_factor'})}
                        className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${formData.complaintType === 'external_factor' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-100 text-slate-400'}`}>
                        <Package size={20} /> <span className="text-[10px] font-bold">KHÁCH QUAN</span>
                    </button>
                </div>
                <textarea className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm h-24"
                  placeholder="Lý do khách phàn nàn..."
                  value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})}
                />
              </div>

              <button onClick={handleSubmit} disabled={isSubmitting}
                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50">
                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <><Send size={18} /> Gửi Admin duyệt</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateComplaintModal;