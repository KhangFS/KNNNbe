const requireLogin = (req, res, next) => {
    // console.log('==== KHI ĐĂNG BÀI, SESSION Ở MIDDLEWARE LÀ ====', req.session);
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
};

module.exports = { requireLogin };