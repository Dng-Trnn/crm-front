import React from 'react';
import { User, Plus, Search, Phone, MapPin, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

const CustomerList = ({
  customers,
  totalItems,
  searchQuery,
  setSearchQuery,
  currentPage,
  setCurrentPage,
  totalPages,
  onAddInstallation
}) => {

  // 🧠 Hàm sinh danh sách số trang thu gọn (Ví dụ: 1, ..., 4, [5], 6, ..., 20)
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 3; // Số lượng trang hiển thị xung quanh trang hiện tại

    if (totalPages <= 5) {
      // Nếu tổng số trang nhỏ hơn hoặc bằng 5 thì hiển thị hết
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      // Luôn hiển thị trang đầu tiên
      pages.push(1);

      // Tính toán vị trí bắt đầu và kết thúc của các trang ở giữa
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Điều chỉnh để luôn hiển thị đủ số nút nếu ở sát đầu hoặc sát cuối
      if (currentPage <= 2) {
        endPage = 3;
      } else if (currentPage >= totalPages - 1) {
        startPage = totalPages - 2;
      }

      // Thêm dấu ba chấm đầu nếu cần
      if (startPage > 2) {
        pages.push('ellipsis-start');
      }

      // Thêm các trang ở giữa
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Thêm dấu ba chấm cuối nếu cần
      if (endPage < totalPages - 1) {
        pages.push('ellipsis-end');
      }

      // Luôn hiển thị trang cuối cùng
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      
      {/* Header điều khiển */}
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="font-black uppercase tracking-widest text-xs text-slate-700 flex items-center gap-2 shrink-0">
          <User size={16} className="text-slate-500" /> Quản lý khách hàng
        </h2>

        {/* Ô tìm kiếm */}
        <div className="relative w-full max-w-xs sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input
            type="text"
            placeholder="Tìm nhanh số điện thoại hoặc tên khách hàng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-all font-semibold"
          />
        </div>

        {/* Nút Tạo lắp đặt mới */}
        <button
          onClick={onAddInstallation}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase hover:bg-black transition-all shrink-0"
        >
          <Plus size={14} /> Ghi nhận lắp đặt
        </button>
      </div>

      {/* Bảng dữ liệu */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left">
          <thead className="bg-[#F8FAFC]">
            <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest">
              <th className="p-4 pl-6">Họ và tên</th>
              <th className="p-4">Thông tin liên hệ</th>
              <th className="p-4">Địa chỉ lắp đặt</th>
              <th className="p-4 text-center">Tọa độ GPS</th>
              <th className="p-4 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400 font-semibold">
                  Không tìm thấy thông tin khách hàng nào phù hợp.
                </td>
              </tr>
            ) : (
              customers.map(c => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="p-4 pl-6 font-semibold text-slate-800">{c.full_name}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <Phone size={12} className="text-blue-500" /> {c.phone}
                    </div>
                    {c.email && <div className="text-[11px] text-slate-400 font-mono mt-0.5">{c.email}</div>}
                  </td>
                  <td className="p-4 text-xs text-slate-600 font-medium max-w-xs truncate" title={c.address}>
                    {c.address}
                  </td>
                  <td className="p-4 text-center font-mono text-[11px] text-slate-500">
                    {c.lat_location && c.lng_location ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        <MapPin size={10} className="text-emerald-500" />
                        {parseFloat(c.lat_location).toFixed(4)}, {parseFloat(c.lng_location).toFixed(4)}
                      </span>
                    ) : (
                      <span className="text-slate-300">Chưa cấu hình</span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end">
                      <a
                        href={`/customers/${c.id}`}
                        className="p-2 border rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all inline-block"
                        title="Xem lịch sử lắp đặt thiết bị"
                      >
                        <Eye size={14} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ─── THANH PHÂN TRANG THU GỌN THÔNG MINH ─── */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center text-xs font-semibold text-slate-500 shrink-0">
          <div>Hiển thị trang <span className="text-slate-800">{currentPage}</span> / {totalPages} (Tổng {totalItems} khách hàng)</div>
          
          <div className="flex items-center gap-1">
            {/* Nút Lùi */}
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`p-2 border rounded-lg transition-all ${currentPage === 1 ? 'text-slate-300 bg-slate-50 cursor-not-allowed' : 'hover:bg-white text-slate-700'}`}
            >
              <ChevronLeft size={14} />
            </button>

            {/* In danh sách số trang đã tối ưu gọn gàng */}
            {renderPageNumbers().map((page, idx) => {
              if (page === 'ellipsis-start' || page === 'ellipsis-end') {
                return (
                  <span key={`ellipsis-${idx}`} className="px-2 text-slate-400 select-none font-bold">
                    ...
                  </span>
                );
              }

              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1.5 border rounded-lg transition-all text-[11px] uppercase font-black ${
                    currentPage === page
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {page}
                </button>
              );
            })}

            {/* Nút Tiến */}
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`p-2 border rounded-lg transition-all ${currentPage === totalPages ? 'text-slate-300 bg-slate-50 cursor-not-allowed' : 'hover:bg-white text-slate-700'}`}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerList;