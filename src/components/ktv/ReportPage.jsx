import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft, Camera, Loader2, Mail, CheckCircle, X,
  Wrench, User, BadgeCheck, Plus,
  Trash2, Package, ChevronRight, MapPin, Phone,
  Gauge, ListTodo
} from 'lucide-react';
import axios from 'axios';

const card  = 'bg-white rounded-xl border border-slate-200 shadow-sm p-5';
const label = 'text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 block';
const input = 'w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-slate-50 transition-all';

const TABS = [
  { key: 'info',   label: 'KH & Thiết bị', shortLabel: 'T1: KH',      icon: User       },
  { key: 'detail', label: 'Chi tiết KT',    shortLabel: 'T2: KT',      icon: Wrench     },
  { key: 'photos', label: 'Hình ảnh',       shortLabel: 'T3: Ảnh',     icon: Camera     },
  { key: 'close',  label: 'Đóng ca',        shortLabel: 'T4: Đóng ca', icon: BadgeCheck },
];

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—';

// THÊM TÍNH NĂNG XÓA ẢNH TRỰC TIẾP Ở COMPONENT PHOTO SLOT
const PhotoSlot = ({ id, label: slotLabel, photos, onCapture, onPreview, onDeletePhoto }) => (
  <div>
    <p className="text-xs font-semibold text-slate-600 mb-2">{slotLabel}</p>
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
      {photos.map((img, i) => (
        <div key={i} className="relative shrink-0 group">
          <img
            src={img} alt="preview"
            onClick={() => onPreview(img)}
            className="w-20 h-20 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-90 transition-opacity"
          />
          {/* Nút xóa ảnh */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeletePhoto(id, i);
            }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center bg-slate-900/90 text-white rounded-full shadow-md hover:bg-red-600 border border-white/20 transition-all duration-200 active:scale-90"
            title="Xóa ảnh"
          >
            <X size={10} strokeWidth={3} />
          </button>
        </div>
      ))}
      <button
        onClick={() => onCapture(id)}
        className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 shrink-0 hover:border-blue-400 hover:text-blue-500 transition-all gap-1"
      >
        <Camera size={18} />
        <span className="text-[10px]">Chụp</span>
      </button>
    </div>
  </div>
);

