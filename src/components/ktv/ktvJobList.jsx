import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import {
  Phone, MapPin, CheckCircle, AlertTriangle, Package,
  Wrench, ListTodo, User, ShoppingBag, ChevronRight, CalendarClock,
  LogOut, Bell, Search, ChevronDown, ChevronUp, Filter,
  ArrowUpDown, Clock, RefreshCw, Calendar, Zap,
  RotateCcw, Send, X
} from 'lucide-react';
import RequestPartsModal from '../warehouse/RequestPartsModal';
import ReportPage from './ReportPage';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusMeta = (job) => {
  if (job.status === 'Hoàn thành')
    return { label: 'Hoàn thành', badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', dot: 'bg-emerald-400', bar: 'bg-emerald-500', row: '' };
  if (job.viewed_at)
    return { label: 'Đang xử lý', badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200', dot: 'bg-blue-400', bar: 'bg-blue-500', row: '' };
  return { label: 'Chờ tiếp nhận', badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', dot: 'bg-amber-400', bar: 'bg-amber-500', row: 'bg-amber-50/40' };
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—';
const fmtDT   = (d) => d ? new Date(d).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';

// ─── Status Badge ──────────────────────────────────────────────────────────────
const StatusBadge = ({ job }) => {
  const m = statusMeta(job);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${m.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
};

// ─── SLA Timer ────────────────────────────────────────────────────────────────
const SlaTimer = ({ job, slaLimit, currentTime }) => {
  // Nếu đã hoàn thành cả 2 bước (đã có appointment_time) thì ẩn đồng hồ
  if (job.appointment_time) return null;

  // Luôn tính thời gian dựa trên mốc khởi tạo ca máy (created_at)
  const startTime = new Date(job.created_at);
  const mins = Math.floor((currentTime - startTime) / 60000);
  const over = mins - slaLimit;

  // Xác định nhãn hiển thị dựa trên trạng thái hiện tại của ca
  // Nếu chưa viewed_at thì nhắc "Tiếp nhận", nếu rồi thì nhắc "Hẹn lịch"
  const label = !job.viewed_at ? "Tiếp nhận" : "Hẹn lịch";

  if (over <= 0) {
    const pct = Math.min((mins / slaLimit) * 100, 100);
    
    return (
      <div className="flex flex-col gap-1 w-full max-w-[130px]">
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-tighter">
          {/* Đổi màu nhãn để KTV biết mình đang ở giai đoạn nào */}
          <span className={!job.viewed_at ? "text-blue-500" : "text-orange-500"}>
            {label}
          </span>
          <span className="text-slate-400 font-mono">{mins}/{slaLimit}p</span>
        </div>
        
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div 
            className={`h-full transition-all duration-500 ${
              !job.viewed_at ? 'bg-blue-400' : 'bg-orange-400'
            } ${pct > 85 ? 'animate-pulse bg-red-500' : ''}`} 
            style={{ width: `${pct}%` }} 
          />
        </div>
      </div>
    );
  }

  // Trường hợp quá hạn
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 animate-pulse bg-red-50 px-2 py-0.5 rounded border border-red-100">
        <AlertTriangle size={11} /> QUÁ {over}P ({label.toUpperCase()})
      </span>
    </div>
  );
};
// ─── ReopenSection ─────────────────────────────────────────────────────────────
// Inline bên trong expanded row / mobile card – không cần modal riêng
const ReopenSection = ({ job, authConfig, onSuccess }) => {
  const [open, setOpen]       = useState(false);
  const [reason, setReason]   = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(job.complaint_status === 'Pending');
  const [approved]            = useState(job.complaint_status === 'Approved');
  const [errMsg, setErrMsg]   = useState('');

  if (approved) {
    return (
      <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-xl text-xs font-semibold">
        <CheckCircle size={13} /> Đã duyệt – ca lặp đã tạo
      </div>
    );
  }

  if (sent) {
    return (
      <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-2 rounded-xl text-xs font-semibold">
        <Clock size={13} /> Đang chờ Admin phê duyệt
      </div>
    );
  }

  const handleSend = async (e) => {
    e.stopPropagation();
    if (!reason.trim() || reason.trim().length < 10) {
      setErrMsg('Nhập ít nhất 10 ký tự.');
      return;
    }
    setSending(true);
    setErrMsg('');
    try {
      await axios.post(
        'http://localhost:5000/api/tickets/request-reopen',
        { ticketId: job.id, reason: reason.trim() },
        authConfig
      );
      setSent(true);
      setOpen(false);
      if (onSuccess) onSuccess(job.id);
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Gửi thất bại, thử lại.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div onClick={e => e.stopPropagation()}>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="w-full flex items-center justify-center gap-1.5 bg-orange-50 hover:bg-orange-100 active:bg-orange-200 border border-orange-200 text-orange-700 px-3 py-2 rounded-xl text-xs font-bold transition-colors"
        >
          <RotateCcw size={13} /> Yêu cầu mở lại ca
        </button>
      ) : (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-orange-600 uppercase flex items-center gap-1">
              <RotateCcw size={11} /> Lý do mở lại
            </p>
            <button
              onClick={() => { setOpen(false); setReason(''); setErrMsg(''); }}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <textarea
            autoFocus
            value={reason}
            onChange={e => { setReason(e.target.value.slice(0, 400)); setErrMsg(''); }}
            placeholder="Mô tả lý do (vd: sự cố tái xuất hiện, linh kiện lỗi...)"
            rows={3}
            className="w-full bg-white border border-orange-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-orange-300 resize-none"
          />

          <div className="flex items-center justify-between min-h-[16px]">
            {errMsg
              ? <p className="text-[10px] text-red-500 flex items-center gap-1"><AlertTriangle size={10} />{errMsg}</p>
              : <span className={`text-[10px] ${reason.length < 10 ? 'text-amber-500' : 'text-slate-400'}`}>{reason.length}/400</span>
            }
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['Sự cố tái xuất hiện', 'Linh kiện bị lỗi', 'KH chưa hài lòng'].map(chip => (
              <button
                key={chip}
                onClick={() => setReason(p => (p ? p + '. ' + chip : chip).slice(0, 400))}
                className="text-[10px] px-2 py-1 rounded-md bg-white border border-orange-200 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >
                + {chip}
              </button>
            ))}
          </div>

          <div className="flex gap-2 pt-0.5">
            <button
              onClick={() => { setOpen(false); setReason(''); setErrMsg(''); }}
              className="flex-1 py-2 rounded-lg border border-slate-200 bg-white text-slate-500 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Huỷ
            </button>
            <button
              onClick={handleSend}
              disabled={sending || reason.trim().length < 10}
              className="flex-1 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              {sending
                ? <><div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />Đang gửi</>
                : <><Send size={12} />Gửi yêu cầu</>
              }
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Expandable Row (desktop table) ───────────────────────────────────────────
const JobRow = ({ job, slaLimit, currentTime, onAccept, onSetAppointment, onOpenParts, onStartWork, onCall, authConfig, onReopenSuccess }) => {
  const [expanded, setExpanded] = useState(false);
  const [apptTime, setApptTime] = useState('');
  const meta = statusMeta(job);

  return (
    <>
      <tr
        className={`border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer ${meta.row}`}
        onClick={() => setExpanded(e => !e)}
      >
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            <div className={`w-1 h-8 rounded-full ${meta.bar} shrink-0`} />
            <div>
              <p className="font-bold text-slate-800 text-sm">#{job.ticket_code}</p>
              <p className="text-[10px] text-slate-400">{fmtDT(job.created_at)}</p>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          <p className="font-semibold text-slate-800 text-sm">{job.customer?.full_name || '—'}</p>
          <p className="text-xs text-slate-400 truncate max-w-[160px]">{job.customer?.address || '—'}</p>
        </td>
        <td className="px-4 py-3 hidden lg:table-cell">
          <p className="text-sm text-slate-700 font-medium truncate max-w-[180px]">{job.device?.device_info?.device_name || '—'}</p>
          <p className="text-[10px] text-slate-400 font-mono">{job.device?.serial_number || '—'}</p>
        </td>
        <td className="px-4 py-3 hidden md:table-cell w-36">
          <SlaTimer job={job} slaLimit={slaLimit} currentTime={currentTime} />
        </td>
        <td className="px-4 py-3"><StatusBadge job={job} /></td>
        <td className="px-4 py-3 hidden xl:table-cell text-xs text-slate-500">
          {job.appointment_time
            ? <span className="flex items-center gap-1 text-green-700 font-medium"><Calendar size={12} />{fmtDT(job.appointment_time)}</span>
            : '—'}
        </td>
        <td className="px-4 py-3 text-slate-400">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </td>
      </tr>

      {expanded && (
        <tr className="bg-slate-50 border-b border-slate-200">
          <td colSpan={7} className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="bg-red-50 border border-red-100 rounded-xl p-3">
                  <p className="text-[10px] font-bold text-red-500 uppercase mb-1">Mô tả sự cố</p>
                  <p className="text-sm font-semibold text-slate-800">{job.issue_summary || '—'}</p>
                  {job.description && <p className="text-xs text-slate-500 italic mt-1">{job.description}</p>}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <span className="text-slate-400 block">Lắp đặt</span>
                    <span className="font-semibold text-slate-700">{fmtDate(job.device?.installation_date)}</span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <span className="text-slate-400 block">Hạn bảo hành</span>
                    <span className="font-semibold text-slate-700">{fmtDate(job.device?.expiry_date)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {job.viewed_at && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onCall(job.id, job.customer?.phone); }}
                    className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 border border-blue-200 px-3 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <Phone size={14} /> {job.customer?.phone}
                  </button>
                )}

                {job.status === 'Hoàn thành' ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2.5 rounded-lg text-sm font-semibold">
                      <CheckCircle size={15} /> Hoàn thành {fmtDT(job.completed_at)}
                    </div>
                    <ReopenSection job={job} authConfig={authConfig} onSuccess={onReopenSuccess} />
                  </div>
                ) : !job.viewed_at ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); onAccept(job.id); }}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm"
                  >
                    <Zap size={15} /> Tiếp nhận sự vụ
                  </button>
                ) : !job.appointment_time ? (
                  <div onClick={e => e.stopPropagation()} className="bg-white border border-blue-200 rounded-xl p-3 space-y-2">
                    <p className="text-[10px] font-bold text-blue-600 uppercase flex items-center gap-1">
                      <CalendarClock size={11} /> Đặt lịch hẹn
                    </p>
                    <input
                      type="datetime-local"
                      className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-300"
                      onChange={e => setApptTime(e.target.value)}
                    />
                    <button
                      onClick={() => onSetAppointment(job.id, apptTime)}
                      className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
                    >
                      Xác nhận hẹn
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg text-xs font-semibold">
                      <CheckCircle size={13} /> Hẹn: {fmtDT(job.appointment_time)}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => onOpenParts(job)}
                        className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                      >
                        <Package size={13} /> Linh kiện
                      </button>
                      <button
                        onClick={() => onStartWork(job)}
                        className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                      >
                        Check-in <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

// ─── Mobile Job Card ───────────────────────────────────────────────────────────
const JobCard = ({ job, slaLimit, currentTime, onAccept, onSetAppointment, onOpenParts, onStartWork, onCall, authConfig, onReopenSuccess }) => {
  const [apptTime, setApptTime] = useState('');
  const meta = statusMeta(job);

  return (
    <div className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${meta.row || 'bg-white'} border-slate-200`}>
      <div className="flex">
        <div className={`w-1.5 shrink-0 ${meta.bar}`} />
        <div className="flex-1 p-4">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="font-bold text-slate-900 text-sm">#{job.ticket_code}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{fmtDT(job.created_at)}</p>
            </div>
            <StatusBadge job={job} />
          </div>

          <p className="font-bold text-slate-800 text-base mb-1">{job.customer?.full_name || '—'}</p>
          <div className="space-y-1 mb-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Phone size={12} className="shrink-0" />
              {job.viewed_at
                ? <button onClick={() => onCall(job.id, job.customer?.phone)} className="text-blue-600 font-semibold underline">{job.customer?.phone}</button>
                : <span className="italic text-slate-400">Tiếp nhận để xem SĐT</span>}
            </div>
            <div className="flex items-start gap-1.5 text-xs text-slate-500">
              <MapPin size={12} className="shrink-0 mt-0.5" />
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.customer?.address || '')}`}
                target="_blank" rel="noopener noreferrer" className="underline leading-snug line-clamp-2">
                {job.customer?.address || '—'}
              </a>
            </div>
          </div>

          <div className="mb-3">
            <SlaTimer job={job} slaLimit={slaLimit} currentTime={currentTime} />
          </div>

          <div className="bg-red-50 border border-red-100 rounded-xl p-3 mb-3">
            <p className="text-[10px] font-bold text-red-500 uppercase mb-1">Sự cố</p>
            <p className="text-xs font-semibold text-slate-800">{job.issue_summary || '—'}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs bg-slate-50 rounded-xl p-3 mb-3">
            <div className="col-span-2">
              <span className="text-slate-400">Thiết bị: </span>
              <span className="font-semibold text-slate-700">{job.device?.device_info?.device_name || '—'}</span>
            </div>
            <div><span className="text-slate-400">Lắp: </span><span className="font-medium">{fmtDate(job.device?.installation_date)}</span></div>
            <div><span className="text-slate-400">BH: </span><span className="font-semibold">{fmtDate(job.device?.expiry_date)}</span></div>
          </div>

          {job.status === 'Hoàn thành' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 py-2.5 rounded-xl text-xs font-bold">
                <CheckCircle size={14} /> Hoàn thành {fmtDT(job.completed_at)}
              </div>
              <ReopenSection job={job} authConfig={authConfig} onSuccess={onReopenSuccess} />
            </div>
          ) : !job.viewed_at ? (
            <button onClick={() => onAccept(job.id)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm">
              <Zap size={15} /> Tiếp nhận sự vụ
            </button>
          ) : !job.appointment_time ? (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 space-y-2">
              <p className="text-[10px] font-bold text-blue-600 uppercase flex items-center gap-1"><CalendarClock size={11} /> Đặt lịch hẹn</p>
              <input type="datetime-local" className="w-full p-2 rounded-lg border border-blue-200 text-sm outline-none focus:ring-2 focus:ring-blue-300"
                onChange={e => setApptTime(e.target.value)} />
              <button onClick={() => onSetAppointment(job.id, apptTime)}
                className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors">
                Xác nhận hẹn khách
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 py-2 rounded-xl text-xs font-semibold">
                <CheckCircle size={13} /> Hẹn: {fmtDT(job.appointment_time)}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => onOpenParts(job)}
                  className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold transition-colors">
                  <Package size={13} /> Linh kiện
                </button>
                <button onClick={() => onStartWork(job)}
                  className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold transition-colors">
                  Check-in <ChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const KtvJobList = ({ authConfig }) => {
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [view, setView] = useState({ type: 'list', job: null });
  const [slaLimit, setSlaLimit] = useState(60);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [activeNav, setActiveNav] = useState('jobs');

  useEffect(() => {
    fetchSlaConfig();
    fetchMyJobs();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchSlaConfig = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/configs', authConfig);
      const config = res.data.find(c => c.key === 'SLA_ACCEPT_LIMIT');
      if (config) setSlaLimit(parseInt(config.value));
    } catch (err) { console.error(err); }
  };

  const fetchMyJobs = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/tickets/my-jobs', authConfig);
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const handleCall = async (ticketId, phone) => {
    try { await axios.post('http://localhost:5000/api/tickets/mark-called', { ticketId }, authConfig); } catch {}
    window.location.href = `tel:${phone}`;
  };

  const handleAccept = async (ticketId) => {
    try {
      const res = await axios.post('http://localhost:5000/api/tickets/accept', { ticketId }, authConfig);
      alert(res.data.message);
      fetchMyJobs();
    } catch (err) { alert('Lỗi: ' + (err.response?.data?.message || 'Thử lại')); }
  };

  const handleSetAppointment = async (ticketId, apptTime) => {
    if (!apptTime) return alert('Vui lòng chọn thời gian hẹn!');
    try {
      const res = await axios.post('http://localhost:5000/api/tickets/set-appointment', { ticketId, appointment_time: apptTime }, authConfig);
      alert(res.data.message);
      setJobs(prev => prev.map(j => j.id === ticketId ? { ...j, appointment_time: apptTime, status: 'Đang xử lý' } : j));
    } catch (err) { alert('Lỗi: ' + (err.response?.data?.message || 'Thử lại')); }
  };

  // Sau khi gửi thành công → đánh dấu Pending ngay, không reload
  const handleReopenSuccess = (jobId) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, complaint_status: 'Pending' } : j));
  };

  const counts = useMemo(() => ({
    all: jobs.length,
    pending: jobs.filter(j => !j.viewed_at).length,
    active: jobs.filter(j => j.viewed_at && j.status !== 'Hoàn thành').length,
    done: jobs.filter(j => j.status === 'Hoàn thành').length,
  }), [jobs]);

  const displayJobs = useMemo(() => {
    let list = jobs.filter(j => {
      if (filter === 'Chờ điều phối') return !j.viewed_at;
      if (filter === 'Đang xử lý') return j.viewed_at && j.status !== 'Hoàn thành';
      if (filter === 'Hoàn thành') return j.status === 'Hoàn thành';
      return true;
    });
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(j =>
        j.ticket_code?.toLowerCase().includes(q) ||
        j.customer?.full_name?.toLowerCase().includes(q) ||
        j.customer?.phone?.includes(q) ||
        j.device?.device_info?.device_name?.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      const va = a[sortField] || '';
      const vb = b[sortField] || '';
      return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });
    return list;
  }, [jobs, filter, search, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  if (view.type === 'report') {
    return <ReportPage job={view.job} onBack={() => { setView({ type: 'list', job: null }); fetchMyJobs(); }} authConfig={authConfig} />;
  }

  const SortIcon = ({ field }) => (
    <span className={`ml-1 transition-colors ${sortField === field ? 'text-blue-500' : 'text-slate-300'}`}>
      {sortField === field && sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
    </span>
  );

  const Th = ({ label, field, className = '' }) => (
    <th className={`px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-600 select-none ${className}`}
      onClick={() => field && toggleSort(field)}>
      <span className="flex items-center gap-1">{label}{field && <SortIcon field={field} />}</span>
    </th>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center gap-3 shrink-0">
          <div className="flex-1 relative w-full">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm mã, tên KH, điện thoại, thiết bị..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all placeholder:text-slate-400"
            />
          </div>
          <button onClick={fetchMyJobs} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors" title="Làm mới">
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </header>

        <div className="bg-white border-b border-slate-200 px-4 md:px-6 pt-4 pb-0 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-0">
            <div>
              <h1 className="text-lg font-bold text-slate-800">Sự vụ cá nhân</h1>
              <p className="text-xs text-slate-400 mt-0.5">{displayJobs.length} sự vụ{search ? ' (đang lọc)' : ''}</p>
            </div>
          </div>
          <div className="flex gap-0 mt-3 overflow-x-auto">
            {[
              { key: 'Tất cả', count: counts.all },
              { key: 'Chờ điều phối', count: counts.pending },
              { key: 'Đang xử lý', count: counts.active },
              { key: 'Hoàn thành', count: counts.done },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setFilter(t.key)}
                className={`px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  filter === t.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {t.key}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${filter === t.key ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm gap-2">
              <RefreshCw size={16} className="animate-spin" /> Đang tải...
            </div>
          ) : displayJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
              <ListTodo size={32} className="mb-2 text-slate-300" />
              <p className="text-sm">Không có sự vụ nào</p>
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                    <tr>
                      <Th label="Mã sự vụ" field="ticket_code" />
                      <Th label="Khách hàng" field="customer" />
                      <Th label="Thiết bị" className="hidden lg:table-cell" />
                      <Th label="SLA" className="hidden md:table-cell w-36" />
                      <Th label="Trạng thái" field="status" />
                      <Th label="Lịch hẹn" field="appointment_time" className="hidden xl:table-cell" />
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {displayJobs.map(job => (
                      <JobRow
                        key={job.id}
                        job={job}
                        slaLimit={slaLimit}
                        currentTime={currentTime}
                        onAccept={handleAccept}
                        onSetAppointment={handleSetAppointment}
                        onOpenParts={(j) => { setSelectedJob(j); setIsModalOpen(true); }}
                        onStartWork={(j) => setView({ type: 'report', job: j })}
                        onCall={handleCall}
                        authConfig={authConfig}
                        onReopenSuccess={handleReopenSuccess}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden p-4 space-y-3">
                {displayJobs.map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    slaLimit={slaLimit}
                    currentTime={currentTime}
                    onAccept={handleAccept}
                    onSetAppointment={handleSetAppointment}
                    onOpenParts={(j) => { setSelectedJob(j); setIsModalOpen(true); }}
                    onStartWork={(j) => setView({ type: 'report', job: j })}
                    onCall={handleCall}
                    authConfig={authConfig}
                    onReopenSuccess={handleReopenSuccess}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {isModalOpen && selectedJob && (
        <RequestPartsModal job={selectedJob} onClose={() => setIsModalOpen(false)} authConfig={authConfig} />
      )}
    </div>
  );
};

export default KtvJobList;