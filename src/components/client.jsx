import { io } from "socket.io-client";

// Đảm bảo kết nối tới đúng port 5000
const socket = io("http://localhost:5000");

socket.on("connect", () => {
    console.log("Client thông báo: Đã kết nối với Server!");
    
    // Ép gửi dữ liệu mỗi 2 giây
    setInterval(() => {
        const fakeData = { ktvId: 1, lat: 21.0285, lng: 105.8542 };
        socket.emit("update-location", fakeData);
        console.log("Client thông báo: Đã gửi dữ liệu giả lập!");
    }, 2000);
});

socket.on("connect_error", (err) => {
    console.error("Lỗi kết nối:", err.message);
});