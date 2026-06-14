import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  FileText, Eye, User, Tablet, Package, X, 
  MapPin, Phone, Calendar, ShieldCheck, Activity, Info,
  CheckCircle, Ban, Loader2, Plus
} from 'lucide-react';
import CreateComplaintModal from './CreateComplaintModal';
const ComplaintList = ({ authConfig }) => {
  const [complaints, setComplaints] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedComplaint, setSelectedComplaint] = useState(null); // Lưu cả object khiếu nại
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/tickets/complaints', authConfig);
      setComplaints(res.data.data || []);
    } catch (err) {
      console.error("Lỗi tải khiếu nại:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Hàm xử lý Duyệt hoặc Từ chối
const handleAction = async (id, status) => {
  const confirmMsg = status === 'Approved' 
    ? "Duyệt khiếu nại này sẽ tự động tạo một ca lặp mới cho KTV. Bạn đồng ý?" 
    : "Từ chối khiếu nại này và đóng yêu cầu?";
  
  if (!window.confirm(confirmMsg)) return;

  setIsSubmitting(true);
  try {
    if (status === 'Approved') {
      const res = await axios.patch(
        `http://localhost:5000/api/tickets/approve-reopen/${id}`, 
        { complaintId: id },
        authConfig
      );
      alert(`Thành công! Đã tạo ca lặp mới: ${res.data.newTicketCode}`);
    } else {
      // GỌI ĐÚNG ĐƯỜNG DẪN CÓ /reject Ở CUỐI
      await axios.patch(
        `http://localhost:5000/api/tickets/complaints/${id}/reject`, 
        {}, 
        authConfig
      );
      alert("Đã từ chối khiếu nại.");
    }

    setSelectedComplaint(null);
    fetchComplaints();
  } catch (err) {
    console.error("Lỗi:", err);
    alert(err.response?.data?.message || "Có lỗi xảy ra khi xử lý.");
  } finally {
    setIsSubmitting(false);
  }
};

  const renderImageGroup = (imageData) => {
    try {
      if (!imageData) return <p className="text-[10px] text-slate-300 italic">Không có ảnh</p>;
      const images = typeof imageData === 'string' ? JSON.parse(imageData) : imageData;
      if (!Array.isArray(images) || images.length === 0) return <p className="text-[10px] text-slate-300 italic">Không có ảnh</p>;

      return images.map((url, idx) => (
        <img 
          key={idx} src={url} alt="technical"
          className="w-24 h-24 object-cover rounded-lg border border-slate-200 shadow-sm flex-shrink-0 hover:scale-105 transition-transform cursor-pointer" 
          onClick={() => setPreviewImage(url)}
        />
      ));
    } catch (e) { return <p className="text-[10px] text-red-400 italic">Lỗi ảnh</p>; }
  };

  const selectedTicket = selectedComplaint?.ticket;

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <h2 className="font-bold text-slate-800 flex items-center gap-2">
          <FileText size={20} className="text-blue-600" /> Danh sách khiếu nại chờ duyệt
        </h2>
        {/* NÚT TẠO MỚI DÀNH CHO CSKH */}
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
        >
          <Plus size={18} /> Tạo khiếu nại
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500 uppercase text-[10px] font-bold tracking-wider">
              <th className="px-6 py-4">Mã sự vụ</th>
              <th className="px-6 py-4">Người khiếu nại</th>
              <th className="px-6 py-4">Lý do</th>
              <th className="px-6 py-4 text-center">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {complaints.map(c => (
              <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-6 py-4 font-bold text-blue-600">#{c.ticket?.ticket_code}</td>
                <td className="px-6 py-4 font-medium text-slate-700">{c.creator?.full_name}</td>
                <td className="px-6 py-4 italic text-slate-500">"{c.reason}"</td>
                <td className="px-6 py-4 text-center">
                  <button onClick={() => setSelectedComplaint(c)} className="bg-white border border-slate-200 text-slate-600 p-2 rounded-lg hover:border-blue-600 hover:text-blue-600 shadow-sm">
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl max-h-[92vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10 rounded-t-2xl">
              <h3 className="font-black text-slate-800 uppercase">Chi tiết khiếu nại #{selectedTicket?.ticket_code}</h3>
              <button onClick={() => setSelectedComplaint(null)}><X size={24} className="text-slate-400" /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-8 flex-1">
              {/* Tầng 1: Khách hàng */}
              <section className="relative pl-6 border-l-2 border-blue-500">
                <div className="absolute -left-3 top-0 bg-blue-500 text-white p-1 rounded-full"><User size={12}/></div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">1. Khách hàng</h4>
                <div className="bg-slate-50 p-4 rounded-xl text-sm space-y-1">
                  <p className="font-bold">{selectedTicket?.customer?.full_name}</p>
                  <p className="text-slate-500 flex items-center gap-1"><Phone size={14}/> {selectedTicket?.customer?.phone}</p>
                  <p className="text-slate-500 flex items-center gap-1"><MapPin size={14}/> {selectedTicket?.customer?.address}</p>
                </div>
              </section>

              {/* Tầng 2: Thiết bị */}
              <section className="relative pl-6 border-l-2 border-purple-500">
                <div className="absolute -left-3 top-0 bg-purple-500 text-white p-1 rounded-full"><Tablet size={12}/></div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">2. Thiết bị</h4>
                <div className="grid grid-cols-2 gap-4 bg-purple-50/30 p-4 rounded-xl text-sm">
                  <div><p className="text-[10px] font-bold text-slate-400 uppercase">Tên máy</p><p className="font-bold">{selectedTicket?.device?.device_info?.device_name}</p></div>
                  <div><p className="text-[10px] font-bold text-slate-400 uppercase">Ngày lắp</p><p>{selectedTicket?.device?.installation_date}</p></div>
                </div>
              </section>

              {/* Tầng 3: Kỹ thuật */}
              <section className="relative pl-6 border-l-2 border-amber-500">
                <div className="absolute -left-3 top-0 bg-amber-500 text-white p-1 rounded-full"><Activity size={12}/></div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">3. Thông số kỹ thuật</h4>
                <div className="bg-amber-50/30 p-4 rounded-xl text-sm space-y-2">
                  <p><span className="font-bold">Nguyên nhân:</span> {selectedTicket?.technical_report?.error_cause}</p>
                  <p><span className="font-bold">Xử lý:</span> {selectedTicket?.technical_report?.handling_detail}</p>
                  <p className="font-black text-amber-700 bg-white inline-block px-2 py-1 rounded border border-amber-200">
                    TDS: {selectedTicket?.technical_report?.tds_in} IN / {selectedTicket?.technical_report?.tds_out} OUT
                  </p>
                </div>
              </section>

              {/* Tầng 4: Ảnh hiện trường */}
              <section className="relative pl-6 border-l-2 border-emerald-500">
                <div className="absolute -left-3 top-0 bg-emerald-500 text-white p-1 rounded-full">
                  <Package size={12} />
                </div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
                  4. Ảnh hiện trường ca sự vụ
                </h4>
                
                <div className="space-y-4">
                  {/* 1. Ảnh trước khi sửa chữa */}
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 mb-2 italic flex items-center gap-1">
                      🔍 1. Ảnh hiện trạng trước khi làm
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {renderImageGroup(selectedTicket?.technical_report?.image_original_status)}
                    </div>
                  </div>

                  {/* 2. Ảnh trong quá trình xử lý */}
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 mb-2 italic flex items-center gap-1">
                      ⚙️ 2. Ảnh trong quá trình sửa chữa
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {renderImageGroup(selectedTicket?.technical_report?.image_damage_location)}
                    </div>
                  </div>

                  {/* 3. Ảnh hoàn thành nghiệm thu */}
                  <div>
                    <p className="text-[10px] font-bold text-emerald-600 mb-2 italic flex items-center gap-1">
                      📸 3. Ảnh nghiệm thu cuối cùng (Hoàn thành)
                    </p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {renderImageGroup(selectedTicket?.technical_report?.image_report_final)}
                    </div>
                  </div>
                </div>
              </section>

              {/* Tầng 5: Tài chính (Cập nhật hiển thị chi tiết) */}
              <section className="bg-slate-900 rounded-xl p-5 text-white shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">5. Chi tiết tài chính</h4>
                  <div className="text-right">
                    <p className="text-[9px] uppercase font-bold text-slate-500">Tổng cộng</p>
                    <p className="text-lg font-black text-emerald-400">
                      {Number(
                        (Number(selectedTicket?.technical_report?.service_fee) || 0) + 
                        (Number(selectedTicket?.technical_report?.total_parts_fee) || 0)
                      ).toLocaleString()} đ
                    </p>
                  </div>
                </div>

                {/* Danh sách linh kiện đã dùng */}
                <div className="space-y-3 max-h-[150px] overflow-y-auto custom-scrollbar pr-2 mb-4">
                  {(() => {
                    const rawParts = selectedTicket?.technical_report?.used_parts_json;
                    if (!rawParts) return null;
                    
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

                {/* Phí dịch vụ & Phí linh kiện */}
                <div className="pt-3 border-t border-slate-800 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phí dịch vụ:</span>
                    <span className="font-bold text-white">
                      {Number(selectedTicket?.technical_report?.service_fee || 0).toLocaleString()}đ
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phí linh kiện:</span>
                    <span className="font-bold text-white">
                      {Number(selectedTicket?.technical_report?.total_parts_fee || 0).toLocaleString()}đ
                    </span>
                  </div>
                </div>
              </section>
            </div>


{/* THAO TÁC DUYỆT / TỪ CHỐI */}
            <div className="p-4 border-t bg-slate-50 flex flex-col gap-3 rounded-b-2xl">
              {/* Chú thích nhắc nhở Admin */}
              <div className="flex items-start gap-2 bg-blue-50 p-2 rounded-lg border border-blue-100">
                <Info size={14} className="text-blue-500 mt-0.5 shrink-0" />
                <p className="text-[10px] text-blue-700 leading-tight">
                  Khi bạn nhấn <b>Duyệt</b>, hệ thống sẽ thực hiện nhân bản thông tin ca cũ sang một dòng Ticket mới với trạng thái <b>"Chờ điều phối"</b>.
                </p>
              </div>

              <div className="flex gap-3 mt-1">
                {/* Nút Từ chối */}
                <button 
                  disabled={isSubmitting}
                  onClick={() => handleAction(selectedComplaint.id, 'Rejected')}
                  className="flex-1 flex items-center justify-center gap-2 py-3 border border-red-200 text-red-600 font-bold rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Ban size={18} /> 
                  <span>Từ chối</span>
                </button>
                
                {/* Nút Duyệt Phê Duyệt */}
                <button 
                  disabled={isSubmitting}
                  onClick={() => handleAction(selectedComplaint.id, 'Approved')}
                  className="flex-[2] flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all disabled:opacity-70 disabled:cursor-wait active:scale-95"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      <span>Đang tạo ca lặp...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      <span>Duyệt & Tạo ca lặp</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
          </div>
        </div>
      )}
      <CreateComplaintModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        authConfig={authConfig}
        onSuccess={fetchComplaints} // Tải lại danh sách sau khi tạo thành công
      />
      {previewImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-zoom-out"
          onClick={() => setPreviewImage(null)} // Bấm ra vùng tối để đóng
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button 
              className="absolute -top-10 right-0 text-white bg-slate-800/80 px-3 py-1.5 rounded-full hover:bg-slate-700 font-bold text-xs shadow transition-all"
              onClick={() => setPreviewImage(null)}
            >
              ✕ Đóng nhanh
            </button>
            <img 
              src={previewImage} 
              alt="Phóng to hiện trường" 
              className="max-w-full max-h-[82vh] object-contain rounded-lg shadow-2xl animate-in fade-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()} // Ngăn sự kiện click vào ảnh làm đóng modal
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintList;