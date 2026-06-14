import React, { useState, useEffect } from 'react';
import axios from 'axios';
import RegionList from './RegionList';
import RegionModal from './RegionModal';

const RegionManagement = ({ authConfig }) => {
  const [regions, setRegions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchRegions = async () => {
    const res = await axios.get('http://localhost:5000/api/regions', authConfig);
    setRegions(res.data);
  };

  useEffect(() => { fetchRegions(); }, []);

  const handleSave = async (data) => {
    if (editing) await axios.put(`http://localhost:5000/api/regions/${editing.id}`, data, authConfig);
    else await axios.post('http://localhost:5000/api/regions', data, authConfig);
    setIsOpen(false);
    fetchRegions();
  };

  const handleDelete = async (id) => {
    if(window.confirm('Xóa khu vực này?')) {
      await axios.delete(`http://localhost:5000/api/regions/${id}`, authConfig);
      fetchRegions();
    }
  };

  return (
    <div className="p-6 h-screen">
      <RegionList regions={regions} onAdd={() => {setEditing(null); setIsOpen(true)}} onEdit={(r) => {setEditing(r); setIsOpen(true)}} onDelete={handleDelete} />
      <RegionModal isOpen={isOpen} onClose={() => setIsOpen(false)} onSave={handleSave} regionData={editing} />
    </div>
  );
};
export default RegionManagement;