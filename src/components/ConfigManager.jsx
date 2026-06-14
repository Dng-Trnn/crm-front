import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, Loader2 } from 'lucide-react';

const ConfigManager = ({ authConfig }) => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingValue, setEditingValue] = useState({});

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/configs', authConfig);
      setConfigs(res.data);
    } catch (err) { console.error("Lỗi:", err); }
  };

  const handleUpdate = async (key) => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/configs/${key}`, 
        { value: editingValue[key] }, authConfig);
      alert("Cập nhật thành công!");
      fetchConfigs();
    } catch (err) { alert("Lỗi cập nhật!"); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-6 bg-white rounded-2xl border shadow-sm">
      <h2 className="text-xl font-black mb-6 uppercase text-slate-800">Cấu hình hệ thống</h2>
      <div className="space-y-4">
        {configs.map((cfg) => (
          <div key={cfg.id} className="grid grid-cols-12 gap-4 items-center p-4 bg-slate-50 rounded-xl">
            <div className="col-span-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase">{cfg.key}</p>
              <p className="text-xs font-medium text-slate-600">{cfg.description}</p>
            </div>
            <div className="col-span-6">
              <input 
                defaultValue={cfg.value}
                onChange={(e) => setEditingValue({...editingValue, [cfg.key]: e.target.value})}
                className="w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="col-span-2 text-right">
              <button 
                onClick={() => handleUpdate(cfg.key)}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {loading ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConfigManager;