const db = require('../database');

const submitContactForm = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Xác thực dữ liệu cơ bản
        if (!name || !email || !subject || !message) {
            return res.status(400).json({ error: 'Vui lòng điền đầy đủ các trường thông tin.' });
        }

        // Kiểm tra định dạng email bằng Regex cơ bản
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Định dạng email không hợp lệ.' });
        }

        // Chuyển sang await db.query() của mysql2/promise
        const [result] = await db.query(
            `INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)`,
            [name, email, subject, message]
        );

        // Trả về insertId từ kết quả của MySQL
        res.status(201).json({ 
            message: 'Tin nhắn của bạn đã được gửi thành công!',
            contact_id: result.insertId 
        });
    } catch (error) {
        console.error('🔥 LỖI DATABASE KHI SUBMIT CONTACT:', error);
        res.status(500).json({ error: 'Lỗi hệ thống khi gửi tin nhắn.' });
    }
};

module.exports = { submitContactForm };