const mysql = require('mysql2/promise');
require('dotenv').config();

// Tạo Connection Pool thay vì kết nối đơn lẻ
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 20, // Giới hạn 10 kết nối đồng thời để không làm quá tải Railway
    queueLimit: 0
});

// Kiểm tra kết nối ngay khi khởi động Server
db.getConnection()
    .then(connection => {
        console.log('✅ Đã kết nối thành công tới Production Database trên Railway!');
        connection.release(); // Trả kết nối lại cho Pool sau khi test xong
    })
    .catch(error => {
        console.error('❌ KẾT NỐI DATABASE THẤT BẠI:', error.message);
    });

module.exports = db;