const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middlewares/auth');
const { 
    getMajors, getAllSubjects, 
    getLearningProgress, updateGrade 
} = require('../controllers/roadmapController');

router.get('/majors', getMajors);

router.use(requireLogin);

router.get('/subjects', getAllSubjects); 
router.get('/progress', getLearningProgress);
router.post('/grade', updateGrade); // Cổng duy nhất xử lý lưu điểm

module.exports = router;