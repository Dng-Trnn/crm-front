// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import axios from 'axios';
// import { 
//   Search, MapPin, Wrench, UserCheck, Clock, 
//   AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, X, Filter 
// } from 'lucide-react';

// const TicketCreator = ({ authConfig }) => {
//   const [phone, setPhone] = useState('');
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
  
//   const [recentTickets, setRecentTickets] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [selectedTicket, setSelectedTicket] = useState(null);
  
//   // 1. STATE BỘ LỌC TRẠNG THÁI
//   const [statusTab, setStatusTab] = useState('Tất cả'); // 'Tất cả', 'Chờ điều phối', 'Đang xử lý', 'Hoàn thành'

//   // Form states
//   const [selectedDevice, setSelectedDevice] = useState(null);
//   const [selectedKtv, setSelectedKtv] = useState(null);
//   const [summary, setSummary] = useState('');
//   const [description, setDescription] = useState('');
//   const [priority, setPriority] = useState('Thường');
//   const [appTime, setAppTime] = useState('');

//   const fetchRecentTickets = useCallback(async () => {
//     try {
//       const res = await axios.get('http://localhost:5000/api/tickets', authConfig);
//       setRecentTickets(res.data || []);
//     } catch (err) { console.error("Lỗi tải danh sách"); }
//   }, [authConfig]);

//   useEffect(() => { fetchRecentTickets(); }, [fetchRecentTickets]);

//   // 2. LOGIC LỌC THEO TAB
//   const filteredTickets = useMemo(() => {
//     if (statusTab === 'Tất cả') return recentTickets;
//     return recentTickets.filter(t => t.status === statusTab);
//   }, [recentTickets, statusTab]);

//   // Phân trang dựa trên danh sách đã lọc
//   const ticketsPerPage = 10;
//   const indexOfLastTicket = currentPage * ticketsPerPage;
//   const indexOfFirstTicket = indexOfLastTicket - ticketsPerPage;
//   const currentTickets = filteredTickets.slice(indexOfFirstTicket, indexOfLastTicket);
//   const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);

//   const handleSearch = async () => {
//     if (!phone) return;
//     setLoading(true);
//     try {
//       const res = await axios.get(`http://localhost:5000/api/tickets/init-data?phone=${phone}`, authConfig);
//       setData(res.data);
//       setSelectedDevice(null); setSelectedKtv(null);
//     } catch (err) { alert("Không tìm thấy khách!"); setData(null); }
//     finally { setLoading(false); }
//   };

//   const handleCreateTicket = async () => {
//     if (!selectedDevice || !selectedKtv || !summary || !appTime) {
//       alert("Vui lòng điền đủ thông tin!"); return;
//     }
//     try {
//       const payload = {
//         customer_id: data.customer.id,
//         customer_device_id: selectedDevice,
//         assigned_to: selectedKtv,
//         issue_summary: summary,
//         description, priority,
//         appointment_time: appTime,
//         status: 'Chờ điều phối'
//       };
//       const res = await axios.post('http://localhost:5000/api/tickets/create', payload, authConfig);
//       alert(`✅ Thành công! Mã OTP gửi khách: ${res.data.data.otp_verify}`);
//       setData(null); setPhone(''); fetchRecentTickets();
//     } catch (err) { alert("Lỗi lưu sự vụ!"); }
//   };

//   return (
//     <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500 overflow-hidden">
//       {/* SEARCH HEADER */}
//       <div className="flex gap-4 shrink-0 bg-white p-2 rounded-3xl shadow-sm border border-slate-100">
//         <div className="flex-1 relative">
//           <input className="w-full h-14 pl-12 pr-6 bg-slate-50/50 border-none rounded-2xl text-sm outline-none font-bold text-slate-700" 
//             placeholder="Nhập số điện thoại khách hàng..." value={phone} onChange={e => setPhone(e.target.value)}
//             onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
//           <Search className="absolute left-4 top-4 text-slate-400" size={24} />
//         </div>
//         <button onClick={handleSearch} className="h-14 px-10 bg-blue-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-blue-700 transition-colors">
//           {loading ? 'Đang kiểm tra...' : 'Tìm kiếm & Điều phối'}
//         </button>
//       </div>

//       {!data ? (
//         /* --- BẢNG DANH SÁCH SỰ VỤ --- */
//         <div className="flex-1 flex flex-col bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
//           <div className="p-6 border-b border-slate-50 flex flex-col gap-6">
//               <div className="flex justify-between items-center">
//                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Quản lý sự vụ hiện trường</h3>
//                 <div className="flex items-center gap-2">
//                   <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><ChevronLeft size={18}/></button>
//                   <span className="text-[10px] font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-full">{currentPage} / {totalPages || 1}</span>
//                   <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><ChevronRight size={18}/></button>
//                 </div>
//               </div>

