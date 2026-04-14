const db = require('../database');

const createPost = async (req, res) => {
    try {
        const { content } = req.body; 
        const userId = req.session.userId;

        if (!content) return res.status(400).json({ error: 'Nội dung bài viết không được để trống' });

        // Bước 1: Insert bài viết mới
        const [result] = await db.query('INSERT INTO posts (user_id, content) VALUES (?, ?)', [userId, content]);

        // ĐÃ VÁ LỖI HIDDEN BUG: Lấy cả username VÀ major_name để trả về Frontend cho tính năng Optimistic UI
        const [userInfo] = await db.query(`
            SELECT u.username, m.major_name 
            FROM users u
            LEFT JOIN majors m ON u.major_id = m.major_id
            WHERE u.user_id = ?
        `, [userId]);

        res.status(201).json({ 
            id: result.insertId,
            author: userInfo[0]?.username,
            major_name: userInfo[0]?.major_name, // Frontend sẽ dùng cái này để đắp lên chữ "Vừa xong" ngay lập tức
            content: content, 
            likes_count: 0,
            comments_count: 0,
            is_liked_by_me: 0
        });
    } catch (error) {
        console.error("Lỗi createPost:", error);
        res.status(500).json({ error: "Lỗi hệ thống khi đăng bài" });
    }
};

const getPosts = async (req, res) => {
    try {
        const userId = req.session?.userId || 0;
        
        // ĐÃ SỬA: Bổ sung JOIN bảng majors để móc được tên ngành học (major_name)
        const [posts] = await db.query(`
            SELECT 
                p.post_id AS id, 
                p.content,
                p.created_at,
                u.username AS author,
                m.major_name, 
                (SELECT COUNT(*) FROM likes WHERE post_id = p.post_id) AS likes_count,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.post_id) AS comments_count,
                EXISTS(SELECT 1 FROM likes WHERE post_id = p.post_id AND user_id = ?) AS is_liked_by_me
            FROM posts p
            LEFT JOIN users u ON p.user_id = u.user_id
            LEFT JOIN majors m ON u.major_id = m.major_id 
            ORDER BY p.post_id DESC
        `, [userId]);
        
        res.json(posts);
    } catch (error) {
        console.error("Lỗi getPosts:", error);
        res.status(500).json({ error: "Lỗi hệ thống khi tải bảng tin" });
    }
};

const toggleLike = async (req, res) => {
    try {
        const { post_id } = req.body;
        const userId = req.session.userId;

        if (!post_id) return res.status(400).json({ error: 'Post ID is required' });

        const [existingLike] = await db.query('SELECT * FROM likes WHERE user_id = ? AND post_id = ?', [userId, post_id]);

        if (existingLike.length > 0) {
            await db.query('DELETE FROM likes WHERE user_id = ? AND post_id = ?', [userId, post_id]);
            return res.json({ message: 'Post unliked', liked: false });
        } else {
            await db.query('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', [userId, post_id]);
            return res.json({ message: 'Post liked', liked: true });
        }
    } catch (error) {
        console.error("Lỗi toggleLike:", error);
        res.status(500).json({ error: "Lỗi thả tim" });
    }
};

const createComment = async (req, res) => {
    try {
        const { post_id, content } = req.body;
        const userId = req.session.userId;

        if (!post_id || !content) return res.status(400).json({ error: 'Post ID and content required' });

        const [result] = await db.query('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', [post_id, userId, content]);

        const [users] = await db.query('SELECT username FROM users WHERE user_id = ?', [userId]);

        res.status(201).json({ id: result.insertId, post_id, author: users[0]?.username, content });
    } catch (error) {
        console.error("Lỗi createComment:", error);
        res.status(500).json({ error: "Lỗi bình luận" });
    }
};

const getComments = async (req, res) => {
    try {
        const postId = req.params.id;
        const [comments] = await db.query(`
            SELECT c.comment_id AS id, c.post_id, c.content, c.created_at, u.username AS author 
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.user_id 
            WHERE c.post_id = ? 
            ORDER BY c.comment_id ASC
        `, [postId]);
        
        res.json(comments);
    } catch (error) {
        console.error("Lỗi getComments:", error);
        res.status(500).json({ error: "Lỗi tải bình luận" });
    }
};

const getStats = async (req, res) => {
    try {
        const [
            [[{ count: members }]], 
            [[{ count: docs }]], 
            [[{ count: posts }]], 
            [[{ count: comments }]]
        ] = await Promise.all([
            db.query('SELECT COUNT(*) AS count FROM users'),
            db.query('SELECT COUNT(*) AS count FROM materials'),
            db.query('SELECT COUNT(*) AS count FROM posts'),
            db.query('SELECT COUNT(*) AS count FROM comments')
        ]);
        
        res.json({ members, docs, postsToday: posts, totalComments: comments });
    } catch (error) {
        console.error("Lỗi getStats:", error);
        res.status(500).json({ error: "Lỗi lấy thống kê" });
    }
};

const getTopContributors = async (req, res) => {
    try {
        const [topContributors] = await db.query(`
            SELECT u.username AS name, COUNT(m.id) AS docs
            FROM users u
            JOIN materials m ON u.user_id = m.user_id
            GROUP BY u.user_id
            ORDER BY docs DESC
            LIMIT 3
        `);
        res.json(topContributors);
    } catch (error) {
        console.error("Lỗi lấy Top Contributors:", error);
        res.status(500).json({ error: "Lỗi lấy danh sách đóng góp" });
    }
};

module.exports = { createPost, getPosts, createComment, toggleLike, getComments, getStats, getTopContributors };