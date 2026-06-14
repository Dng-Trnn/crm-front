import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  Search, Plus, ChevronLeft, ChevronRight,
  Clock, Wrench, Headphones, RefreshCw,
  AlertCircle, Loader2
} from 'lucide-react';
import TicketModal from './TicketModal';
import TicketDetailModal from './TicketDetailModal';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const STATUS = {
  'Chờ điều phối': {
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    dot:   'bg-amber-400',
    bar:   'bg-amber-400',
    row:   'hover:bg-amber-50/40',
  },
  'Đang xử lý': {
    badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    dot:   'bg-blue-400',
    bar:   'bg-blue-500',
    row:   'hover:bg-blue-50/30',
  },
  'Hoàn thành': {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    dot:   'bg-emerald-400',
    bar:   'bg-emerald-500',
    row:   'hover:bg-emerald-50/30',
  },
};

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

const StatusBadge = ({ status }) => {
  const s = STATUS[status] ?? STATUS['Chờ điều phối'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${s.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} />
      {status}
    </span>
  );
};

const COLS = [
  { label: 'Mã sự vụ',      minWidth: 140 },
  { label: 'Khách hàng',     minWidth: 180 },
  { label: 'SĐT',            minWidth: 130 },
  { label: 'Địa chỉ',        minWidth: 220 },
  { label: 'Thiết bị',       minWidth: 200 },
  { label: 'Mô tả sự cố',    minWidth: 220 },
  { label: 'Trạng thái',     minWidth: 145 },
  { label: 'KTV phụ trách',  minWidth: 160 },
  { label: 'Người tạo',      minWidth: 150 },
  { label: 'Ngày tạo',       minWidth: 110 },
];

const ITEMS_PER_PAGE = 12;