//               {/* 3. TABS PHÂN LOẠI TRẠNG THÁI */}
//               <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl w-fit border border-slate-100">
//                 {['Tất cả', 'Chờ điều phối', 'Đang xử lý', 'Hoàn thành'].map(tab => (
//                   <button
//                     key={tab}
//                     onClick={() => { setStatusTab(tab); setCurrentPage(1); }}
//                     className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
//                       statusTab === tab 
//                       ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-200' 
//                       : 'text-slate-400 hover:text-slate-600'
//                     }`}
//                   >
//                     {tab}
//                   </button>
//                 ))}
//               </div>
//           </div>
          
//           <div className="flex-1 overflow-auto">
//             <table className="w-full text-left border-collapse">
//               <thead className="bg-slate-50/50 sticky top-0 z-10">
//                 <tr>
//                   <th className="p-4 text-[10px] font-black text-slate-400 uppercase pl-8">Mã ca</th>
//                   <th className="p-4 text-[10px] font-black text-slate-400 uppercase">Khách hàng</th>
//                   <th className="p-4 text-[10px] font-black text-slate-400 uppercase">Nội dung</th>
//                   <th className="p-4 text-[10px] font-black text-slate-400 uppercase">Kỹ thuật viên</th>
//                   <th className="p-4 text-[10px] font-black text-slate-400 uppercase text-center">Trạng thái</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-50">
//                 {currentTickets.length === 0 ? (
//                   <tr>
//                     <td colSpan="5" className="p-20 text-center text-slate-300 font-bold uppercase text-xs tracking-widest">Không có sự vụ nào</td>
//                   </tr>
//                 ) : (
//                   currentTickets.map(t => (
//                     <tr key={t.id} onClick={() => setSelectedTicket(t)} className="hover:bg-blue-50/30 cursor-pointer transition-colors group">
//                       <td className="p-4 pl-8 text-sm font-black text-blue-600">#{t.ticket_code}</td>
//                       <td className="p-4">
//                         <div className="text-sm font-bold text-slate-700">{t.customer?.full_name}</div>
//                         <div className="text-[10px] text-slate-400 font-medium">{t.customer?.phone}</div>
//                       </td>
//                       <td className="p-4 text-sm text-slate-500 truncate max-w-[220px] font-medium italic">"{t.issue_summary}"</td>
//                       <td className="p-4">
//                         <div className="flex items-center gap-2">
//                            <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-500">
//                              {t.technician?.full_name?.charAt(0) || '?'}
//                            </div>
//                            <span className="text-sm font-bold text-slate-600">{t.technician?.full_name || 'Chưa nhận'}</span>
//                         </div>
//                       </td>
//                       <td className="p-4 text-center">
//                         <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
//                           t.status === 'Chờ điều phối' ? 'bg-orange-50 text-orange-500 border border-orange-100' :
//                           t.status === 'Đang xử lý' ? 'bg-blue-50 text-blue-500 border border-blue-100' :
//                           'bg-green-50 text-green-600 border border-green-100'
//                         }`}>
//                           {t.status}
//                         </span>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       ) : (
//         /* --- GIAO DIỆN ĐIỀU PHỐI (Khi đã tìm thấy khách) --- */
//         <div className="grid grid-cols-12 gap-6 flex-1 overflow-hidden pb-6">
//            <div className="col-span-7 flex flex-col gap-5 overflow-y-auto pr-2 custom-scrollbar">
//               <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-center">
//                 <div>
//                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đang tạo sự vụ cho</p>
//                   <p className="font-black text-2xl text-slate-800">{data.customer.full_name}</p>
//                 </div>
//                 <button onClick={() => setData(null)} className="p-3 bg-slate-50 hover:bg-red-50 text-red-400 rounded-2xl transition-colors"><X size={20}/></button>
//               </div>

//               <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm flex flex-col gap-6">
//                   <div className="space-y-2">
//                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nội dung sửa chữa</label>
//                     <input className="w-full h-14 px-6 bg-slate-50 border-none rounded-2xl text-sm font-bold outline-blue-500" placeholder="Ví dụ: Thay lõi lọc số 1, 2, 3..." value={summary} onChange={e => setSummary(e.target.value)} />
//                   </div>

//                   <div className="grid grid-cols-2 gap-4">
//                     <div className="space-y-2">
//                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Mức độ ưu tiên</label>
//                        <select className="w-full h-14 px-6 bg-slate-50 border-none rounded-2xl text-sm font-bold outline-none" value={priority} onChange={e => setPriority(e.target.value)}>
//                          <option value="Thường text-slate-500">Thường</option>
//                          <option value="Gấp">Gấp (Xử lý trong 2h)</option>
//                          <option value="Cực gấp">Cực gấp (Xử lý ngay)</option>
//                        </select>
//                     </div>
//                     <div className="space-y-2">
//                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Hẹn giờ thực hiện</label>
//                        <input type="datetime-local" className="w-full h-14 px-6 bg-slate-50 border-none rounded-2xl text-sm font-bold outline-none" value={appTime} onChange={e => setAppTime(e.target.value)} />
//                     </div>
//                   </div>

