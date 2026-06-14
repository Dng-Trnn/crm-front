import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StockTable from './StockTable';

const WarehouseRequest = ({ ticketId, authConfig }) => {
  const [stock, setStock] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/warehouse/stock', authConfig);
      setStock(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAdd = (item) => {
    const existing = cart.find(c => c.part_name === item.part_name);
    if (existing) {
      setCart(cart.map(c => c.part_name === item.part_name ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { part_name: item.part_name, quantity: 1 }]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* BÊN TRÁI: DANH SÁCH LINH KIỆN */}
      <div className="lg:col-span-2">
        <StockTable 
          stock={stock.filter(s => s.part_name.toLowerCase().includes(searchTerm.toLowerCase()))}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onAddClick={handleAdd}
        />
      </div>

      {/* BÊN PHẢI: GIỎ HÀNG XÁC NHẬN */}
      <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm h-fit sticky top-8">
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Yêu cầu hiện tại</h3>
        {cart.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Chưa có linh kiện nào được chọn...</p>
        ) : (
          <div className="flex flex-col gap-4">
            {cart.map(c => (
              <div key={c.part_name} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                <span className="text-sm font-bold text-slate-700">{c.part_name}</span>
                <span className="bg-white px-3 py-1 rounded-lg text-xs font-black shadow-sm">x{c.quantity}</span>
              </div>
            ))}
            <button className="mt-4 w-full h-14 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
              Xác nhận yêu cầu
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WarehouseRequest;