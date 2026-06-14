import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Wrench, MapPin, Compass } from 'lucide-react'; // Thêm icon Compass (La bàn/GPS)

const CustomerModal = ({ isOpen, onClose, onSave, authConfig }) => {
  const [deviceCatalog, setDeviceCatalog] = useState([]); 
  const [isLocating, setIsLocating] = useState(false); // Trạng thái hiệu ứng đang tìm tọa độ
  const [formData, setFormData] = useState({
    full_name: '', email: '', phone: '', phone_2: '', phone_3: '', address: '',
    lat_location: '', lng_location: '',
    device_id: '', serial_number: '', install_date: new Date().toISOString().split('T')[0]
  });

  // Tải danh mục máy gốc
  useEffect(() => {
    if (isOpen) {
      const loadCatalog = async () => {
        try {
          const res = await axios.get('http://localhost:5000/api/devices', authConfig);
          setDeviceCatalog(res.data);
          if (res.data.length > 0) {
            setFormData(prev => ({ ...prev, device_id: res.data[0].id }));
          }
        } catch (err) {
          console.error('Không thể tải danh mục máy:', err);
        }
      };
      loadCatalog();
      setFormData({
        full_name: '', email: '', phone: '', phone_2: '', phone_3: '', address: '',
        lat_location: '', lng_location: '',
        device_id: '', serial_number: '', install_date: new Date().toISOString().split('T')[0]
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // 🌐 Hàm tự động tìm tọa độ dựa trên Địa chỉ đã nhập
  const handleGetCoords = async () => {
    if (!formData.address.trim()) {
      return alert("Vui lòng nhập địa chỉ lắp đặt trước khi tìm tọa độ!");
    }
    
    setIsLocating(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.address)}`);
      const data = await res.json();
      
      if (data && data.length > 0) {
        setFormData({ 
          ...formData, 
          lat_location: data[0].lat, 
          lng_location: data[0].lon 
        });
        alert("Đã định vị thành công tọa độ trên bản đồ!");
      } else {
        alert("Không tìm thấy tọa độ tương ứng với địa chỉ này. Bạn có thể tự nhập tay!");
      }
    } catch (error) {
      console.error(error);
      alert("Lỗi kết nối dịch vụ bản đồ!");
    } finally {
      setIsLocating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Chuẩn hóa dữ liệu trước khi POST lên Backend
    const cleanFormData = {
      ...formData,
      lat_location: formData.lat_location ? parseFloat(formData.lat_location) : null,
      lng_location: formData.lng_location ? parseFloat(formData.lng_location) : null,
      email: formData.email.trim() || null,
      phone_2: formData.phone_2.trim() || null,
      phone_3: formData.phone_3.trim() || null,
      serial_number: formData.serial_number.trim().toUpperCase()
    };

    onSave(cleanFormData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl shadow-xl border overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3.5 bg-slate-50 border-b shrink-0">
          <h3 className="font-black text-slate-700 flex items-center gap-2 text-xs uppercase tracking-wider">
            <Wrench size={16} className="text-blue-500" />
            Ghi nhận thông tin lắp đặt máy mới
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-left">
          
          {/* PHẦN I: KHÁCH HÀNG */}
          <div>
            <span className="text-[11px] font-black text-blue-600 uppercase tracking-widest block border-b pb-1 mb-3">I. Khách hàng sử dụng</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Họ và tên khách hàng *</label>
                <input type="text" required value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-semibold"/>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Số điện thoại chính *</label>
                <input type="text" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-semibold"/>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">SĐT dự phòng 2</label>
                <input type="text" value={formData.phone_2} onChange={e => setFormData({...formData, phone_2: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white"/>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">SĐT dự phòng 3</label>
                <input type="text" value={formData.phone_3} onChange={e => setFormData({...formData, phone_3: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white"/>
              </div>

              {/* 🏠 Ô NHẬP ĐỊA CHỈ TÍCH HỢP NÚT TÌM GPS */}
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Địa chỉ lắp đặt thực tế *</label>
                <div className="relative flex items-center">
                  <input 
                    type="text" 
                    required 
                    placeholder="Ví dụ: 123 Đường Trần Hưng Đạo, Quận 1, TP Hồ Chí Minh"
                    value={formData.address} 
                    onChange={e => setFormData({...formData, address: e.target.value})} 
                    className="w-full pl-3 pr-24 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-medium"
                  />
                  {/* Nút bấm Icon kích hoạt hàm quét GPS */}
                  <button
                    type="button"
                    onClick={handleGetCoords}
                    disabled={isLocating}
                    className={`absolute right-1 px-2.5 py-1 text-[9px] uppercase font-black rounded-md flex items-center gap-1 transition-all ${
                      isLocating 
                        ? 'bg-slate-200 text-slate-400 cursor-wait' 
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                    }`}
                    title="Bấm để quét tọa độ tự động qua địa chỉ"
                  >
                    <Compass size={12} className={isLocating ? 'animate-spin' : ''} />
                    {isLocating ? 'Đang quét...' : 'Lấy GPS'}
                  </button>
                </div>
              </div>

              {/* Ô hiển thị Vĩ độ */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Tọa độ Vĩ độ (Latitude GPS)</label>
                <input 
                  type="number" 
                  step="any" 
                  placeholder="Sẽ tự động điền hoặc nhập tay..." 
                  value={formData.lat_location} 
                  onChange={e => setFormData({...formData, lat_location: e.target.value})} 
                  className="w-full px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs focus:outline-none font-mono text-slate-700"
                />
              </div>

              {/* Ô hiển thị Kinh độ */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Tọa độ Kinh độ (Longitude GPS)</label>
                <input 
                  type="number" 
                  step="any" 
                  placeholder="Sẽ tự động điền hoặc nhập tay..." 
                  value={formData.lng_location} 
                  onChange={e => setFormData({...formData, lng_location: e.target.value})} 
                  className="w-full px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs focus:outline-none font-mono text-slate-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Địa chỉ Email</label>
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-mono"/>
              </div>
            </div>
          </div>

          {/* PHẦN II: THIẾT BỊ */}
          <div>
            <span className="text-[11px] font-black text-blue-600 uppercase tracking-widest block border-b pb-1 mb-3">II. Thiết bị lắp đặt kỹ thuật</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Chọn loại máy gốc trong kho danh mục *</label>
                <select value={formData.device_id} onChange={e => setFormData({...formData, device_id: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-bold text-slate-800">
                  {deviceCatalog.map(d => (
                    <option key={d.id} value={d.id}>{d.device_name} (Model: {d.model || 'N/A'})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Mã Serial của máy *</label>
                <input type="text" required placeholder="Nhập số Serial máy" value={formData.serial_number} onChange={e => setFormData({...formData, serial_number: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-mono uppercase font-bold"/>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Ngày hoàn thành lắp đặt thực tế *</label>
                <input type="date" required value={formData.install_date} onChange={e => setFormData({...formData, install_date: e.target.value})} className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white font-semibold"/>
              </div>
            </div>
          </div>

          {/* Hộp điều khiển */}
          <div className="flex justify-end gap-2 pt-3 border-t sticky bottom-0 bg-white">
            <button type="button" onClick={onClose} className="px-4 py-2 text-[10px] uppercase font-black text-slate-500 hover:bg-slate-100 rounded-lg">Hủy</button>
            <button type="submit" className="px-4 py-2 text-[10px] uppercase font-black text-white bg-slate-900 hover:bg-black rounded-lg shadow-sm">Ghi nhận dữ liệu</button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default CustomerModal;