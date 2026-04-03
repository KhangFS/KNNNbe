const express = require('express');
const router = express.Router();
const { submitContactForm } = require('../controllers/contactController');

// LƯU Ý: Đây là Public Route, không có middleware requireLogin bảo vệ
router.post('/submit', submitContactForm);

module.exports = router;