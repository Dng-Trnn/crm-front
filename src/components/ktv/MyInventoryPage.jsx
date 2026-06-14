import React, { useEffect, useState } from 'react';
import axios from 'axios';

const MyInventoryPage = ({ authConfig }) => {
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    // Chỉ gọi API khi đã có authConfig
    if (!authConfig) return;

    const fetchInventory = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/inventory/my-parts', authConfig);
        setInventory(res.data);
      } catch (err) {
        console.error("Không tải được kho:", err);
      }
    };
    fetchInventory();
  }, [authConfig]);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Kho linh kiện trên xe của tôi</h2>
      <table className="min-w-full bg-white shadow-md rounded">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-3 text-left">Tên linh kiện</th>
            <th className="p-3 text-center">Số lượng</th>
            <th className="p-3 text-center">Bảo hành</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((item) => (
            <tr key={item.part_id} className="border-t">
              <td className="p-3">{item.part_info?.part_name}</td>
              <td className="p-3 text-center font-bold text-blue-600">{item.quantity}</td>
              <td className="p-3 text-center">{item.part_info?.warranty_months} tháng</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MyInventoryPage;