const express = require('express');
const { authRequired, authOptional } = require('../auth');
const { getDb } = require('../database');

function createUserRoutes() {
    const router = express.Router();

    // GET /api/users/me/profile - must be before /:username
    router.get('/me/profile', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const result = await db.execute({
                sql: 'SELECT id, username, display_name, avatar, bio, verified, followers_count, following_count, likes_count FROM users WHERE id = ?',
                args: [req.userId],
            });
            if (result.rows.length === 0) return res.status(404).json({ error: 'المستخدم غير موجود' });
            const user = result.rows[0];
            res.json({ user: { ...user, verified: !!user.verified } });
        } catch (err) {
            console.error('Me error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // GET /api/users/search?q=query
    router.get('/search', authOptional, async (req, res) => {
        try {
            const db = getDb();
            const q = req.query.q || '';
            if (!q.trim()) return res.json({ users: [] });

            const result = await db.execute({
                sql: `SELECT id, username, display_name, avatar, bio, verified, followers_count 
                      FROM users WHERE username LIKE ? OR display_name LIKE ? LIMIT 20`,
                args: [`%${q}%`, `%${q}%`],
            });
            res.json({ users: result.rows.map(u => ({ ...u, verified: !!u.verified })) });
        } catch (err) {
            console.error('Search error:', err);
            res.status(500).json({ error: 'حدث خطأ في البحث' });
        }
    });

    // GET /api/users/:username
    router.get('/:username', authOptional, async (req, res) => {
        try {
            const db = getDb();
            const result = await db.execute({
                sql: 'SELECT id, username, display_name, avatar, bio, verified, followers_count, following_count, likes_count, created_at FROM users WHERE username = ?',
                args: [req.params.username],
            });
            if (result.rows.length === 0) return res.status(404).json({ error: 'المستخدم غير موجود' });

            const user = result.rows[0];
            let isFollowing = false, isSelf = false;
            if (req.userId) {
                isSelf = req.userId === user.id;
                if (!isSelf) {
                    const f = await db.execute({ sql: 'SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?', args: [req.userId, user.id] });
                    isFollowing = f.rows.length > 0;
                }
            }

            const vc = await db.execute({ sql: 'SELECT COUNT(*) as count FROM videos WHERE user_id = ?', args: [user.id] });
            const vids = await db.execute({
                sql: 'SELECT id, video_url, description, likes_count, comments_count, views_count, created_at FROM videos WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
                args: [user.id],
            });

            res.json({
                user: { ...user, verified: !!user.verified, isFollowing, isSelf, videoCount: vc.rows[0].count },
                videos: vids.rows.map(v => ({ ...v, uri: v.video_url })),
            });
        } catch (err) {
            console.error('Profile error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // POST /api/users/:userId/follow
    router.post('/:userId/follow', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const targetId = req.params.userId;
            if (req.userId === targetId) return res.status(400).json({ error: 'ما تقدر تتابع نفسك 😅' });

            const existing = await db.execute({ sql: 'SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?', args: [req.userId, targetId] });

            if (existing.rows.length > 0) {
                await db.execute({ sql: 'DELETE FROM follows WHERE follower_id = ? AND following_id = ?', args: [req.userId, targetId] });
                await db.execute({ sql: 'UPDATE users SET followers_count = MAX(0, followers_count - 1) WHERE id = ?', args: [targetId] });
                await db.execute({ sql: 'UPDATE users SET following_count = MAX(0, following_count - 1) WHERE id = ?', args: [req.userId] });
                res.json({ following: false });
            } else {
                await db.execute({ sql: 'INSERT INTO follows (follower_id, following_id) VALUES (?, ?)', args: [req.userId, targetId] });
                await db.execute({ sql: 'UPDATE users SET followers_count = followers_count + 1 WHERE id = ?', args: [targetId] });
                await db.execute({ sql: 'UPDATE users SET following_count = following_count + 1 WHERE id = ?', args: [req.userId] });
                res.json({ following: true });
            }
        } catch (err) {
            console.error('Follow error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    return router;
}

module.exports = createUserRoutes;