const ReportPage = ({ job, onBack, authConfig }) => {
  const [activeTab, setActiveTab]     = useState('info');
  const [formData, setFormData]       = useState({ tds_in: '', tds_out: '', error_cause: '', handling_detail: '', otp: '' });
  const [photos, setPhotos]           = useState({ before: [], damage: [], after: [] });
  const [activeSlot, setActiveSlot]   = useState(null);
  const [isCameraActive, setCameraOn] = useState(false);
  const [isLoading, setIsLoading]     = useState(false);
  const [isSendingOtp, setSendingOtp] = useState(false);
  const [previewImage, setPreview]    = useState(null);
  const [partsUsed, setPartsUsed]     = useState([]);
  const [feeInfo, setFeeInfo]         = useState(null);
  const [showPartModal, setPartModal] = useState(false);
  const [inventory, setInventory]     = useState([]);
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isCameraActive) return;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => { if (videoRef.current) videoRef.current.srcObject = s; })
      .catch(() => alert('Không thể truy cập camera!'));
  }, [isCameraActive]);

  const ipGeoFallback = async (resolve) => {
    try {
      const d = await axios.get('http://localhost:5000/api/utils/my-location', authConfig).then(r => r.data);
      if (d.lat) return resolve({ lat: d.lat, lng: d.lng, city: d.city, src: 'ip' });
    } catch {}
    resolve(null);
  };

  const getLocation = () => new Promise((resolve) => {
    if (!navigator.geolocation) return ipGeoFallback(resolve);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, src: 'gps' }),
      () => ipGeoFallback(resolve),
      { timeout: 6000, maximumAge: 60000, enableHighAccuracy: false }
    );
  });

  const capturePhoto = async () => {
    const geo = await getLocation();
    let loc;
    if (geo) {
      const tag = geo.src === 'ip' ? `~${geo.city} (IP)` : 'GPS';
      loc = `${tag} Lat:${geo.lat.toFixed(4)} Lng:${geo.lng.toFixed(4)}`;
    } else {
      loc = 'Không lấy được vị trí';
    }
    const time = new Date().toLocaleString('vi-VN');

    const MAX_W = 1280;
    const vw = videoRef.current.videoWidth;
    const vh = videoRef.current.videoHeight;
    const scale = vw > MAX_W ? MAX_W / vw : 1;
    canvasRef.current.width  = Math.round(vw * scale);
    canvasRef.current.height = Math.round(vh * scale);

    const ctx = canvasRef.current.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

    const fontSize = Math.max(14, Math.round(canvasRef.current.width / 50));
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'black'; ctx.fillStyle = 'white';
    const pad = 12, y = canvasRef.current.height - pad;
    ctx.strokeText(time, pad, y - fontSize - 4); ctx.fillText(time, pad, y - fontSize - 4);
    ctx.strokeText(loc,  pad, y);                ctx.fillText(loc,  pad, y);

    const url = canvasRef.current.toDataURL('image/jpeg', 0.6);
    setPhotos(prev => ({ ...prev, [activeSlot]: [...prev[activeSlot], url] }));
    stopCamera();
  };

  const stopCamera = () => {
    setCameraOn(false);
    if (videoRef.current?.srcObject)
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
  };

  const startCapture = (slot) => { setActiveSlot(slot); setCameraOn(true); };

  // HÀM XỬ LÝ XÓA ẢNH THEO VỊ TRÍ INDEX TRONG MẢNG
  const handleDeletePhoto = (slotId, indexToDelete) => {
    setPhotos(prev => ({
      ...prev,
      [slotId]: prev[slotId].filter((_, index) => index !== indexToDelete)
    }));
  };

  const handleRequestOtp = async () => {
    setSendingOtp(true);
    try {
      await axios.post('http://localhost:5000/api/tickets/send-otp', { ticketId: job.id }, authConfig);
      alert('Đã gửi OTP đến email khách hàng!');
    } catch (err) { alert('Lỗi gửi OTP: ' + (err.response?.data?.message || 'Hệ thống bận')); }
    finally { setSendingOtp(false); }
  };

  const handleSubmit = async () => {
    if (!photos.before || photos.before.length === 0) {
      return alert('⚠️ Bắt buộc phải chụp ít nhất 1 ảnh hiện trạng trước khi sửa!');
    }
    if (!photos.after || photos.after.length === 0) {
      return alert('⚠️ Bắt buộc phải chụp ít nhất 1 ảnh nghiệm thu máy đã xử lý xong!');
    }
    if (!formData.otp) return alert('Vui lòng nhập mã OTP khách cung cấp');
    if (!feeInfo) return alert('Vui lòng thực hiện tính phí trước khi gửi báo cáo!');
    
    setIsLoading(true);
    try {
      await axios.post('http://localhost:5000/api/tickets/submit-report', {
        ticket_id: job.id, otpInput: formData.otp,
        tds_in: formData.tds_in, tds_out: formData.tds_out,
        error_cause: formData.error_cause, handling_detail: formData.handling_detail,
        image_original_status: JSON.stringify(photos.before),
        image_damage_location: JSON.stringify(photos.damage),
        image_report_final:    JSON.stringify(photos.after),
        partsUsed, 
        final_service_fee: feeInfo.service_fee, 
        final_parts_fee: feeInfo.parts_fee,
      }, authConfig);
      alert('Báo cáo hoàn thành!');
      onBack();
    } catch (err) { alert(err.response?.data?.message || 'OTP không hợp lệ hoặc lỗi hệ thống'); }
    finally { setIsLoading(false); }
  };

  const handleCalculateFee = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/tickets/calculate-fee',
        { parts: partsUsed, device: job.device }, authConfig);
      setFeeInfo(res.data);
    } catch (err) { alert('Lỗi tính phí: ' + err.response?.data?.message); }
  };

  const loadMyInventory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/inventory/my-parts', authConfig);
      setInventory(res.data);
      setPartModal(true);
    } catch { alert('Không thể tải kho cá nhân'); }
  };

  const addPart = (item) => {
    const ex = partsUsed.find(p => p.part_id === item.part_id);
    if (ex) setPartsUsed(partsUsed.map(p => p.part_id === item.part_id ? { ...p, quantity: p.quantity + 1 } : p));
    else setPartsUsed([...partsUsed, { part_id: item.part_id, part_name: item.part_info.part_name, quantity: 1 }]);
    setPartModal(false);
  };

  const totalPhotos = photos.before.length + photos.damage.length + photos.after.length;
  const tabIdx      = TABS.findIndex(t => t.key === activeTab);

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans">

      {/* CỐ ĐỊNH PHẦN KHUNG CHỤP CAMERA ĐỂ KHÔNG BỊ TRÀN MẤT NÚT */}
      <div className={`fixed inset-0 bg-slate-950 z-[200] flex flex-col ${isCameraActive ? 'flex' : 'hidden'}`}>
        {/* Header camera */}
        <div className="h-14 px-4 flex items-center justify-between bg-black/40 shrink-0">
          <span className="text-white text-xs font-bold uppercase tracking-wider">
            {{ before: 'Trước khi sửa', damage: 'Vị trí hư hỏng', after: 'Ảnh báo cáo hoàn tất' }[activeSlot]}
          </span>
          <button onClick={stopCamera} className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-white/20 active:scale-90 text-white rounded-full transition-all">
            <X size={20} />
          </button>
        </div>
        
        {/* Khung chứa luồng Video chiếm trọn phần thân khả dụng */}
        <div className="flex-1 min-h-0 relative bg-black flex items-center justify-center">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full max-h-full object-contain" 
          />
        </div>
        
        {/* Khung cố định nút chụp ở đáy màn hình, không bao giờ lo tụt khỏi view */}
        <div className="p-4 bg-black/80 flex items-center justify-center shrink-0">
          <button 
            onClick={capturePhoto}
            className="w-full max-w-sm bg-white hover:bg-slate-100 text-slate-950 py-3.5 rounded-xl font-black text-sm tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Camera size={18} />
            XÁC NHẬN CHỤP
          </button>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center gap-3 shrink-0">
        <button onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors">
          <ArrowLeft size={16} />
          <span className="hidden sm:inline">Sự vụ</span>
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-sm font-bold text-slate-800">#{job.ticket_code}</span>
        <span className="ml-auto text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200 font-semibold">
          Đang xử lý
        </span>
      </header>

      {/* Tab bar */}
      <div className="flex border-b border-slate-200 bg-white shrink-0">
        {TABS.map((t, i) => {
          const Icon = t.icon;
          const done = i < tabIdx;
          const curr = i === tabIdx;
          return (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 border-b-2 text-[10px] font-bold transition-all
                ${curr ? 'border-blue-600 text-blue-600' : done ? 'border-emerald-400 text-emerald-600' : 'border-transparent text-slate-400'}`}>
              <Icon size={16} />
              {t.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 max-w-5xl mx-auto">

          {/* TAB 1 */}
          {activeTab === 'info' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className={card}>
                <span className={label}>1. Thông tin khách hàng</span>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-slate-400 block mb-0.5">Họ tên</span>
                    <p className="font-bold text-slate-800 text-base">{job.customer?.full_name || '—'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-xs text-slate-400 block mb-0.5">Điện thoại</span>
                      <a href={`tel:${job.customer?.phone}`} className="font-semibold text-blue-600 flex items-center gap-1">
                        <Phone size={13} /> {job.customer?.phone || '—'}
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block mb-0.5">Địa chỉ</span>
                    <a
                      href={`http://maps.google.com/?q=${encodeURIComponent(job.customer?.address || '')}`}
                      target="_blank" rel="noopener noreferrer"
                      className="text-slate-600 text-xs leading-relaxed flex items-start gap-1 underline"
                    >
                      <MapPin size={12} className="shrink-0 mt-0.5" />
                      {job.customer?.address || '—'}
                    </a>
                  </div>
                </div>
              </div>

              <div className={card}>
                <span className={label}>2. Thông tin thiết bị</span>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-slate-400 block mb-0.5">Tên thiết bị</span>
                    <p className="font-bold text-slate-800">{job.device?.device_info?.device_name || '—'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl">
                    <div>
                      <span className="text-xs text-slate-400 block mb-0.5">Ngày lắp đặt</span>
                      <p className="font-semibold text-slate-700">{fmtDate(job.device?.installation_date)}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block mb-0.5">Hạn bảo hành</span>
                      <p className="font-semibold text-slate-700">{fmtDate(job.device?.expiry_date)}</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block mb-0.5">Serial</span>
                    <p className="font-mono text-slate-600 text-xs">{job.device?.serial_number || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 bg-red-50 border border-red-100 rounded-xl p-4">
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider block mb-2">Mô tả sự cố</span>
                <p className="font-bold text-slate-800 text-sm mb-1">{job.issue_summary || '—'}</p>
                {job.description && <p className="text-xs text-slate-500 italic leading-relaxed">{job.description}</p>}
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button onClick={() => setActiveTab('detail')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm">
                  Tiếp: Chi tiết kỹ thuật <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2 */}
          {activeTab === 'detail' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className={`${card} space-y-4`}>
                <span className={label}>3. Thông số kỹ thuật</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 font-semibold mb-1.5 block">TDS đầu vào (ppm)</label>
                    <input type="number" placeholder="VD: 120" className={input}
                      value={formData.tds_in} onChange={e => setFormData({ ...formData, tds_in: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold mb-1.5 block">TDS đầu ra (ppm)</label>
                    <input type="number" placeholder="VD: 8" className={input}
                      value={formData.tds_out} onChange={e => setFormData({ ...formData, tds_out: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1.5 block">Nguyên nhân lỗi</label>
                  <input type="text" placeholder="Nhập lý do kỹ thuật..." className={input}
                    value={formData.error_cause} onChange={e => setFormData({ ...formData, error_cause: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1.5 block">Biện pháp xử lý</label>
                  <textarea rows={4} placeholder="Nhập cách khắc phục..." className={input}
                    value={formData.handling_detail} onChange={e => setFormData({ ...formData, handling_detail: e.target.value })} />
                </div>
              </div>

              <div className={`${card} space-y-4`}>
                <span className={label}>4. Linh kiện sử dụng & tính phí</span>
                <button onClick={loadMyInventory}
                  className="w-full flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 py-2 rounded-lg text-xs font-semibold transition-colors">
                  <Plus size={13} /> Chọn linh kiện từ túi đồ nghề
                </button>
                {partsUsed.length > 0 ? (
                  <div className="space-y-2">
                    {partsUsed.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg">
                        <span className="text-xs font-semibold text-blue-800">
                          {item.part_name} <span className="text-blue-500">(x{item.quantity})</span>
                        </span>
                        <button onClick={() => setPartsUsed(partsUsed.filter((_, i) => i !== idx))}
                          className="text-red-400 hover:text-red-600 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic text-center py-2">Chưa chọn linh kiện nào</p>
                )}
                <button onClick={handleCalculateFee}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-1.5">
                  <Gauge size={13} /> KIỂM TRA CHI PHÍ
                </button>
                {feeInfo && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-1.5">
                    {[
                      ['Phí dịch vụ', feeInfo.service_fee],
                      ['Phí linh kiện', feeInfo.parts_fee],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-xs text-slate-600">
                        <span>{k}:</span><span className="font-semibold">{v?.toLocaleString()}đ</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm font-bold text-emerald-800 border-t border-emerald-200 pt-2">
                      <span>Tổng cộng:</span><span>{feeInfo.total?.toLocaleString()}đ</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-2 flex justify-between">
                <button onClick={() => setActiveTab('info')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-1.5">
                  <ArrowLeft size={15} /> Quay lại
                </button>
                <button onClick={() => setActiveTab('photos')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm">
                  Tiếp: Hình ảnh <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3 */}
          {activeTab === 'photos' && (
            <div className="space-y-4">
              <div className={card}>
                <span className={label}>5. Hình ảnh nghiệm thu hiện trường</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {[
                    { id: 'before', label: 'Trước khi sửa' },
                    { id: 'damage', label: 'Vị trí hư hỏng' },
                    { id: 'after',  label: 'Ảnh báo cáo hoàn tất' },
                  ].map(slot => (
                    <div key={slot.id} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <PhotoSlot
                        id={slot.id}
                        label={slot.label}
                        photos={photos[slot.id]}
                        onCapture={startCapture}
                        onPreview={setPreview}
                        onDeletePhoto={handleDeletePhoto} // TRUYỀN HÀM XÓA ẢNH XUỐNG ĐÂY
                      />
                      <p className="text-[10px] text-slate-400 mt-2 text-right">
                        {photos[slot.id].length} ảnh
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <button onClick={() => setActiveTab('detail')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-1.5">
                  <ArrowLeft size={15} /> Quay lại
                </button>
                <button onClick={() => setActiveTab('close')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm">
                  Tiếp: Đóng ca <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 4 */}
          {activeTab === 'close' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className={card}>
                <span className={label}>Tóm tắt sự vụ</span>
                <div className="space-y-2.5">
                  {[
                    ['Khách hàng',   job.customer?.full_name || '—'],
                    ['Thiết bị',     job.device?.device_info?.device_name || '—'],
                    ['TDS vào / ra', `${formData.tds_in || '—'} / ${formData.tds_out || '—'} ppm`],
                    ['Ảnh đã chụp',  `${totalPhotos} ảnh`],
                    ['Linh kiện',    partsUsed.length > 0 ? `${partsUsed.length} loại` : 'Không có'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                      <span className="text-xs text-slate-400">{k}</span>
                      <span className="text-xs font-semibold text-slate-800">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 space-y-1.5">
                  {[
                    { ok: !!formData.error_cause,     label: 'Đã nhập nguyên nhân lỗi' },
                    { ok: !!formData.handling_detail, label: 'Đã nhập biện pháp xử lý' },
                    { ok: totalPhotos > 0,            label: 'Đã chụp ảnh nghiệm thu' },
                  ].map(c => (
                    <div key={c.label} className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${c.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-400'}`}>
                      <CheckCircle size={13} className={c.ok ? 'text-emerald-500' : 'text-slate-300'} />
                      {c.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${card} space-y-4`}>
                <span className={label}>6. Xác thực OTP & hoàn tất</span>
                <button onClick={handleRequestOtp} disabled={isSendingOtp}
                  className="w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60">
                  {isSendingOtp ? <Loader2 className="animate-spin" size={15} /> : <Mail size={15} />}
                  {isSendingOtp ? 'Đang gửi...' : 'Gửi mã OTP đến Email khách'}
                </button>
                <input type="text" placeholder="Nhập mã OTP"
                  className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-center font-bold tracking-[0.5em] text-xl outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-500 transition-all"
                  onChange={e => setFormData({ ...formData, otp: e.target.value })} />
                <button onClick={handleSubmit} disabled={isLoading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-60">
                  {isLoading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
                  {isLoading ? 'ĐANG XỬ LÝ...' : 'Xác thực & Hoàn thành sự vụ'}
                </button>
              </div>

              <div className="lg:col-span-2">
                <button onClick={() => setActiveTab('photos')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-1.5">
                  <ArrowLeft size={15} /> Quay lại Hình ảnh
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Preview ảnh */}
      {previewImage && (
        <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
          onClick={() => setPreview(null)}>
          <img src={previewImage} className="max-w-full max-h-full object-contain rounded-2xl" alt="Preview" />
          <button className="absolute top-5 right-5 bg-white/20 hover:bg-white/30 text-white p-2.5 rounded-full transition-colors"
            onClick={() => setPreview(null)}>
            <X size={20} />
          </button>
          <p className="absolute bottom-6 text-white/50 text-xs">Chạm để đóng</p>
        </div>
      )}

      {/* Modal linh kiện */}
      {showPartModal && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-end md:items-center justify-center">
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full md:max-w-sm p-5 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Package size={16} className="text-blue-600" /> Chọn linh kiện
              </h3>
              <button onClick={() => setPartModal(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {inventory.length > 0 ? inventory.map(item => (
                <div key={item.part_id}
                  className="flex justify-between items-center p-3 border border-slate-100 rounded-xl bg-slate-50 hover:border-blue-300 transition-colors">
                  <div>
                    <p className="font-semibold text-sm text-slate-800">{item.part_info?.part_name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Tồn: {item.quantity}</p>
                  </div>
                  <button onClick={() => addPart(item)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                    CHỌN
                  </button>
                </div>
              )) : (
                <p className="text-sm text-center text-slate-400 py-8">Không có linh kiện trong kho</p>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ReportPage;