import React, { useState, useEffect } from 'react';
import { X, HardDrive } from 'lucide-react';

const DeviceModal = ({ isOpen, onClose, onSave, deviceData }) => {
  const [formData, setFormData] = useState({
    device_name: '',
    model: '',
    warranty_months: 24,
    image_url: ''
  });

  // Điền dữ liệu cũ khi sửa hoặc reset khi thêm mới
  useEffect(() => {
    if (deviceData) {
      setFormData({
        device_name: deviceData.device_name || '',
        model: deviceData.model || '',
        warranty_months: deviceData.warranty_months || 24,
        image_url: deviceData.image_url || ''
      });
    } else {
      setFormData({ device_name: '', model: '', warranty_months: 24, image_url: '' });
    }
  }, [deviceData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-xl border overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3.5 bg-slate-50 border-b">
          <h3 className="font-black text-slate-700 flex items-center gap-2 text-xs uppercase tracking-wider">
            <HardDrive size={16} className="text-blue-500" />
            {deviceData ? 'Cập nhật thông tin máy' : 'Thêm thiết bị mới'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Tên thiết bị *</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Máy lọc nước Karofi KAD-D66"
              value={formData.device_name}
              onChange={(e) => setFormData({ ...formData, device_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-semibold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Model hiệu máy</label>
            <input
              type="text"
              placeholder="Ví dụ: KAD-D66"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Thời gian bảo hành (Tháng)</label>
            <input
              type="number"
              min="0"
              required
              value={formData.warranty_months}
              onChange={(e) => setFormData({ ...formData, warranty_months: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-semibold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Đường dẫn ảnh (URL hình ảnh)</label>
            <input
              type="url"
              placeholder="https://example.com/image.png"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-mono"
            />
          </div>

          {/* Hộp hành động */}
          <div className="flex justify-end gap-2 pt-3 border-t mt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[10px] uppercase font-black text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-[10px] uppercase font-black text-white bg-slate-900 hover:bg-black rounded-lg shadow-sm transition-colors"
            >
              Lưu thiết bị
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default DeviceModal;