import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import UserList from './UserList';
import UserModal from './UserModal';

const UserManagement = ({ authConfig }) => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
    const itemsPerPage = 5;
    const [page, setPage] = useState(1);
  const fetchData = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/users`, authConfig);
      setUsers(res.data || []);
    } catch (err) { console.error("Lỗi:", err); }
  };
  useEffect(() => { fetchData(); }, []);

  // Lọc dữ liệu ngay tại component cha trước khi truyền xuống UserList
  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase();
    return users.filter(u => 
      u.full_name?.toLowerCase().includes(term) || 
      u.phone?.includes(term)
    );
  }, [users, search]);
// Reset trang về 1 khi search thay đổi
  useEffect(() => { setPage(1); }, [search]);

  // 2. Phân trang (cắt mảng sau khi lọc)
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const displayedUsers = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, page]);
  const handleSave = async (data) => {
    try {
      if (editingUser) await axios.put(`http://localhost:5000/api/users/${editingUser.id}`, data, authConfig);
      else await axios.post('http://localhost:5000/api/users', data, authConfig);
      setIsOpen(false);
      fetchData();
    } catch (err) { console.error("Lỗi lưu dữ liệu:", err); }
  };

  return (
    <div className="p-6">
      {/* Nút thêm cũ đã được gỡ bỏ, UserList sẽ tự quản lý nút thêm */}
      <UserList 
        users={displayedUsers} // Truyền danh sách đã cắt
        search={search}
        setSearch={setSearch}
        onAdd={() => { setEditingUser(null); setIsOpen(true); }}
        onEdit={(u) => { setEditingUser(u); setIsOpen(true); }}
        
        // Truyền thêm props phân trang
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
      <UserModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        onSave={handleSave} 
        userData={editingUser} 
        authConfig={authConfig} 
      />
      
    </div>
  );
};



export default UserManagement;