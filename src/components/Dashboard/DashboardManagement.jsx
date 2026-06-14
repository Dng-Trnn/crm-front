import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import { Calendar, Filter } from 'lucide-react'; // Import icon
import "react-datepicker/dist/react-datepicker.css";
import DashboardView from './DashboardView';

const DashboardManagement = ({ authConfig }) => {
  const [data, setData] = useState({ stats: [], kpiData: [] });
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
const [endDate, setEndDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0));

  const fetchData = async () => {
  try {
    // 1. Chuyển startDate về đầu ngày (00:00:00)
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    // 2. Chuyển endDate về cuối ngày (23:59:59)
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const res = await axios.get('http://localhost:5000/api/reports/dashboard-stats', {
      ...authConfig,
      params: { 
        start: start.toISOString(), // Truyền nguyên chuỗi ISO
        end: end.toISOString() 
      }
    });
    setData(res.data);
  } catch (err) {
    console.error("Lỗi:", err);
  }
};

  useEffect(() => { fetchData(); }, [startDate, endDate]);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header & Bộ lọc */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Filter size={20} />
            </div>
            <h2 className="text-lg font-black text-slate-800">Bộ lọc thời gian</h2>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 px-3">
              <Calendar size={16} className="text-slate-400" />
              <DatePicker 
                selected={startDate} 
                onChange={(date) => setStartDate(date)} 
                dateFormat="dd/MM/yyyy"
                className="bg-transparent text-sm font-semibold outline-none w-24"
              />
            </div>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-2 px-3">
              <DatePicker 
                selected={endDate} 
                onChange={(date) => setEndDate(date)} 
                dateFormat="dd/MM/yyyy"
                className="bg-transparent text-sm font-semibold outline-none w-24"
              />
            </div>
          </div>
        </div>
      </div>
      
      <DashboardView stats={data.stats} kpiStats={data.kpiStats} totalComplaints={data.totalComplaints} />
      
    </div>
  );
};

export default DashboardManagement;