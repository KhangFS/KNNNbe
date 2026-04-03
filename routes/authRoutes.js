const express = require('express');
const router = express.Router();
const { register, login, logout, checkMe } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// ĐÃ SỬA: Gọi đúng hàm checkMe từ Controller thay vì tự viết lại hàm vô danh ở đây
router.get('/me', checkMe);

module.exports = router;