//                   <div className="space-y-3">
//                     <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Chọn thiết bị cần bảo trì</h3>
//                     <div className="grid grid-cols-2 gap-3">
//                       {data.customer.installations?.map(dev => (
//                         <div key={dev.id} onClick={() => setSelectedDevice(dev.id)} className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${selectedDevice === dev.id ? 'border-blue-500 bg-blue-50/50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
//                            <div className="font-black text-slate-800 text-sm mb-1">{dev.device_info.device_name}</div>
//                            <div className="text-[10px] font-bold text-slate-400 uppercase">S/N: {dev.serial_number}</div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//               </div>
//            </div>
           
//            <div className="col-span-5 bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl flex flex-col overflow-hidden">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center"><UserCheck size={20}/></div>
//                 <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Kỹ thuật viên khả dụng</h3>
//               </div>
//               <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-2 custom-scrollbar">
//                 {data.suggestedKtvs?.map(ktv => (
//                   <div key={ktv.id} onClick={() => setSelectedKtv(ktv.id)} className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex justify-between items-center ${selectedKtv === ktv.id ? 'border-green-500 bg-green-50' : 'border-slate-50 bg-slate-50/30 hover:border-slate-200'}`}>
//                     <div>
//                       <p className="font-black text-sm text-slate-800">{ktv.full_name}</p>
//                       <p className="text-[10px] font-bold text-slate-400 uppercase">Đang rảnh</p>
//                     </div>
//                     {selectedKtv === ktv.id && <CheckCircle2 className="text-green-500" size={20} />}
//                   </div>
//                 ))}
//               </div>
//               <button onClick={handleCreateTicket} className="mt-8 h-16 w-full bg-slate-900 text-white rounded-3xl font-black text-[12px] uppercase tracking-[0.2em] shadow-lg shadow-slate-200 hover:bg-black transition-all active:scale-[0.98]">
//                 Xác nhận & Khởi tạo
//               </button>
//            </div>
//         </div>
//       )}

//       {/* --- MODAL XEM CHI TIẾT SỰ VỤ --- */}
//       {selectedTicket && (
//         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in zoom-in duration-200">
//           <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden relative border border-white/20">
//             <button onClick={() => setSelectedTicket(null)} className="absolute right-8 top-8 p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><X size={24}/></button>
            
//             <div className="p-12">
//               <div className="flex items-center gap-5 mb-10">
//                 <div className="w-16 h-16 bg-blue-600 rounded-3xl text-white flex items-center justify-center shadow-lg shadow-blue-200"><Wrench size={32}/></div>
//                 <div>
//                   <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Sự vụ #{selectedTicket.ticket_code}</h2>
//                   <div className="flex items-center gap-2 mt-1">
//                     <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
//                     <p className="text-[11px] font-black text-blue-500 uppercase tracking-widest">{selectedTicket.status}</p>
//                   </div>
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-10 text-left">
//                 <div className="space-y-8">
//                   <div>
//                     <label className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] block mb-2">Thông tin khách hàng</label>
//                     <p className="font-black text-slate-800 text-lg">{selectedTicket.customer?.full_name}</p>
//                     <p className="text-sm font-bold text-slate-500 mt-1 flex items-center gap-1"><MapPin size={14}/> {selectedTicket.customer?.address}</p>
//                   </div>
//                   <div>
//                     <label className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] block mb-2">Mã xác thực dịch vụ (OTP)</label>
//                     <p className="text-4xl font-black text-blue-600 tracking-[0.2em] font-mono">{selectedTicket.otp_verify}</p>
//                     <p className="text-[10px] font-bold text-slate-400 mt-2 italic">* Cung cấp cho kỹ thuật viên khi hoàn thành</p>
//                   </div>
//                 </div>

//                 <div className="space-y-8">
//                   <div>
//                     <label className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] block mb-2">Phụ trách kỹ thuật</label>
//                     <div className="flex items-center gap-3">
//                       <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xs">{selectedTicket.technician?.full_name?.charAt(0)}</div>
//                       <p className="font-black text-slate-800">{selectedTicket.technician?.full_name || 'Đang cập nhật'}</p>
//                     </div>
//                   </div>
//                   <div className="bg-slate-50 p-6 rounded-[24px] border border-slate-100">
//                     <div className="flex justify-between items-center mb-4">
//                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Chi phí dự kiến</span>
//                         <span className="text-base font-black text-slate-900">{Number(selectedTicket.service_amount || 0).toLocaleString()}đ</span>
//                     </div>
//                     <div className="h-px bg-slate-200 w-full mb-4"></div>
//                     <div className="flex justify-between items-center">
//                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tiền công thợ</span>
//                         <span className="text-base font-black text-green-600">{Number(selectedTicket.actual_salary || 0).toLocaleString()}đ</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default TicketCreator;