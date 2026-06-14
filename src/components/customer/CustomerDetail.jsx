import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft, Navigation, Smartphone, Mail, MapPin, ShieldAlert, Cpu } from 'lucide-react';

const CustomerDetail = ({ authConfig }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomerDetail = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/customers/${id}`, authConfig);
        setCustomer(res.data);
      } catch (err) {
        console.error('Lỗi khi tải chi tiết khách hàng:', err);
        alert('Không thể tải thông tin khách hàng hoặc ID không tồn tại!');
        navigate('/customers');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCustomerDetail();
  }, [id, authConfig, navigate]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center font-black text-slate-400 uppercase text-[11px] tracking-widest animate-pulse">
          Đang tải dữ liệu khách hàng...
        </div>
      </div>
    );
  }

  if (!customer) return null;

  // Định dạng hiển thị ngày từ YYYY-MM-DD sang DD/MM/YYYY
  const formatDate = (dateStr) => {
    if (!dateStr) return '---';
    return dateStr.split('-').reverse().join('/');
  };

  return (
    <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full text-left">
      
      {/* Header thông tin chung */}
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-[#F8FAFC]">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/customers')} 
            className="p-2 hover:bg-white rounded-xl text-slate-400 border border-transparent hover:border-slate-200 transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          
          <div className="bg-slate-900 w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg uppercase shadow-sm">
            {customer.full_name?.charAt(0) || 'K'}
          </div>
          
          <div>
            <h3 className="font-black text-slate-900 text-base uppercase leading-tight tracking-tight">{customer.full_name}</h3>
            <p className="text-[11px] font-bold text-slate-400 mt-1">Mã khách hàng: #{customer.id}</p>
          </div>
        </div>
      </div>

      {/* Nội dung chi tiết */}
      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* CỘT TRÁI: THÔNG TIN LIÊN HỆ & VỊ TRÍ */}
        <div className="space-y-5">
          <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] border-b pb-2 flex items-center gap-2">
            <MapPin size={12} /> Vị trí & Liên hệ
          </h4>
          
          <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-100 space-y-4">
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Smartphone size={10} /> Số điện thoại chính
              </p>
              <p className="text-sm font-bold text-slate-800 font-mono mt-1">{customer.phone}</p>
            </div>

            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Mail size={10} /> Hòm thư điện tử (Email)
              </p>
              <p className="text-xs font-semibold text-slate-600 font-mono mt-1">{customer.email || 'Chưa cập nhật email'}</p>
            </div>

            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Địa chỉ lắp đặt thực tế</p>
              <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed">{customer.address}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 font-mono text-[11px] text-slate-500 italic">
              <div>Vĩ độ (Lat): {parseFloat(customer.lat_location || 0).toFixed(4)}</div>
              <div>Kinh độ (Lng): {parseFloat(customer.lng_location || 0).toFixed(4)}</div>
            </div>
          </div>

          {/* Nút bấm điều hướng thông minh sang Google Maps */}
          {customer.lat_location && customer.lng_location ? (
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${customer.lat_location},${customer.lng_location}`} 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all shadow-sm"
            >
              <Navigation size={14}/> Chỉ đường trên Google Maps
            </a>
          ) : (
            <div className="text-center p-3 bg-amber-50 text-amber-700 rounded-xl border border-amber-100 text-[11px] font-semibold">
              Khách hàng này chưa được cấu hình tọa độ GPS cụ thể.
            </div>
          )}
        </div>

        {/* CỘT PHẢI: LỊCH SỬ THIẾT BỊ ĐÃ LẮP ĐẶT */}
        <div className="space-y-5">
          <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] border-b pb-2 flex items-center gap-2">
            <Cpu size={12} /> Hệ thống thiết bị đã lắp đặt
          </h4>
          
          <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
            {customer.installations && customer.installations.length > 0 ? (
              customer.installations.map((inst, idx) => (
                <div key={idx} className="p-5 bg-blue-50/30 rounded-2xl border border-blue-100/70 relative overflow-hidden shadow-2xs">
                  
                  {/* Trạng thái bảo hành */}
                  <div className="absolute top-4 right-4">
                    {inst.status === 'active' ? (
                      <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-emerald-200">Còn hạn</span>
                    ) : (
                      <span className="bg-rose-100 text-rose-700 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-rose-200">Hết hạn</span>
                    )}
                  </div>

                  {/* Tên dòng máy lọc */}
                  <p className="text-xs font-black text-slate-800 uppercase mb-4 pr-16 leading-tight">
                    {inst.device_info?.device_name || "Thiết bị chưa phân loại"} 
                    {inst.device_info?.model && <span className="text-slate-400 text-[11px] font-mono lowercase block mt-0.5">Model: {inst.device_info.model}</span>}
                  </p>

                  {/* Chi tiết kỹ thuật */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                      <p className="text-slate-400 uppercase text-[8px] font-black tracking-wider">Mã Serial (S/N)</p>
                      <p className="font-mono font-bold text-slate-700 truncate mt-0.5 uppercase">{inst.serial_number || '---'}</p>
                    </div>
                    
                    <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                      <p className="text-slate-400 uppercase text-[8px] font-black tracking-wider">Ngày lắp đặt</p>
                      <p className="text-slate-700 mt-0.5">{formatDate(inst.installation_date)}</p>
                    </div>

                    <div className="bg-amber-50/50 p-2.5 rounded-xl border border-amber-100/50 col-span-2 flex justify-between items-center text-xs">
                      <p className="text-amber-700 uppercase text-[8px] font-black tracking-wider flex items-center gap-1">
                        <ShieldAlert size={10} /> Mốc hết hạn bảo hành
                      </p>
                      <p className="font-black text-amber-800 font-mono">
                        {formatDate(inst.expiry_date)}
                      </p>
                    </div>
                  </div>

                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 text-xs py-12 font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200 uppercase tracking-wider">
                Chưa ghi nhận thiết bị nào lắp đặt tại nhà khách hàng này.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default CustomerDetail;