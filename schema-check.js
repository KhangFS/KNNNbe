// Thay 'database.sqlite' bằng đúng đường dẫn file DB bạn đang xài (ví dụ: './db/database.sqlite')
const dbPath = 'database.sqlite'; 
const db = require('better-sqlite3')(dbPath);

console.log(`=========================================`);
console.log(`🔍 ĐANG KIỂM TRA FILE: ${dbPath}`);
console.log(`=========================================`);

try {
    // Lấy câu lệnh gốc đã tạo ra bảng materials
    const row = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='materials'").get();
    
    if (row) {
        console.log("CẤU TRÚC THẬT SỰ TRONG Ổ CỨNG LÀ:");
        console.log("-----------------------------------------");
        console.log(row.sql);
        console.log("-----------------------------------------");
    } else {
        console.log("❌ KHÔNG TÌM THẤY BẢNG 'materials' TRONG FILE DATABASE NÀY!");
        console.log("👉 Kết luận: Bạn đang kết nối nhầm file Database rồi!");
    }
} catch (error) {
    console.error("LỖI KHI ĐỌC DATABASE:", error.message);
}