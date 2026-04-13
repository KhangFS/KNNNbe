const db = require('../database');

// ĐÃ NÂNG CẤP: Link Webhook Discord của team Admin
// Khuyên dùng: Đưa link này vào file .env (process.env.DISCORD_WEBHOOK_URL)
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || 'https://discord.com/api/webhooks/1492549225685454849/m1_n3jw4GT2Hs8T_gJEsAntxk52ueldYSGAnY-Ux5DAdWe3J-pVPlJEwxxSMJNBVYVPE';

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

        // 1. LƯU VÀO DATABASE (Nhiệm vụ cốt lõi)
        const [result] = await db.query(
            `INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)`,
            [name, email, subject, message]
        );

        // 2. BẮN BOT LÊN DISCORD (Nhiệm vụ vận hành)
        // Lưu ý: Hàm này chạy ngầm (async/catch) để không làm chậm thời gian phản hồi cho người dùng
        if (DISCORD_WEBHOOK_URL !== 'YOUR_DISCORD_WEBHOOK_URL_HERE') {
            const discordPayload = {
                username: "Knowledge Hub Admin", // Tên hiển thị của Bot
                avatar_url: "https://robohash.org/admin.pnghttps://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Logo_UIT_updated.svg/500px-Logo_UIT_updated.svg.png", // Avatar của Bot
                embeds: [{
                    title: `📩 Phản hồi mới: ${subject}`,
                    color: 0x0d9488, // Màu Teal đồng bộ với UI Frontend của bạn
                    fields: [
                        { name: "👤 Người gửi", value: name, inline: true },
                        { name: "📧 Email", value: email, inline: true },
                        { name: "📝 Nội dung", value: `\`\`\`\n${message}\n\`\`\``, inline: false }
                    ],
                    footer: { text: `Ticket ID: ${result.insertId} | Hệ thống UIT` },
                    timestamp: new Date().toISOString()
                }]
            };

            // Sử dụng Fetch API mặc định của Node.js (Node 18+)
            fetch(DISCORD_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(discordPayload)
            }).catch(err => console.error("Lỗi bắn Discord Webhook:", err));
        }

        // 3. BÁO CÁO THÀNH CÔNG CHO FRONTEND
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