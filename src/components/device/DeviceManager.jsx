import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DeviceList from './DeviceList';
import DeviceModal from './DeviceModal';

const DeviceManager = ({ authConfig }) => {
  const [devices, setDevices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // Các state phục vụ phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Số lượng thiết bị hiển thị trên mỗi trang

  const fetchDevices = async (query = '') => {
    try {
      const url = query
        ? `http://localhost:5000/api/devices/search?q=${encodeURIComponent(query)}`
        : 'http://localhost:5000/api/devices';
      
      const res = await axios.get(url, authConfig);
      setDevices(res.data);
      setCurrentPage(1); // Reset về trang 1 khi tìm kiếm mới
    } catch (err) {
      console.error('Lỗi khi tải danh sách thiết bị:', err);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchDevices(searchQuery);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSave = async (data) => {
    try {
      if (editing) {
        await axios.put(`http://localhost:5000/api/devices/${editing.id}`, data, authConfig);
        alert('Cập nhật thành công!');
      } else {
        await axios.post('http://localhost:5000/api/devices', data, authConfig);
        alert('Thêm thành công!');
      }
      setIsOpen(false);
      fetchDevices(searchQuery);
    } catch (err) {
      console.error('Lỗi khi lưu thiết bị:', err);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Xóa thiết bị "${name}" này?`)) {
      try {
        await axios.delete(`http://localhost:5000/api/devices/${id}`, authConfig);
        fetchDevices(searchQuery);
      } catch (err) {
        console.error('Lỗi khi xóa thiết bị:', err);
      }
    }
  };

  // Logic tính toán phân trang ở Frontend
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDevices = devices.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(devices.length / itemsPerPage);

  return (
    <div className="p-6 h-screen">
      <DeviceList 
        devices={currentDevices} // Truyền danh sách đã cắt theo trang
        totalItems={devices.length} // Tổng số lượng bản ghi để hiển thị thông tin
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        onAdd={() => { setEditing(null); setIsOpen(true); }} 
        onEdit={(d) => { setEditing(d); setIsOpen(true); }} 
        onDelete={handleDelete} 
      />
      
      <DeviceModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        onSave={handleSave} 
        deviceData={editing} 
      />
    </div>
  );
};

export default DeviceManager;