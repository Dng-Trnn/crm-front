import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { X, MapPin, Loader2, CheckCircle2 } from 'lucide-react';

const UserModal = ({ isOpen, onClose, onSave, userData, authConfig }) => {
  const [form, setForm] = useState({});
  const [regions, setRegions] = useState([]);
  const [geoStatus, setGeoStatus] = useState('idle');

  useEffect(() => {
    if (isOpen) {
      // Fetch danh sách vùng
      axios.get('http://localhost:5000/api/regions', authConfig)
        .then(res => setRegions(res.data))
        .catch(err => console.error("Lỗi tải danh sách vùng:", err));

      // Khởi tạo form: Nếu sửa thì dùng dữ liệu cũ, nếu thêm mới thì để trống
      setForm(userData || { 
        full_name: '', username: '', password: '', address: '', 
        phone: '', email: '', max_load: 5, role: 'technician', region_id: '' 
      });
      setGeoStatus('idle');
    }
  }, [isOpen, userData]);

  const handleGeocode = async () => {
    if (!form.address) return;
    setGeoStatus('loading');
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(form.address)}&format=json&limit=1`);
      if (res.data.length > 0) {
        // Cập nhật tọa độ vào form
        setForm(prev => ({
          ...prev, 
          last_lat: res.data[0].lat, 
          last_lng: res.data[0].lon
        }));
        setGeoStatus('success');
      } else { 
        setGeoStatus('error'); 
      }
    } catch { 
      setGeoStatus('error'); 
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Gửi toàn bộ form state cho API xử lý
    onSave(form);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl p-8 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black">{userData ? 'Sửa thông tin nhân viên' : 'Thêm nhân viên mới'}</h2>
          <button onClick={onClose}><X size={20} className="text-slate-400"/></button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          {/* Hàng 1 */}
  <input required placeholder="Họ tên" className="p-3 border rounded-xl" value={form.full_name || ''} onChange={e => setForm({...form, full_name: e.target.value})} />
  <input required placeholder="Username" className="p-3 border rounded-xl" value={form.username || ''} onChange={e => setForm({...form, username: e.target.value})} />

  {/* Hàng 2: Role và SĐT nằm cùng 1 dòng */}
  <select className="p-3 border rounded-xl" value={form.role || 'technician'} onChange={e => setForm({...form, role: e.target.value})}>
    <option value="admin">Admin</option>
    <option value="dispatcher">Dispatcher</option>
    <option value="technician">Technician</option>
    <option value="warehouse">Warehouse</option>
  </select>
  <input required placeholder="SĐT" className="p-3 border rounded-xl" value={form.phone || ''} onChange={e => setForm({...form, phone: e.target.value})} />

  {/* Hàng 3 */}
  <input type="email" className="col-span-2 p-3 border rounded-xl" placeholder="Email" value={form.email || ''} onChange={e => setForm({...form, email: e.target.value})} />
          
          <div className="col-span-2 relative">
            <div className="flex gap-2">
              <input required placeholder="Địa chỉ" className="flex-1 p-3 border rounded-xl" value={form.address || ''} onChange={e => setForm({...form, address: e.target.value})} />
              <button type="button" onClick={handleGeocode} className={`px-4 rounded-xl ${geoStatus === 'success' ? 'bg-green-100 text-green-600' : 'bg-blue-600 text-white'}`}>
                {geoStatus === 'loading' ? <Loader2 className="animate-spin" /> : geoStatus === 'success' ? <CheckCircle2 /> : <MapPin size={20} />}
              </button>
            </div>
            {form.last_lat && <p className="text-[10px] text-blue-500 mt-1 pl-2">Tọa độ: {form.last_lat}, {form.last_lng}</p>}
          </div>

          <select className="p-3 border rounded-xl" value={form.region_id || ''} onChange={e => setForm({...form, region_id: e.target.value})}>
            <option value="">Chọn khu vực</option>
            {regions.map(r => <option key={r.id} value={r.id}>{r.region_name}</option>)}
          </select>

          <input type="number" placeholder="Max Load" className="p-3 border rounded-xl" value={form.max_load || 5} onChange={e => setForm({...form, max_load: e.target.value})} />
          
          {!userData && (
            <input required type="password" placeholder="Mật khẩu" className="col-span-2 p-3 border rounded-xl" onChange={e => setForm({...form, password: e.target.value})} />
          )}
          
          <div className="col-span-2 flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="px-6 py-3 text-slate-500">Hủy</button>
            <button type="submit" className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold">Lưu dữ liệu</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;