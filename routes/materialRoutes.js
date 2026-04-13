const express = require('express');
const router = express.Router();

// BỔ SUNG: Import thêm hàm deleteMaterial
const { getMaterials, uploadMaterial, getRelatedMaterials, deleteMaterial } = require('../controllers/materialController');

// Khai báo đường dẫn API cho phương thức GET (Lấy danh sách)
router.get('/', getMaterials);

// Đường dẫn lấy tài liệu liên quan
router.get('/:id/related', getRelatedMaterials);

// Khai báo đường dẫn API cho phương thức POST (Tải lên tài liệu mới)
router.post('/', uploadMaterial);

// ĐÃ THÊM: Đường dẫn API cho phương thức DELETE (Xóa tài liệu)
router.delete('/:id', deleteMaterial);

module.exports = router;