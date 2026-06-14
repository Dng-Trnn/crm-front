import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import axios from 'axios'; 

const NotificationListener = ({ user, setNotifications }) => {
  
  // 1. Lấy lịch sử thông báo từ Database khi tải trang
  useEffect(() => {
    if (!user || user.role !== 'technician') return;

    const fetchHistory = async () => {
      try {
        const token = sessionStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/notifications', {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Cập nhật state với dữ liệu từ DB
        setNotifications(res.data);
      } catch (err) {
        console.error("Không thể tải lịch sử thông báo:", err);
      }
    };

    fetchHistory();
  }, [user, setNotifications]);

  // 2. Lắng nghe thông báo thời gian thực qua Socket
  useEffect(() => {
    if (!user || user.role !== 'technician') return;
    
    const socket = io('http://localhost:5000');
    socket.emit('join', `ktv_${user.id}`);

    socket.on('new_notification', (data) => {
      // Hiển thị Toast
      data.type === 'error' ? toast.error(data.message) : toast.success(data.message);
      
      // Thêm thông báo mới vào đầu danh sách hiện có
      setNotifications(prev => [
        { id: Date.now(), ...data, is_read: false }, 
        ...prev
      ]);
    });

    return () => socket.disconnect();
  }, [user, setNotifications]);

  return null;
};


export default NotificationListener;