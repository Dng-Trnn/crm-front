import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

const RegionModal = ({ isOpen, onClose, onSave, regionData }) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (regionData) setName(regionData.region_name);
    else setName('');
  }, [regionData, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-black uppercase text-xs tracking-widest">{regionData ? 'Cập nhật' : 'Thêm mới'}</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <input 
          className="w-full p-2 border rounded-lg mb-4 text-sm" 
          placeholder="Tên khu vực" 
          value={name} 
          onChange={e => setName(e.target.value)} 
        />
        <button onClick={() => onSave({ region_name: name })} className="w-full bg-blue-600 text-white py-2 rounded-lg font-black uppercase text-[10px] tracking-widest">
          <Save size={14} className="inline mr-2" /> Lưu khu vực
        </button>
      </div>
    </div>
  );
};
export default RegionModal;