import React, { useState } from 'react';
import axios from 'axios';
import { Lock, User, AlertCircle } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', {
        username,
        password
      });
      
      console.log("Dữ liệu login:", res.data);

      /**
       * QUAN TRỌNG: Thay đổi từ localStorage sang sessionStorage
       * sessionStorage giúp mỗi Tab trình duyệt là một phiên đăng nhập độc lập.
       * Dũng mở Tab 1 Admin, Tab 2 KTV sẽ không bao giờ bị ghi đè dữ liệu của nhau.
       */
      sessionStorage.setItem('token', res.data.token);
      
      const userData = {
        role: res.data.role,
        full_name: res.data.full_name,
        username: username,
        user_id: res.data.user_id // Lưu thêm ID nếu Backend có trả về
      };
      
      sessionStorage.setItem('user', JSON.stringify(userData));
      
      // Thông báo cho App cập nhật trạng thái
      onLoginSuccess();
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      setError('Tên đăng nhập hoặc mật khẩu không đúng!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-slate-200">
        <div className="text-center mb-8">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <Lock className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Hệ thống CRM</h1>
          <p className="text-slate-500 font-medium">Phòng Kỹ thuật - Dịch vụ</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-6 flex items-center text-sm border border-red-100 animate-in fade-in zoom-in duration-200">
            <AlertCircle size={18} className="mr-2" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Tên đăng nhập</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input 
                type="text" required
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 rounded-2xl border border-slate-100 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-bold text-slate-700"
                placeholder="Ví dụ: dung_admin"
                value={username} onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Mật khẩu</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input 
                type="password" required
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 rounded-2xl border border-slate-100 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-bold text-slate-700"
                placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl active:scale-95 duration-200">
            Đăng Nhập Hệ Thống
          </button>
        </form>
      </div>
    </div>
  );
}