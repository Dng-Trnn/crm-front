import React, { useState } from 'react';
import { CheckCircle, Repeat, BarChart3, Users, AlertCircle } from 'lucide-react';

const DashboardView = ({ stats = [], kpiStats = [], totalComplaints = 0}) => {
  const [activeTab, setActiveTab] = useState('summary'); 

  // Tính toán dữ liệu tổng quan
  const totalCompleted = stats.reduce((sum, item) => sum + Number(item.completed_tickets || 0), 0);
  const totalRepeat = stats.reduce((sum, item) => sum + Number(item.repeat_tickets || 0), 0);
console.log("Dữ liệu kpiStats đầu tiên:", kpiStats[0]);
  return (
    <div className="p-6 space-y-6">
      {/* Thanh điều hướng giữa các trang */}
      <div className="flex gap-4 border-b border-slate-200 pb-4">
        <button 
          onClick={() => setActiveTab('summary')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${activeTab === 'summary' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <BarChart3 size={20} /> Tổng quan
        </button>
        <button 
          onClick={() => setActiveTab('kpi')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${activeTab === 'kpi' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <Users size={20} /> KPI Nhân viên
        </button>
      </div>

      {activeTab === 'summary' ? (
        // TRANG 1: Tổng quan - Sử dụng grid-cols-1 md:grid-cols-3
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card dùng p-6 thay vì p-8 để tiết kiệm diện tích */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-xl"><CheckCircle size={24}/></div>
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Hoàn thành</p>
              <h3 className="text-2xl font-black text-slate-800">{totalCompleted}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><Repeat size={24}/></div>
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Ca lặp</p>
              <h3 className="text-2xl font-black text-slate-800">{totalRepeat}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-red-100 text-red-600 rounded-xl"><AlertCircle size={24}/></div>
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Khiếu nại</p>
              <h3 className="text-2xl font-black text-slate-800">{totalComplaints}</h3>
            </div>
          </div>
        </div>
      ) : (
        // TRANG 2: KPI Nhân viên
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-xl font-black mb-4">Hiệu suất nhân viên</h2>
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 border-b">
                <th className="pb-3">Nhân viên</th>
                <th className="pb-3">Khu vực</th>
                <th className="pb-3">Ca đã xong</th>
                <th className="pb-3">Điểm KPI</th>
                <th className="pb-3">Đúng hạn</th>
              </tr>
            </thead>
            <tbody>
              {kpiStats.map((item, index) => (
                <tr key={index} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="py-4 font-bold">{item['technician.full_name']}</td>
                  <td className="py-4 text-slate-500 font-medium">{item['technician.region.region_name'] || 'Chưa xác định'}</td>
                  <td className="py-4">{item.total_completed}</td>
                  <td className="py-4">{Number(item.avg_violation_score).toFixed(2)}</td>
                  <td className="py-4 text-green-600 font-bold">{item.on_time_tickets}</td>
                </tr>
                
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DashboardView;