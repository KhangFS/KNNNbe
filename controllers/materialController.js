const db = require('../database'); 

const getMaterials = async (req, res) => {
    try {
        // Lấy thông tin đầy đủ kèm JOIN tên Ngành/Môn
        const [materials] = await db.query(`
            SELECT 
                m.id, m.user_id, m.title, m.description, 
                m.drive_link AS drive_url, 
                m.file_type, m.created_at,
                m.major_id, maj.major_name,
                m.subject_id, sub.subject_name
            FROM materials m
            LEFT JOIN majors maj ON m.major_id = maj.major_id
            LEFT JOIN subjects sub ON m.subject_id = sub.subject_id
            ORDER BY m.id DESC
        `);
        
        // Chuẩn hóa cấu trúc để Frontend render mượt mà
        const formattedMaterials = materials.map(m => ({
            ...m,
            major_name: m.major_name,
            subject_name: m.subject_name,
            major: m.major_id ? { id: m.major_id, name: m.major_name } : null,
            subject: m.subject_id ? { id: m.subject_id, name: m.subject_name } : null
        }));

        res.status(200).json(formattedMaterials);
    } catch (error) {
        console.error("Lỗi getMaterials:", error);
        res.status(500).json({ error: 'Lỗi khi lấy dữ liệu tài liệu' });
    }
};

const getRelatedMaterials = async (req, res) => {
    try {
        const materialId = parseInt(req.params.id);
        if (isNaN(materialId)) return res.status(400).json({ error: 'ID tài liệu không hợp lệ' });

        const [currentDoc] = await db.query('SELECT subject_id FROM materials WHERE id = ?', [materialId]);
        
        if (currentDoc.length === 0 || !currentDoc[0].subject_id) {
            return res.status(200).json([]); 
        }

        const subjectId = currentDoc[0].subject_id;

        // Thêm JOIN vào đây để phần "Tài liệu liên quan" hiện tên thay vì ID
        const [related] = await db.query(`
            SELECT 
                m.id, m.title, m.drive_link AS drive_url, m.created_at,
                m.major_id, maj.major_name,
                m.subject_id, sub.subject_name
            FROM materials m
            LEFT JOIN majors maj ON m.major_id = maj.major_id
            LEFT JOIN subjects sub ON m.subject_id = sub.subject_id
            WHERE m.subject_id = ? AND m.id != ? 
            ORDER BY m.id DESC LIMIT 5
        `, [subjectId, materialId]);

        const formattedRelated = related.map(m => ({
            ...m,
            major: m.major_id ? { id: m.major_id, name: m.major_name } : null,
            subject: m.subject_id ? { id: m.subject_id, name: m.subject_name } : null
        }));

        res.status(200).json(formattedRelated);
    } catch (error) {
        console.error("Lỗi getRelatedMaterials:", error);
        res.status(500).json({ error: 'Lỗi khi lấy tài liệu liên quan' });
    }
};

const uploadMaterial = async (req, res) => {
    try {
        const title = req.body.title;
        const drive_url = req.body.drive_url || req.body.drive_link;
        const major_id = req.body.major_id ? parseInt(req.body.major_id) : null;
        const subject_id = req.body.subject_id ? parseInt(req.body.subject_id) : null;
        const user_id = req.session?.userId; 

        if (!user_id) {
            return res.status(401).json({ error: 'Vui lòng đăng nhập để upload tài liệu' });
        }

        if (!title || !drive_url) {
            return res.status(400).json({ error: 'Thiếu thông tin tên tài liệu hoặc link Drive' });
        }

        // Bước 1: Insert dữ liệu mới
        const [result] = await db.query(`
            INSERT INTO materials (user_id, title, drive_link, subject_id, major_id) 
            VALUES (?, ?, ?, ?, ?)
        `, [user_id, title, drive_url, subject_id, major_id]);

        const newId = result.insertId;

        // Bước 2: Sau khi chèn, truy vấn ngược lại kèm JOIN để lấy đầy đủ tên môn học
        const [newDocs] = await db.query(`
            SELECT 
                m.*, maj.major_name, sub.subject_name, m.drive_link AS drive_url
            FROM materials m
            LEFT JOIN majors maj ON m.major_id = maj.major_id
            LEFT JOIN subjects sub ON m.subject_id = sub.subject_id
            WHERE m.id = ?
        `, [newId]);

        const m = newDocs[0];
        const formattedDoc = {
            ...m,
            major: m.major_id ? { id: m.major_id, name: m.major_name } : null,
            subject: m.subject_id ? { id: m.subject_id, name: m.subject_name } : null
        };

        res.status(201).json(formattedDoc);

    } catch (error) {
        console.error('🔥 LỖI UPLOAD MATERIAL (DB):', error.message);
        res.status(500).json({ error: 'Lỗi hệ thống khi lưu vào CSDL' });
    }
};

// ==========================================
// ĐÃ THÊM: Controller xử lý Xóa tài liệu an toàn
// ==========================================
const deleteMaterial = async (req, res) => {
    try {
        const materialId = parseInt(req.params.id);
        const userId = req.session?.userId;

        // LỚP KHIÊN 1 (Authentication): Phải có Session
        if (!userId) {
            return res.status(401).json({ error: 'Vui lòng đăng nhập để thực hiện thao tác này' });
        }

        if (isNaN(materialId)) {
            return res.status(400).json({ error: 'ID tài liệu không hợp lệ' });
        }

        // LỚP KHIÊN 2 (Authorization): Kiểm tra xem ai là chủ của tài liệu này
        const [checkOwner] = await db.query('SELECT user_id FROM materials WHERE id = ?', [materialId]);
        
        if (checkOwner.length === 0) {
            return res.status(404).json({ error: 'Không tìm thấy tài liệu trên hệ thống' });
        }

        // Nếu ID người đang đăng nhập KHÔNG KHỚP với ID tác giả bài viết -> Phản đòn
        if (checkOwner[0].user_id !== userId) {
            return res.status(403).json({ error: 'Hành vi bị từ chối: Bạn không có quyền xóa tài liệu của người khác' });
        }

        // Sau khi qua 2 lớp khiên, thực thi trảm (Xóa an toàn)
        await db.query('DELETE FROM materials WHERE id = ?', [materialId]);

        res.status(200).json({ message: 'Tài liệu đã được xóa thành công' });

    } catch (error) {
        console.error('🔥 LỖI XÓA MATERIAL:', error);
        res.status(500).json({ error: 'Lỗi hệ thống khi xóa tài liệu' });
    }
};

// ĐÃ THÊM: Export hàm deleteMaterial ra ngoài
module.exports = { getMaterials, getRelatedMaterials, uploadMaterial, deleteMaterial };