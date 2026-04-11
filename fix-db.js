const db = require('better-sqlite3')('database.sqlite'); 

console.log("=========================================");
console.log("🛠️ ĐANG PHẪU THUẬT DATABASE (LẦN 2)...");
console.log("=========================================");

// Danh sách các cột bắt buộc phải có dựa theo tài liệu KNNNWeb.docx và logic Frontend
const columnsToAdd = [
    { name: 'user_id', type: 'INT' },      // Bị thiếu theo log hiện tại
    { name: 'subject_id', type: 'INT' },   // Phục vụ logic "Chia Môn"
    { name: 'major_id', type: 'INT' }      // Phục vụ logic "Chia Ngành"
];

for (const col of columnsToAdd) {
    try {
        db.prepare(`ALTER TABLE materials ADD COLUMN ${col.name} ${col.type};`).run();
        console.log(`✅ Thành công: Đã thêm cột '${col.name}' vào bảng 'materials'.`);
    } catch (error) {
        // Nếu cột đã tồn tại, SQLite sẽ văng lỗi. Ta bắt lỗi này để không làm crash script.
        console.log(`⚠️ Bỏ qua '${col.name}': Cột này có thể đã tồn tại trong DB.`);
    }
}

console.log("=========================================");
console.log("🎉 PHẪU THUẬT HOÀN TẤT! HÃY CHẠY LẠI SERVER NODE.JS");