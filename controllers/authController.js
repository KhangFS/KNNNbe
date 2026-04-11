const bcrypt = require('bcryptjs');
const db = require('../database');

const register = async (req, res) => {
    const { username, password, major_id } = req.body;

    if (!username || !password || !major_id) {
        return res.status(400).json({ error: 'Vui lòng nhập tên, mật khẩu và chọn Ngành học!' });
    }

    // BỔ SUNG: Trạm gác chặn mật khẩu yếu từ API
    if (password.length < 6) {
        return res.status(400).json({ error: 'Mật khẩu quá ngắn. Vui lòng nhập ít nhất 6 ký tự!' });
    }

    try {
        const hash = await bcrypt.hash(password, 10);
        const avatarUrl = `https://robohash.org/${encodeURIComponent(username)}.png?set=set4&bgset=bg1`; 
        
        const [result] = await db.query(
            'INSERT INTO users (username, password_hash, avatar_url, major_id) VALUES (?, ?, ?, ?)',
            [username, hash, avatarUrl, major_id]
        );
        
        res.status(201).json({ user_id: result.insertId, username, major_id });
    } catch (error) {
        console.error("🔥 LỖI DATABASE KHI REGISTER:", error);
        
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Tên đăng nhập đã tồn tại!' });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_NO_REFERENCED_ROW') {
            return res.status(400).json({ error: 'Ngành học này không tồn tại trong Hệ thống!' });
        }
        res.status(500).json({ error: 'Lỗi hệ thống nội bộ (Internal Server Error)' });
    }
};

const login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Missing username or password' });
    }

    try {
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);

        if (users.length === 0) {
            return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu!' });
        }

        const user = users[0];

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu!' });
        }

        req.session.userId = user.user_id;

        res.json({ message: 'Login successful', userId: user.user_id });
    } catch (error) {
        console.error("🔥 LỖI DATABASE KHI LOGIN:", error);
        res.status(500).json({ error: 'Lỗi hệ thống nội bộ (Internal Server Error)' });
    }
};

const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ error: 'Could not log out' });
        res.clearCookie('connect.sid'); 
        res.json({ message: 'Logged out successfully' });
    });
};

const checkMe = async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Chưa đăng nhập' });
    }
    
    try {
        const userId = req.session.userId;
        
        const [users] = await db.query('SELECT username, major_id FROM users WHERE user_id = ?', [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'Không tìm thấy người dùng' });
        }
        const user = users[0];
        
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
            WHERE m.user_id = ? 
            ORDER BY m.id DESC
        `, [userId]);
        
        const formattedMaterials = materials.map(m => ({
            ...m,
            major_name: m.major_name,
            subject_name: m.subject_name,
            major: m.major_id ? { id: m.major_id, name: m.major_name } : null,
            subject: m.subject_id ? { id: m.subject_id, name: m.subject_name } : null
        }));
        
        res.status(200).json({ 
            message: 'Cookie hợp lệ', 
            user_id: userId,
            username: user.username,
            major_id: user.major_id,
            documents: formattedMaterials,
            docCount: formattedMaterials.length,
            followers: 0,
            following: 0,
            totalDownloads: 0
        });
    } catch (error) {
        console.error("Lỗi checkMe:", error);
        res.status(500).json({ error: "Lỗi lấy thông tin Profile" });
    }
};

module.exports = { register, login, logout, checkMe };