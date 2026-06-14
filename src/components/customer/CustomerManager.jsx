import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CustomerList from './CustomerList';
import CustomerModal from './CustomerModal';

const CustomerManager = ({ authConfig }) => {
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  // Phân trang (5 khách hàng mỗi bảng)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Lấy danh sách khách hàng hoặc Tìm kiếm theo SĐT / Tên
  const fetchCustomers = async (query = '') => {
    try {
     const url = query
        ? `http://localhost:5000/api/customers/search?q=${encodeURIComponent(query)}` 
        : 'http://localhost:5000/api/customers'; 
      
      const res = await axios.get(url, authConfig);
      setCustomers(res.data);
      setCurrentPage(1);
    } catch (err) {
      console.error('Lỗi tải danh sách khách hàng:', err);
    }
  };


  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchCustomers(searchQuery);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Xử lý tạo mới lượt lắp đặt (gồm Khách hàng + Thiết bị gắn kèm)
  const handleSave = async (formData) => {
    try {
     await axios.post('http://localhost:5000/api/customers', formData, authConfig);
      alert('Ghi nhận lắp đặt thành công!');
      setIsOpen(false);
      fetchCustomers(searchQuery);
    } catch (err) {
      console.error('Lỗi khi ghi nhận lắp đặt:', err);
      alert(err.response?.data?.message || 'Đã xảy ra lỗi hệ thống!');
    }
  };

  // Tính toán phân trang trực tiếp ở Frontend
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCustomers = customers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(customers.length / itemsPerPage);

  return (
    <div className="p-6 h-screen">
      <CustomerList 
        customers={currentCustomers}
        totalItems={customers.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        onAddInstallation={() => setIsOpen(true)}
      />

      <CustomerModal 
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSave={handleSave}
        authConfig={authConfig} // Truyền xuống để modal tự load danh mục máy gốc
      />
    </div>
  );
};

export default CustomerManager;