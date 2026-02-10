const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { generateToken } = require('../auth');
const { getDb } = require('../database');

function createAuthRoutes() {
    const router = express.Router();

    // POST /api/auth/register
    router.post('/register', async (req, res) => {
        try {
            const db = getDb();
            const { username, email, password, displayName } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
            }
            if (username.length < 3 || username.length > 20) {
                return res.status(400).json({ error: 'اسم المستخدم يجب أن يكون بين 3 و 20 حرف' });
            }
            if (password.length < 6) {
                return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
            }

            const existing = await db.execute({ sql: 'SELECT id FROM users WHERE username = ? OR email = ?', args: [username, email] });
            if (existing.rows.length > 0) {
                return res.status(409).json({ error: 'اسم المستخدم أو الإيميل مستخدم بالفعل' });
            }

            const id = uuidv4();
            const passwordHash = bcrypt.hashSync(password, 10);
            const avatar = `https://i.pravatar.cc/150?u=${username}`;

            await db.execute({
                sql: 'INSERT INTO users (id, username, display_name, email, password_hash, avatar) VALUES (?, ?, ?, ?, ?, ?)',
                args: [id, username, displayName || username, email, passwordHash, avatar],
            });

            const token = generateToken(id);
            const result = await db.execute({ sql: 'SELECT id, username, display_name, avatar, bio, verified, followers_count, following_count, likes_count FROM users WHERE id = ?', args: [id] });

            res.status(201).json({ token, user: result.rows[0] });
        } catch (err) {
            console.error('Register error:', err);
            res.status(500).json({ error: 'حدث خطأ في التسجيل' });
        }
    });

    // POST /api/auth/login
    router.post('/login', async (req, res) => {
        try {
            const db = getDb();
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({ error: 'اسم المستخدم وكلمة المرور مطلوبين' });
            }

            const result = await db.execute({ sql: 'SELECT * FROM users WHERE username = ? OR email = ?', args: [username, username] });
            if (result.rows.length === 0) {
                return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غلط' });
            }

            const user = result.rows[0];
            if (!bcrypt.compareSync(password, user.password_hash)) {
                return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غلط' });
            }

            const token = generateToken(user.id);
            res.json({
                token,
                user: {
                    id: user.id, username: user.username, display_name: user.display_name,
                    avatar: user.avatar, bio: user.bio, verified: user.verified,
                    followers_count: user.followers_count, following_count: user.following_count,
                    likes_count: user.likes_count,
                },
            });
        } catch (err) {
            console.error('Login error:', err);
            res.status(500).json({ error: 'حدث خطأ في تسجيل الدخول' });
        }
    });

    return router;
}

module.exports = createAuthRoutes;
