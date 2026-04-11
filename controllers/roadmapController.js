const db = require('../database');

const getMajors = async (req, res) => {
    try {
        const [majors] = await db.query('SELECT major_id as id, major_name as name FROM majors ORDER BY major_id ASC');
        res.json(majors);
    } catch (error) {
        console.error("Lỗi getMajors:", error);
        res.status(500).json({ error: 'Lỗi lấy danh sách Ngành' });
    }
};

const getAllSubjects = async (req, res) => {
    try {
        const [subjects] = await db.query(`
            SELECT 
                s.subject_id, 
                s.subject_code, 
                s.subject_name, 
                GROUP_CONCAT(ms.major_id) as major_ids
            FROM subjects s
            JOIN major_subjects ms ON s.subject_id = ms.subject_id
            GROUP BY s.subject_id, s.subject_code, s.subject_name
        `);
        
        const formatted = subjects.map(s => ({
            id: s.subject_id,
            subject_id: s.subject_id,
            name: `${s.subject_code} - ${s.subject_name}`,
            subject_name: `${s.subject_code} - ${s.subject_name}`,
            major_ids: s.major_ids ? s.major_ids.split(',').map(Number) : []
        }));
        
        res.json(formatted);
    } catch (error) {
        console.error("Lỗi getAllSubjects:", error);
        res.status(500).json({ error: 'Lỗi lấy danh sách Môn học' });
    }
};

const getLearningProgress = async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) return res.status(401).json({ error: 'Chưa đăng nhập' });

        const [users] = await db.query('SELECT major_id FROM users WHERE user_id = ?', [userId]);
        if (users.length === 0 || !users[0].major_id) {
            return res.status(400).json({ error: 'Tài khoản chưa được phân Ngành học' });
        }
        const user = users[0];

        const [records] = await db.query(`
            SELECT
                s.subject_id,
                s.subject_code,
                s.subject_name,
                (s.theoretical_credits + s.practical_credits) as credits,
                usr.record_id,
                sc.score
            FROM subjects s
            JOIN major_subjects ms ON s.subject_id = ms.subject_id
            LEFT JOIN user_subject_records usr ON usr.subject_id = s.subject_id AND usr.user_id = ?
            LEFT JOIN scores sc ON sc.record_id = usr.record_id
            WHERE ms.major_id = ?
        `, [userId, user.major_id]);

        let completedCredits = 0;
        let totalGradePoints = 0;

        const subjectsData = records.map(row => {
            const isCompleted = row.record_id !== null;
            const score = row.score !== null ? row.score : '';

            if (isCompleted && score !== '') {
                const numScore = parseFloat(score);
                completedCredits += row.credits;
                totalGradePoints += (numScore * row.credits);
            } else if (isCompleted) {
                completedCredits += row.credits; 
            }

            return {
                id: row.subject_id,
                code: row.subject_code,
                title: row.subject_name,
                credits: row.credits,
                is_completed: isCompleted,
                score: score
            };
        });

        const cgpa = completedCredits > 0 && totalGradePoints > 0
            ? (totalGradePoints / completedCredits).toFixed(2)
            : 0;

        res.json({
            cgpa: parseFloat(cgpa),
            totalCredits: 130, 
            completedCredits,
            subjects: subjectsData
        });

    } catch (error) {
        console.error('Lỗi getLearningProgress:', error);
        res.status(500).json({ error: 'Lỗi lấy tiến trình học tập' });
    }
};

const updateGrade = async (req, res) => {
    const userId = req.session.userId;
    const { subject_id, is_completed, score } = req.body;

    if (!userId) return res.status(401).json({ error: 'Chưa đăng nhập' });

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction(); 

        if (!is_completed) {
            // Xóa điểm trước (con), xóa record sau (cha) để tránh lỗi Khóa ngoại
            const [existingRecords] = await connection.query('SELECT record_id FROM user_subject_records WHERE user_id = ? AND subject_id = ?', [userId, subject_id]);
            
            if (existingRecords.length > 0) {
                const recordId = existingRecords[0].record_id;
                await connection.query('DELETE FROM scores WHERE record_id = ?', [recordId]);
                await connection.query('DELETE FROM user_subject_records WHERE record_id = ?', [recordId]);
            }
        } else {
            const [existingRecords] = await connection.query('SELECT record_id FROM user_subject_records WHERE user_id = ? AND subject_id = ?', [userId, subject_id]);
            
            let record_id;
            if (existingRecords.length === 0) {
                const [info] = await connection.query('INSERT INTO user_subject_records (user_id, subject_id) VALUES (?, ?)', [userId, subject_id]);
                record_id = info.insertId; 
            } else {
                record_id = existingRecords[0].record_id;
            }

            if (score !== undefined && score !== '' && score !== null) {
                await connection.query(`INSERT IGNORE INTO score_types (score_type_id, score_type_name) VALUES (1, 'Tổng kết')`);
                
                const [existingScores] = await connection.query('SELECT score_id FROM scores WHERE record_id = ? AND score_type_id = 1', [record_id]);
                
                if (existingScores.length > 0) {
                    await connection.query('UPDATE scores SET score = ? WHERE score_id = ?', [score, existingScores[0].score_id]);
                } else {
                    await connection.query('INSERT INTO scores (record_id, score_type_id, score) VALUES (?, 1, ?)', [record_id, score]);
                }
            } else {
                await connection.query('DELETE FROM scores WHERE record_id = ?', [record_id]);
            }
        }

        await connection.commit();
        res.json({ message: 'Cập nhật thành công' });

    } catch (error) {
        await connection.rollback(); 
        console.error('Lỗi updateGrade:', error);
        res.status(500).json({ error: 'Lỗi cập nhật điểm' });
    } finally {
        connection.release();
    }
};

module.exports = { getMajors, getAllSubjects, getLearningProgress, updateGrade };