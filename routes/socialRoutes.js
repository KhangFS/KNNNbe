const express = require('express');
const router = express.Router();
const { requireLogin } = require('../middlewares/auth');
const { createPost, getPosts, createComment, toggleLike, getComments, getStats, getTopContributors } = require('../controllers/socialController');

router.use(requireLogin);

router.post('/posts', createPost);
router.get('/posts', getPosts);
router.post('/likes', toggleLike);

router.post('/comments', createComment);
router.get('/posts/:id/comments', getComments);

router.get('/stats', getStats);

// ĐÃ THÊM: Cổng lấy Top Contributors
router.get('/top-contributors', getTopContributors);

module.exports = router;