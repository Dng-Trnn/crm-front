import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, RefreshCw, X, ArrowUpCircle } from 'lucide-react';

// --- COMPONENT MODAL NHẬP THÊM ---
const UpdateStockModal = ({ item, onClose, authConfig, onSave }) => {
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleUpdate = async () => {
  if (!quantity || Number(quantity) <= 0) return setMessage("❌ Nhập số lượng hợp lệ!");
  setLoading(true);
  try {
    //console.log("Đang gửi ID:", item.id, "Số lượng:", quantity);
    
    // Ép kiểu quantity về Number
    await axios.put('http://localhost:5000/api/warehouse/stock/update', { 
      id: item.id, 
      quantity_to_add: Number(quantity) 
    }, authConfig);
    
    setMessage("✅ Cập nhật thành công!");
    setTimeout(() => { onSave(); onClose(); }, 800);
  } catch (err) {
    // Sửa lỗi hiển thị thông báo
    setMessage("❌ Lỗi: " + (err.response?.data?.message || err.message));
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-xs border border-slate-200 animate-in fade-in zoom-in duration-200">
        <h2 className="text-[11px] font-black text-slate-800 mb-4 uppercase tracking-wider italic">Nhập thêm: {item.part_name}</h2>
        {message && <div className={`mb-4 p-2 rounded-lg text-[10px] font-bold text-center ${message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{message}</div>}
        <input autoFocus type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg font-bold mb-4 outline-none focus:border-indigo-500" placeholder="Số lượng nhập..." onChange={e => setQuantity(e.target.value)} />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 text-[10px] font-black uppercase bg-slate-100 rounded-lg hover:bg-slate-200">Hủy</button>
          <button onClick={handleUpdate} disabled={loading} className="flex-1 py-2 text-[10px] font-black uppercase bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            {loading ? "..." : "Xác nhận"}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENT MODAL THÊM MỚI ---
const AddStockModal = ({ onClose, authConfig, onSave }) => {
  const [formData, setFormData] = useState({ part_name: '', quantity_in_stock: '', price: '', selling_price: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async () => {
    if (!formData.part_name || !formData.quantity_in_stock) return setMessage("❌ Nhập đủ Tên & SL!");
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/warehouse/stock/add', formData, authConfig);
      setMessage("✅ Thêm thành công!");
      setTimeout(() => { onSave(); onClose(); }, 800);
    } catch (err) { setMessage("❌ Lỗi: " + (err.response?.data?.error || "Lỗi server")); } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6"><h2 className="text-lg font-black text-slate-800 uppercase italic">Thêm linh kiện mới</h2><button onClick={onClose}><X size={20}/></button></div>
        {message && <div className={`mb-4 p-3 rounded-lg font-bold text-[11px] ${message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{message}</div>}
        <div className="space-y-4">
          <input autoFocus className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg font-bold" placeholder="Tên linh kiện" onChange={e => setFormData({...formData, part_name: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <input type="number" className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-bold" placeholder="Số lượng" onChange={e => setFormData({...formData, quantity_in_stock: e.target.value})} />
            <input type="number" className="p-3 bg-slate-50 border border-slate-200 rounded-lg font-bold" placeholder="Giá nhập" onChange={e => setFormData({...formData, price: e.target.value})} />
          </div>
          <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg font-bold" placeholder="Giá bán" onChange={e => setFormData({...formData, selling_price: e.target.value})} />
        </div>
        <div className="flex gap-3 mt-8"><button onClick={onClose} className="flex-1 py-3 text-slate-500 font-black uppercase text-[10px] bg-slate-100 rounded-lg">Hủy</button><button onClick={handleSubmit} disabled={loading} className="flex-1 py-3 bg-indigo-600 text-white font-black uppercase text-[10px] rounded-lg">{loading ? "ĐANG LƯU..." : "LƯU LINH KIỆN"}</button></div>
      </div>
    </div>
  );
};

// --- COMPONENT CHÍNH ---
const WarehouseInventory = ({ authConfig }) => {
  const [stocks, setStocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchStocks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/warehouse/stock', authConfig);
      setStocks(res.data);
    } catch (err) { console.error("Lỗi tải dữ liệu"); }
  };

  useEffect(() => { fetchStocks(); }, [authConfig]);

  const filteredStocks = stocks.filter(item => item.part_name.toLowerCase().includes(searchTerm.toLowerCase()));
//console.log("Cấu trúc 1 linh kiện đầu tiên:", stocks[0]);
  return (
    <div className="flex flex-col mt-[-10px] w-full bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden min-h-[480px] max-h-[calc(100vh-120px)]">
      <div className="p-4 border-b border-slate-100 bg-white shrink-0">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-black uppercase italic flex items-center gap-2 text-slate-800"><div className="w-1.5 h-5 bg-indigo-600 rounded-full"></div>Tồn kho vật tư</h2>
          <button onClick={() => setIsAddModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 flex items-center gap-2"><Plus size={14} /> Thêm linh kiện</button>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative w-full"><Search className="absolute left-3 top-2.5 text-slate-400" size={16} /><input className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" placeholder="Tìm kiếm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
          <button onClick={fetchStocks} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500"><RefreshCw size={18} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className="bg-[#F8FAFC] border-b border-slate-200 sticky top-0 z-10">
            <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest">
              <th className="p-4 pl-6 text-indigo-700">Tên linh kiện</th>
              <th className="p-4 text-center text-indigo-700">Số lượng</th>
              <th className="p-4 text-indigo-700">Giá nhập</th>
              <th className="p-4 text-indigo-700">Giá bán</th>
              <th className="p-4 text-indigo-700 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredStocks.map((item, index) => (
              <tr key={index} className="hover:bg-indigo-50/30 transition-colors">
                <td className="p-4 pl-6 font-bold text-slate-700 text-sm">{item.part_name}</td>
                <td className={`p-4 font-black text-center ${item.quantity_in_stock < 10 ? 'text-red-600' : 'text-slate-700'}`}>{item.quantity_in_stock}</td>
                <td className="p-4 font-bold text-slate-600 text-sm">{Number(item.price).toLocaleString()}đ</td>
                <td className="p-4 font-bold text-slate-900 text-sm">{Number(item.selling_price).toLocaleString()}đ</td>
                <td className="p-4 text-center">
                  <button onClick={() => setSelectedStock(item)} className="px-3 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-1 mx-auto"><ArrowUpCircle size={12}/> NHẬP THÊM</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAddModalOpen && <AddStockModal onClose={() => setIsAddModalOpen(false)} authConfig={authConfig} onSave={fetchStocks} />}
      {selectedStock && <UpdateStockModal item={selectedStock} onClose={() => setSelectedStock(null)} authConfig={authConfig} onSave={() => { fetchStocks(); setSelectedStock(null); }} />}
    </div>
  );
};

export default WarehouseInventory;