// ─── Component ────────────────────────────────────────────────────────────────
const TicketList = ({ authConfig }) => {
  const [tickets,      setTickets]      = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [page,         setPage]         = useState(1);
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [search,       setSearch]       = useState('');
  const [isModalOpen,  setIsModalOpen]  = useState(false);
  const [viewDetailId, setViewDetailId] = useState(null);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/tickets', authConfig);
      setTickets(res.data || []);
    } catch (err) {
      console.error('Lỗi:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTickets(); }, []);
  useEffect(() => { setPage(1); }, [search, statusFilter]);

  const counts = useMemo(() => ({
    all:     tickets.length,
    pending: tickets.filter(t => t.status === 'Chờ điều phối').length,
    active:  tickets.filter(t => t.status === 'Đang xử lý').length,
    done:    tickets.filter(t => t.status === 'Hoàn thành').length,
  }), [tickets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter(t => {
      const matchStatus = statusFilter === 'Tất cả' || t.status === statusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        String(t.ticket_code).toLowerCase().includes(q) ||
        String(t.customer?.full_name ?? '').toLowerCase().includes(q) ||
        String(t.customer?.phone ?? '').includes(q)
      );
    });
  }, [tickets, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));

  const displayed = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  const FILTER_TABS = [
    { key: 'Tất cả',        count: counts.all     },
    { key: 'Chờ điều phối', count: counts.pending  },
    { key: 'Đang xử lý',    count: counts.active   },
    { key: 'Hoàn thành',    count: counts.done     },
  ];

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
    .reduce((acc, n, i, arr) => {
      if (i > 0 && n - arr[i - 1] > 1) acc.push('…');
      acc.push(n);
      return acc;
    }, []);

  return (
    <div
      className="flex flex-col w-full bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden"
      style={{ maxHeight: 'calc(100vh - 112px)' }}
    >

      {/* ── HEADER ── */}
      <div className="px-5 pt-4 pb-3 border-b border-slate-100 bg-white shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-1 h-6 bg-blue-600 rounded-full" />
            <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">
              Danh sách sự vụ
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchTickets}
              title="Làm mới"
              className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wide transition-colors shadow-sm shadow-blue-200"
            >
              <Plus size={14} /> Thêm sự vụ
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="flex bg-slate-100 p-1 rounded-xl gap-0.5 shrink-0">
            {FILTER_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap
                  ${statusFilter === tab.key
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'}`}
              >
                {tab.key}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
                  ${statusFilter === tab.key ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
          <div className="flex-1 relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all"
              placeholder="Tìm mã sự vụ, tên khách, số điện thoại..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ── TABLE ── */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
            <tr>
              {COLS.map(({ label, minWidth }) => (
                <th
                  key={label}
                  style={{ minWidth }}
                  className="px-5 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400 whitespace-nowrap"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={10} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Loader2 className="animate-spin" size={24} />
                    <span className="text-xs font-medium">Đang tải...</span>
                  </div>
                </td>
              </tr>
            ) : displayed.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-300">
                    <AlertCircle size={28} />
                    <span className="text-sm font-medium text-slate-400">Không tìm thấy sự vụ nào</span>
                  </div>
                </td>
              </tr>
            ) : (
              displayed.map((t, idx) => {
                const s = STATUS[t.status] ?? STATUS['Chờ điều phối'];
                return (
                  <tr
                    key={t.id}
                    onClick={() => setViewDetailId(t.id)}
                    className={`cursor-pointer transition-colors ${s.row} ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}
                  >
                    {/* Mã sự vụ */}
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className={`w-1 h-8 rounded-full shrink-0 ${s.bar}`} />
                        <div>
                          <p className="font-black text-slate-800 text-xs tracking-tight">#{t.ticket_code}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{fmtTime(t.created_at)}</p>
                        </div>
                      </div>
                    </td>

                    {/* Khách hàng */}
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-800 text-sm">{t.customer?.full_name || '—'}</p>
                    </td>

                    {/* SĐT */}
                    <td className="px-5 py-3 whitespace-nowrap">
                      <p className="text-xs text-blue-600 font-semibold">{t.customer?.phone || '—'}</p>
                    </td>

                    {/* Địa chỉ */}
                    <td className="px-5 py-3">
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {t.customer?.address || '—'}
                      </p>
                    </td>

                    {/* Thiết bị */}
                    <td className="px-5 py-3">
                      <p className="text-xs font-semibold text-slate-700">
                        {t.device?.device_info?.device_name || '—'}
                      </p>
                    </td>

                    {/* Mô tả sự cố */}
                    <td className="px-5 py-3">
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {t.issue_summary || '—'}
                      </p>
                    </td>

                    {/* Trạng thái */}
                    <td className="px-5 py-3 whitespace-nowrap">
                      <StatusBadge status={t.status} />
                    </td>

                    {/* KTV phụ trách */}
                    <td className="px-5 py-3 whitespace-nowrap">
                      {t.technician?.full_name ? (
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                            <Wrench size={11} className="text-blue-600" />
                          </div>
                          <span className="text-xs font-medium text-slate-700">{t.technician.full_name}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Chưa giao</span>
                      )}
                    </td>

                    {/* Người tạo */}
                    <td className="px-5 py-3 whitespace-nowrap">
                      {t.creator?.full_name ? (
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                            <Headphones size={11} className="text-slate-500" />
                          </div>
                          <span className="text-xs font-medium text-slate-500">{t.creator.full_name}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">—</span>
                      )}
                    </td>

                    {/* Ngày tạo */}
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock size={11} className="text-slate-400 shrink-0" />
                        {fmtDate(t.created_at)}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── FOOTER ── */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex justify-between items-center shrink-0">
        <span className="text-[11px] font-semibold text-slate-400">
          Trang <span className="text-slate-700">{page}</span> / {totalPages}
          &nbsp;·&nbsp;
          <span className="text-slate-700">{filtered.length}</span> sự vụ
        </span>
        <div className="flex items-center gap-1.5">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={15} />
          </button>
          {pageNumbers.map((n, i) =>
            n === '…' ? (
              <span key={`e-${i}`} className="px-1 text-slate-400 text-xs">…</span>
            ) : (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors
                  ${page === n
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}`}
              >
                {n}
              </button>
            )
          )}
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
            className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* ── MODALS ── */}
      <TicketDetailModal
        ticketId={viewDetailId}
        isOpen={!!viewDetailId}
        onClose={() => setViewDetailId(null)}
        authConfig={authConfig}
      />
      {isModalOpen && (
        <TicketModal
          onClose={() => setIsModalOpen(false)}
          authConfig={authConfig}
          onSave={fetchTickets}
        />
      )}
    </div>
  );
};

export default TicketList;