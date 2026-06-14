import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

const TicketModal = ({ onClose, authConfig, onSave }) => {
  const [stepData, setStepData] = useState({
    customer: null,
    installations: [],
    suggestedKtvs: []
  });

  const [formData, setFormData] = useState({
    phone: '',
    customer_device_id: '',
    issue_summary: '',
    priority: 'Thường',
    assigned_to: ''
  });

  const [selectedDeviceDetails, setSelectedDeviceDetails] = useState(null);

  // Tự động làm mới danh sách KTV sau mỗi 15 giây để cập nhật tọa độ di chuyển
  useEffect(() => {
    let interval;
    if (formData.phone && stepData.customer) {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`http://localhost:5000/api/tickets/init-data?phone=${formData.phone}`, authConfig);
          setStepData(prev => ({
            ...prev,
            suggestedKtvs: res.data.suggestedKtvs
          }));
        } catch (err) {
          console.error("Lỗi cập nhật vị trí KTV...");
        }
      }, 15000);
    }
    return () => clearInterval(interval);
  }, [formData.phone, stepData.customer, authConfig]);

  const handleCheckCustomer = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tickets/init-data?phone=${formData.phone}`, authConfig);
      setStepData({
        customer: res.data.customer,
        installations: res.data.customer.installations || [],
        suggestedKtvs: res.data.suggestedKtvs
      });
    } catch (err) { alert("Không tìm thấy khách hàng!"); }
  };

  const handleFinalSubmit = async () => {
  try {
    // 1. Gán kết quả vào biến `response`
    const response = await axios.post('http://localhost:5000/api/tickets/create', {
      ...formData,
      customer_id: stepData.customer.id
    }, authConfig);

    // 2. Sử dụng biến `response` để kiểm tra
    if (response.status === 201 || response.status === 200) {
      alert(response.data.message || "Tạo sự vụ thành công!"); 
      onSave(); 
      onClose(); 
    }
  } catch (err) { 
    // Nếu có lỗi, in ra log để xem lỗi cụ thể là gì
    console.error("Lỗi chi tiết:", err);
    alert("Lỗi khi tạo sự vụ!"); 
  }
};

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex justify-center items-center z-[200]">
      <div className="bg-white w-[800px] border border-slate-300 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="font-black uppercase tracking-widest text-sm">Khởi tạo sự vụ mới</h3>
          <button onClick={onClose} className="hover:text-red-500"><X size={20}/></button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {/* Tầng 1: Thông tin khách hàng */}
          <section>
            <h4 className="text-[10px] font-black uppercase text-blue-600 mb-3 tracking-widest">01. Thông tin khách hàng</h4>
            <div className="flex gap-4 mb-4">
              <input 
                className="flex-1 border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-slate-900" 
                placeholder="Nhập SĐT..." 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                onKeyDown={(e) => e.key === 'Enter' && handleCheckCustomer()}
              />
              <button onClick={handleCheckCustomer} className="bg-slate-900 text-white px-6 py-2 text-xs font-bold uppercase transition-none">KIỂM TRA</button>
            </div>
            {stepData.customer && (
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-200 border-dashed">
                <div><label className="text-[10px] block text-slate-400 uppercase">Họ và tên</label><p className="font-bold">{stepData.customer.full_name}</p></div>
                <div><label className="text-[10px] block text-slate-400 uppercase">Địa chỉ</label><p className="font-bold">{stepData.customer.address}</p></div>
              </div>
            )}
          </section>

          {/* Tầng 2: Thông tin thiết bị */}
          <section className={!stepData.customer ? 'opacity-30 pointer-events-none' : ''}>
            <h4 className="text-[10px] font-black uppercase text-blue-600 mb-3 tracking-widest border-l-4 border-blue-600 pl-2">02. Thông tin thiết bị</h4>
            <div className="flex gap-0 border-2 border-slate-900">
              <select 
                className="flex-1 px-3 py-3 text-sm font-bold focus:outline-none bg-white cursor-pointer"
                onChange={(e) => {
                  const id = e.target.value;
                  setFormData({ ...formData, customer_device_id: id });
                  const found = stepData.installations.find(ins => String(ins.id) === String(id));
                  setSelectedDeviceDetails(found);
                }}
                value={formData.customer_device_id}
              >
                <option value="">-- Chọn máy trong danh sách --</option>
                {stepData.installations?.map(ins => (
                  <option key={ins.id} value={ins.id}>{ins.device_info?.device_name} (S/N: {ins.serial_number})</option>
                ))}
              </select>
              <div className="bg-slate-900 text-white px-4 py-3 text-[10px] font-black flex items-center border-l-2 border-slate-900">CHỌN MÁY</div>
            </div>
            <div className="grid grid-cols-2 gap-0 border-2 border-slate-900 border-t-0 bg-slate-50">
              <div className="p-4 border-r-2 border-slate-900">
                <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Ngày lắp đặt</label>
                <p className="font-bold text-sm text-slate-700">{selectedDeviceDetails?.installation_date || "---"}</p>
              </div>
              <div className="p-4">
                <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Hết hạn bảo hành</label>
                <p className="font-black text-sm text-blue-600">{selectedDeviceDetails?.expiry_date || "---"}</p>
              </div>
            </div>
          </section>

          {/* Tầng 3: Điều phối */}
          <section className={!formData.customer_device_id ? 'opacity-30 pointer-events-none' : ''}>
            <h4 className="text-[10px] font-black uppercase text-blue-600 mb-3 tracking-widest">03. Điều phối & Mô tả</h4>
            <div className="space-y-4">
              <input 
                  type="text"
                  className="w-full border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-slate-900" 
                  placeholder="Tóm tắt lỗi (vd: Máy không lên nguồn)..."
                  onChange={(e) => setFormData({...formData, issue_summary: e.target.value})}
                />
                
                {/* Mô tả chi tiết */}
                <textarea 
                  className="w-full border border-slate-300 px-3 py-2 text-sm h-20 focus:outline-none focus:border-slate-900" 
                  placeholder="Mô tả chi tiết tình trạng máy..."
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              <div className="grid grid-cols-2 gap-4">
                <select className="border border-slate-300 px-3 py-2 text-sm" onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                  <option value="Thường">Ưu tiên: Thường</option>
                  <option value="Gấp">Ưu tiên: Cao</option>
                  <option value="Cực gấp">Ưu tiên: Khẩn cấp</option>
                </select>
                <select className="border border-slate-300 px-3 py-2 text-sm font-bold text-orange-600" onChange={(e) => setFormData({...formData, assigned_to: e.target.value})}>
                  <option value="">-- Chọn KTV  --</option>
                  {stepData.suggestedKtvs.map(ktv => (
                    <option key={ktv.id} value={ktv.id}>
                      {ktv.full_name} - {ktv.distance}km (Tải: {ktv.load})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-right">
          <button onClick={onClose} className="px-6 py-2 text-xs font-black uppercase mr-2 border border-slate-300">Hủy</button>
          <button onClick={handleFinalSubmit} className="px-6 py-2 text-xs font-black uppercase bg-blue-600 text-white shadow-lg">Xác nhận tạo ca</button>
        </div>
      </div>
    </div>
  );
};

export default TicketModal; 