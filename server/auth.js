const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'tiktok-clone-secret-key-change-in-production-2024';
const JWT_EXPIRES_IN = '30d';

function generateToken(userId) {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (err) {
        return null;
    }
}

// Middleware: require authentication
function authRequired(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ error: 'جلسة منتهية، سجل دخول مرة ثانية' });
    }

    req.userId = decoded.userId;
    next();
}

// Middleware: optional authentication (doesn't fail if no token)
function authOptional(req, res, next) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);
        if (decoded) {
            req.userId = decoded.userId;
        }
    }
    next();
}

module.exports = { generateToken, verifyToken, authRequired, authOptional, JWT_SECRET };
