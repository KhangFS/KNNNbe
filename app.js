require('dotenv').config(); // Load biến môi trường từ file .env
const express = require('express');
const session = require('express-session');
const cors = require('cors');

// Import các file định tuyến API
const authRoutes = require('./routes/authRoutes');
const socialRoutes = require('./routes/socialRoutes');
const materialRoutes = require('./routes/materialRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const contactRoutes = require('./routes/contactRoutes');
const app = express();

// ==========================================
// 1. BIẾN MÔI TRƯỜNG (CÔNG TẮC CHUYỂN ĐỔI)
// ==========================================
// Nếu trong file .env ghi NODE_ENV=production thì biến này sẽ mang giá trị true
const isProd = process.env.NODE_ENV === 'production';

// ==========================================
// 2. CẤU HÌNH LÍNH GÁC CORS
// ==========================================

// CẢNH BÁO: Phải đặt khối app.use(cors(...)) này TRƯỚC TẤT CẢ các app.use(routes)
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://v0-uit-hub.vercel.app', // Kiểm tra chính xác link đang chạy trong ảnh 6c5071.png
    'https://uit-hub.vercel.app',
    'https://vm-lnb8spvw4mwzhpm4h6v01n.vusercontent.net'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  // ĐÃ VÁ LỖI: Thêm header ngrok vào danh sách cho phép
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'] 
}));

// ==========================================
// 3. MIDDLEWARE RADAR THEO DÕI REQUEST
// ==========================================
app.use((req, res, next) => {
    console.log(`[RADAR] FE đang gọi: ${req.method} ${req.url}`);
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('trust proxy', 1);

// ==========================================
// 4. CẤU HÌNH KÉT SẮT SESSION
// ==========================================
// Bỏ trống mục 'store' nghĩa là đang dùng MemoryStore (RAM) mặc định của Node.js
app.use(session({
    secret: 'internal-uit-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: isProd,                 // Tự động: Local (false) -> Public (true)
        sameSite: isProd ? 'none' : 'lax', // Tự động: Local ('lax') -> Public ('none')
        httpOnly: true,                 // Chống XSS (hacker lấy cắp qua Javascript)
        maxAge: 24 * 60 * 60 * 1000     // Thẻ thông hành sống 1 ngày
    }
}));

// ==========================================
// 5. KHAI BÁO CÁC ĐƯỜNG DẪN API
// ==========================================
app.use('/auth', authRoutes);
app.use('/social', socialRoutes);
app.use('/materials', materialRoutes);
app.use('/roadmap', roadmapRoutes);
app.use('/contact', contactRoutes);

// ==========================================
// 6. KHỞI ĐỘNG SERVER
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`===========================================`);
    console.log(`[SYSTEM] Server đang chạy tại cổng ${PORT}`);
    console.log(`[SYSTEM] Trạng thái môi trường: ${isProd ? 'PRODUCTION (Public)' : 'DEVELOPMENT (Local)'}`);
    console.log(`[SYSTEM] Frontend được phép: ${process.env.FRONTEND_URL || 'http://localhost:3001'}`);
    console.log(`===========================================`);
});