const express = require('express');
const router = express.Router();

const { getMaterials, uploadMaterial, getRelatedMaterials } = require('../controllers/materialController');

// Khai báo đường dẫn API cho phương thức GET (Lấy danh sách)
router.get('/', getMaterials);

// ĐÃ THÊM: Đường dẫn lấy tài liệu liên quan
router.get('/:id/related', getRelatedMaterials);

// Khai báo đường dẫn API cho phương thức POST (Tải lên tài liệu mới)
router.post('/', uploadMaterial);

module.exports = router;