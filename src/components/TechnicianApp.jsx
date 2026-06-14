// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import axios from 'axios';
// import { 
//   CheckCircle, MapPin, Phone, Clock, RefreshCw, 
//   AlertCircle, Zap, Eye, PlayCircle, Filter, Mail
// } from 'lucide-react';

// const TechnicianApp = ({ authConfig }) => {
//   const [jobs, setJobs] = useState([]);
//   const [otpInputs, setOtpInputs] = useState({});
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [activeTab, setActiveTab] = useState('processing');

//   const fetchJobs = useCallback(async () => {
//     try {
//       setIsRefreshing(true);
//       const res = await axios.get('http://localhost:5000/api/tickets/my-jobs', authConfig);
//       setJobs(res.data || []);
//     } catch (err) {
//       console.error("Lỗi lấy danh sách việc:", err);
//     } finally {
//       setIsRefreshing(false);
//     }
//   }, [authConfig]);

//   useEffect(() => {
//     fetchJobs();
//   }, [fetchJobs]);

//   const filteredJobs = useMemo(() => {
//     if (activeTab === 'all') return jobs;
//     if (activeTab === 'pending') return jobs.filter(j => j.status === 'Chờ điều phối');
//     if (activeTab === 'processing') return jobs.filter(j => j.status === 'Đang xử lý' || j.status === 'Đang thực hiện');
//     if (activeTab === 'completed') return jobs.filter(j => j.status === 'Hoàn thành');
//     return jobs;
//   }, [jobs, activeTab]);

//   const handleAccept = async (ticketId) => {
//     try {
//       await axios.post('http://localhost:5000/api/tickets/accept', { ticketId }, authConfig);
//       fetchJobs(); 
//     } catch (err) {
//       alert(err.response?.data?.message || "Không thể tiếp nhận ca!");
//     }
//   };

//   // --- MỚI: GHI NHẬN GỌI KHÁCH (SLA 60P) ---
//   const handleContact = async (ticketId, phone) => {
//     try {
//       await axios.post('http://localhost:5000/api/tickets/mark-contacted', { ticketId }, authConfig);
//       window.open(`tel:${phone}`);
//       fetchJobs(); 
//     } catch (err) {
//       alert("Lỗi ghi nhận mốc liên hệ!");
//     }
//   };

//   // --- MỚI: GỬI OTP QUA EMAIL ---
//   const handleSendOTP = async (ticketId) => {
//     try {
//       await axios.post('http://localhost:5000/api/tickets/send-otp', { ticketId }, authConfig);
//       alert("📩 Mã OTP đã được gửi vào Email của khách hàng!");
//     } catch (err) {
//       alert(err.response?.data?.message || "Lỗi gửi Email OTP!");
//     }
//   };

//   const handleComplete = async (ticketId) => {
//     const otp = otpInputs[ticketId];
//     if (!otp) return alert("Vui lòng hỏi khách hàng mã OTP!");
//     try {
//       await axios.post('http://localhost:5000/api/tickets/complete', { ticketId, otp }, authConfig);
//       alert("✅ Tuyệt vời! Ca làm việc đã hoàn thành.");
//       setOtpInputs(prev => ({ ...prev, [ticketId]: '' }));
//       fetchJobs(); 
//     } catch (err) {
//       alert(err.response?.data?.message || "Mã OTP không chính xác!");
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto pb-24 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
//       {/* Header */}
//       <div className="flex justify-between items-center mb-6 pt-6">
//         <div>
//           <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Việc hiện trường</h2>
//           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Quản lý ca làm việc</p>
//         </div>
//         <button 
//           onClick={fetchJobs} 
//           className={`p-3 rounded-2xl bg-white shadow-lg border border-slate-50 transition-all active:scale-90 ${isRefreshing ? 'animate-spin text-blue-500' : 'text-slate-400'}`}
//         >
//           <RefreshCw size={20} />
//         </button>
//       </div>

//       {/* Tabs */}
//       <div className="flex bg-slate-100 p-1.5 rounded-[24px] mb-8 sticky top-4 z-20 shadow-inner border border-slate-200/50 backdrop-blur-md">
//         {[
//           { id: 'pending', label: 'Mới', color: 'bg-orange-500' },
//           { id: 'processing', label: 'Đang làm', color: 'bg-blue-600' },
//           { id: 'completed', label: 'Lịch sử', color: 'bg-slate-800' }
//         ].map((tab) => (
//           <button
//             key={tab.id}
//             onClick={() => setActiveTab(tab.id)}
//             className={`flex-1 py-3 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
//               activeTab === tab.id 
//                 ? `${tab.color} text-white shadow-lg` 
//                 : 'text-slate-500 hover:text-slate-700'
//             }`}
//           >
//             {tab.label}
//           </button>
//         ))}
//       </div>

//       {/* List */}
//       <div className="flex flex-col gap-6">
//         {filteredJobs.length === 0 ? (
//           <div className="bg-white p-16 rounded-[48px] text-center shadow-sm border border-dashed border-slate-200">
//              <Clock className="text-slate-300 mx-auto mb-4" size={32} />
//              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Trống</p>
//           </div>
//         ) : (
//           filteredJobs.map(job => {
//             const isPending = job.status === 'Chờ điều phối';
//             const isProcessing = job.status === 'Đang xử lý' || job.status === 'Đang thực hiện';
//             const isCompleted = job.status === 'Hoàn thành';

