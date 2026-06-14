import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import axios from 'axios';

const RequestPartsModal = ({ job, onClose, authConfig }) => {
    const [parts, setParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [requestCounts, setRequestCounts] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false); 
  useEffect(() => {
    const fetchParts = async () => {
      try {
        setLoading(true);
        const res = await axios.post(
          `http://localhost:5000/api/warehouse/stock-by-ticket`, 
          { ticketId: job.id }, 
          authConfig
        );
        setParts(res.data);
      } catch (err) {
        console.error("Lỗi lấy linh kiện:", err);
        alert("Không thể tải linh kiện: " + (err.response?.data?.message || "Lỗi kết nối"));
      } finally {
        setLoading(false);
      }
    };
    
    if (job?.id) fetchParts();
  }, [job.id, authConfig]);

  const filteredParts = parts.filter(p => 
    p.part_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateCount = (partId, delta) => {
    setRequestCounts(prev => {
      const current = prev[partId] || 0;
      const next = current + delta;
      if (next < 0) return prev;
      return { ...prev, [partId]: next };
    });
  };

  const handleSendRequest = async () => {
    const requestedItems = Object.entries(requestCounts)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => ({ partId: id, quantity: qty }));

    if (requestedItems.length === 0) return alert("Vui lòng chọn ít nhất 1 linh kiện!");

    try {
      // Đảm bảo không dùng JSON.stringify ở đây
      const payload = {
        ticketId: job.id,
        parts: requestedItems 
      };

      await axios.post(
        `http://localhost:5000/api/warehouse/parts/request`, 
        payload, 
        authConfig
      );
      
      alert("Yêu cầu vật tư thành công!");
      onClose();
    } catch (err) {
      console.error(err);
      alert("Lỗi: " + (err.response?.data?.message || "Có lỗi xảy ra"));
    }
};

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999] p-0">
      {/* Khung ngoài vuông vức */}
      <div className="bg-white p-8 w-full max-w-[800px] h-[90vh] flex flex-col shadow-2xl border-2 border-slate-900 rounded-none">
        
        <h2 className="font-black text-3xl mb-6 text-slate-900 uppercase tracking-tight">
          Yêu cầu vật tư: #{job.ticket_code}
        </h2>
        
        {/* Tìm kiếm bo tròn nhẹ */}
        <div className="mb-6">
          <input 
            type="text"
            placeholder="🔍 Tìm kiếm linh kiện..."
            className="w-full p-4 border-2 border-slate-200 rounded-lg outline-none focus:border-slate-900 transition-all font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-slate-400 font-bold border-2 border-slate-200 rounded-lg">
            ĐANG TẢI...
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3">
            {filteredParts.length > 0 ? filteredParts.map((p) => (
              // Các item bên trong bo tròn nhẹ
              <div key={p.id} className="flex justify-between items-center p-4 border border-slate-200 rounded-xl bg-white hover:border-slate-400 transition-all">
                <p className="font-bold text-slate-800">{p.part_name}</p>
                
                {/* Nút cộng trừ bo tròn */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleUpdateCount(p.id, -1)} 
                    className="w-10 h-10 bg-slate-100 rounded-lg font-black text-slate-600 hover:bg-slate-200"
                  >-</button>
                  <span className="font-black w-8 text-center text-lg">{requestCounts[p.id] || 0}</span>
                  <button 
                    onClick={() => handleUpdateCount(p.id, 1)} 
                    className="w-10 h-10 bg-slate-900 text-white rounded-lg font-black hover:bg-black"
                  >+</button>
                </div>
              </div>
            )) : (
              <p className="text-center text-slate-500 py-10 font-bold">KHÔNG TÌM THẤY LINH KIỆN.</p>
            )}
          </div>
        )}
        
        {/* Nút ngoài cùng vẫn vuông */}
        <div className="mt-6 flex gap-3 pt-6 border-t-2 border-slate-100">
          <button 
            onClick={onClose} 
            className="flex-1 py-4 font-black text-slate-500 border-2 border-slate-200 rounded-none hover:bg-slate-50 uppercase"
          >Hủy</button>
          <button 
            onClick={handleSendRequest} 
            disabled={isSubmitting} // Vô hiệu hóa nút khi đang gửi
            className={`flex-1 py-4 font-black rounded-none uppercase transition-all 
                ${isSubmitting 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : 'bg-slate-900 text-white hover:bg-black active:scale-[0.98]'}`}
        >
            {isSubmitting ? 'ĐANG GỬI...' : 'Gửi yêu cầu'}
        </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default RequestPartsModal;