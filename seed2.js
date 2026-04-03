const db = require('./database');

console.log("=========================================");
console.log("🌱 ĐANG CẬP NHẬT LỘ TRÌNH NGÀNH COMPUTER SCIENCE...");
console.log("=========================================");

try {
    // 1. Xác định ID của ngành Computer Science
    const csMajor = db.prepare("SELECT major_id FROM majors WHERE major_name = 'Computer Science'").get();
    
    if (!csMajor) {
        console.error("❌ Không tìm thấy ngành 'Computer Science'. Hãy chạy seed.js trước!");
        process.exit(1);
    }

    const majorId = csMajor.major_id;

    // 2. Chuẩn bị các câu lệnh SQL theo schema của team
    const insertSubject = db.prepare(`
        INSERT OR IGNORE INTO subjects (subject_code, subject_name, theoretical_credits, practical_credits)
        VALUES (?, ?, ?, ?)
    `);

    const linkMajorSubject = db.prepare(`
        INSERT OR IGNORE INTO major_subjects (major_id, subject_id)
        VALUES (?, ?)
    `);

    // 3. Danh sách môn học bạn yêu cầu
    const newRoadmap = [
        { code: 'MA001', name: 'Giải tích', t: 4, p: 0 },         // Tổng 4 tín
        { code: 'MA002', name: 'Đại số tuyến tính', t: 3, p: 0 }, // Tổng 3 tín
        { code: 'IT001', name: 'Lập trình hướng đối tượng', t: 3, p: 1 }, // Tổng 3 tín
        { code: 'IT002', name: 'Cấu trúc dữ liệu và giải thuật', t: 3, p: 1 } // Tổng 3 tín
    ];

    // Chạy Transaction để đảm bảo an toàn dữ liệu
    const updateTransaction = db.transaction((subjects) => {
        for (const s of subjects) {
            // Thêm môn học vào bảng subjects
            insertSubject.run(s.code, s.name, s.t, s.p);
            
            // Lấy subject_id vừa tạo (hoặc đã có sẵn) để liên kết
            const subject = db.prepare("SELECT subject_id FROM subjects WHERE subject_code = ?").get(s.code);
            
            // Liên kết môn học vào ngành Computer Science
            linkMajorSubject.run(majorId, subject.subject_id);
            console.log(`✅ Đã nạp môn: ${s.name} (${s.t + s.p} tín chỉ)`);
        }
    });

    updateTransaction(newRoadmap);

    console.log("=========================================");
    console.log("🎉 CẬP NHẬT LỘ TRÌNH THÀNH CÔNG!");
    console.log("Mẹo: Bây giờ bạn có thể vào màn hình Progress để xem lộ trình này.");
} catch (error) {
    console.error("❌ LỖI KHI CHẠY SEED2:", error.message);
}