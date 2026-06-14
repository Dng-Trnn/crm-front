import React from 'react';

// 1. Thêm onClick vào các props nhận vào
const TicketRow = ({ ticket, onClick }) => { 
  return (
    <tr 
      // 2. Gắn sự kiện onClick vào đây
      onClick={onClick} 
      // 3. Thêm cursor-pointer để người dùng biết là có thể bấm được
      className="hover:bg-blue-50/30 transition-colors h-[64px] cursor-pointer group"
    >
      <td className="p-4 pl-6 font-black text-blue-600 text-xs">{ticket.ticket_code}</td>
      <td className="p-4">
        <div className="font-bold text-slate-800 text-[11px] uppercase leading-tight group-hover:text-blue-700 transition-colors">
          {ticket.customer?.full_name}
        </div>
        <div className="text-[10px] font-mono text-blue-500">{ticket.customer?.phone}</div>
      </td>
      <td className="p-4">
        <div className="text-[11px] text-slate-600 font-medium line-clamp-2" title={ticket.customer?.address}>
          {ticket.customer?.address || "---"}
        </div>
      </td>
      <td className="p-4 text-center">
        <span className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-md border ${
          ticket.status === 'Hoàn thành' ? 'border-green-200 text-green-700 bg-green-50' : 
          ticket.status === 'Đang xử lý' ? 'border-blue-200 text-blue-600 bg-blue-50' : 
          'border-orange-200 text-orange-600 bg-orange-50'
        }`}>
          {ticket.status}
        </span>
      </td>
      <td className="p-4">
        {ticket.technician ? (
          <div className="flex items-center gap-2 font-bold text-slate-700 text-[11px]">
            <div className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-white text-[8px] uppercase">
              {ticket.technician.full_name?.charAt(0)}
            </div>
            {ticket.technician.full_name}
          </div>
        ) : (
          <span className="text-slate-300 italic text-[11px]">Chưa giao</span>
        )}
      </td>
    </tr>
  );
};

export default TicketRow;