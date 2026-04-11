const db = require('./database');

console.log("=========================================");
console.log("🌱 ĐANG BƠM DỮ LIỆU KHỞI TẠO (MAJORS & SUBJECTS)...");
console.log("=========================================");

try {
    // 1. Bơm Ngành học
    const insertMajor = db.prepare(`INSERT OR IGNORE INTO majors (major_id, major_name) VALUES (?, ?)`);
    insertMajor.run(1, 'Computer Science');
    insertMajor.run(2, 'Business');
    insertMajor.run(3, 'Law');
    console.log("✅ Đã tạo Ngành học mẫu");

    // 2. Bơm Môn học chuẩn của team (Dùng subject_code thay vì name)
    const insertSubject = db.prepare(`INSERT OR IGNORE INTO subjects (subject_id, subject_code, subject_name, theoretical_credits, practical_credits) VALUES (?, ?, ?, ?, ?)`);
    insertSubject.run(1, 'IT001', 'C++ OOP', 3, 1);
    insertSubject.run(2, 'IT002', 'Database Systems', 3, 1);
    insertSubject.run(3, 'IT003', 'Data Structures', 3, 1);
    console.log("✅ Đã tạo Môn học mẫu");

    // 3. Liên kết Ngành và Môn học (Ngành CS học 3 môn trên)
    const insertMajorSubject = db.prepare(`INSERT OR IGNORE INTO major_subjects (major_id, subject_id) VALUES (?, ?)`);
    insertMajorSubject.run(1, 1);
    insertMajorSubject.run(1, 2);
    insertMajorSubject.run(1, 3);
    console.log("✅ Đã liên kết Khung chương trình");

    console.log("=========================================");
    console.log("🎉 BƠM DỮ LIỆU THÀNH CÔNG! BẠN CÓ THỂ BẬT LẠI SERVER (node app.js)");
} catch (error) {
    console.error("❌ LỖI BƠM DỮ LIỆU:", error.message);
}