//             // Logic tính SLA 60p (Dùng viewed_at để công bằng cho thợ)
//             const isLateContact = !job.contacted_at && isProcessing &&
//               (new Date() - new Date(job.viewed_at || job.created_at)) > 3600000;

//             return (
//               <div 
//                 key={job.id} 
//                 className={`group relative p-6 rounded-[40px] border-2 transition-all duration-500 ${
//                   isLateContact ? 'bg-orange-50 border-orange-500 ring-8 ring-orange-100/50' :
//                   isPending ? 'bg-white border-orange-400 ring-8 ring-orange-50' : 
//                   isProcessing ? 'bg-blue-50/40 border-blue-500 ring-8 ring-blue-50' :
//                   'bg-slate-50 border-slate-200 grayscale opacity-80'
//                 }`}
//               >
//                 {/* Cảnh báo SLA */}
//                 {isLateContact && (
//                   <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-600 text-white px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1 shadow-xl animate-bounce">
//                     <AlertCircle size={10} /> Quá hạn liên hệ (SLA)
//                   </div>
//                 )}

//                 <div className="flex justify-between items-center mb-6">
//                   <span className="bg-slate-900 text-white px-3 py-1 rounded-xl text-[9px] font-black tracking-widest">
//                     #{job.ticket_code}
//                   </span>
//                   <div className={`px-4 py-1.5 rounded-2xl text-[9px] font-black uppercase flex items-center gap-2 ${
//                     isPending ? 'bg-orange-500 text-white' : 
//                     isProcessing ? 'bg-blue-600 text-white' : 'bg-slate-400 text-white'
//                   }`}>
//                     {isProcessing && <PlayCircle size={12} className="animate-pulse" />}
//                     {job.status}
//                   </div>
//                 </div>

//                 <div className="mb-6">
//                   <h3 className="text-xl font-black text-slate-800 mb-3">{job.customer?.full_name}</h3>
//                   <div className="space-y-3">
//                     <div className="flex items-start gap-3">
//                       <MapPin size={16} className="text-slate-400 shrink-0 mt-0.5" />
//                       <p className="text-sm font-bold text-slate-600 leading-snug">{job.customer?.address}</p>
//                     </div>
                    
//                     {!isCompleted && (
//                       <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-100">
//                         <div className="flex items-center gap-3">
//                           <Phone size={16} className={job.contacted_at ? "text-slate-300" : "text-green-500"} />
//                           <span className="text-sm font-black text-slate-700">{job.customer?.phone}</span>
//                         </div>
//                         <button 
//                           onClick={() => handleContact(job.id, job.customer?.phone)}
//                           className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${
//                             job.contacted_at 
//                             ? 'bg-slate-50 text-slate-300' 
//                             : 'bg-green-500 text-white shadow-md active:scale-95'
//                           }`}
//                         >
//                           {job.contacted_at ? 'Đã liên hệ' : 'Bấm để gọi'}
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 <div className="p-4 bg-white/60 rounded-3xl mb-6 border border-slate-100">
//                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-widest">Yêu cầu:</p>
//                    <p className="text-[13px] font-bold text-slate-700 leading-relaxed italic">"{job.issue_summary}"</p>
//                 </div>

//                 <div className="pt-2">
//                   {isPending && (
//                     <button 
//                       onClick={() => handleAccept(job.id)}
//                       className="w-full h-16 bg-orange-500 hover:bg-orange-600 text-white rounded-[24px] font-black text-[12px] uppercase tracking-widest shadow-lg shadow-orange-200 flex items-center justify-center gap-3 transition-all active:scale-95"
//                     >
//                       Tiếp nhận ca này
//                     </button>
//                   )}

//                   {isProcessing && (
//                     <div className="space-y-4 animate-in zoom-in-95 duration-300">
//                       <div className="flex justify-between items-center px-1">
//                         <p className="text-[10px] font-black text-slate-400 uppercase">Xác thực khách hàng:</p>
//                         <button 
//                           onClick={() => handleSendOTP(job.id)}
//                           className="flex items-center gap-1 text-[10px] font-black text-blue-600 hover:text-blue-800 underline"
//                         >
//                           <Mail size={12}/> Gửi mã qua Email
//                         </button>
//                       </div>
//                       <div className="relative">
//                         <input 
//                           type="text"
//                           maxLength="6"
//                           inputMode="numeric"
//                           className="w-full h-16 bg-white border-2 border-blue-200 focus:border-blue-600 rounded-[24px] text-center text-3xl font-black tracking-[0.5em] outline-none shadow-inner text-blue-600 placeholder:text-slate-200"
//                           placeholder="000000"
//                           value={otpInputs[job.id] || ''}
//                           onChange={(e) => setOtpInputs({ ...otpInputs, [job.id]: e.target.value })}
//                         />
//                       </div>
//                       <button 
//                         onClick={() => handleComplete(job.id)}
//                         className="w-full h-14 bg-slate-900 text-white rounded-[24px] font-black text-[11px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all active:scale-95"
//                       >
//                         <CheckCircle size={18} className="text-green-400" /> Xác nhận hoàn thành
//                       </button>
//                     </div>
//                   )}

//                   {isCompleted && (
//                     <div className="flex items-center justify-center gap-2 text-green-600 font-black text-[11px] uppercase py-2">
//                       <CheckCircle size={16} /> Đã đóng ca thành công
//                     </div>
//                   )}
//                 </div>
//               </div>
//             );
//           })
//         )}
//       </div>
//     </div>
//   );
// };

// export default TechnicianApp;