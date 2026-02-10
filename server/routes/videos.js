const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { authRequired, authOptional } = require('../auth');
const { getDb } = require('../database');
const { uploadVideo, isR2Configured } = require('../storage');

const TEMP_DIR = path.join(__dirname, '..', 'temp');
const LOCAL_DIR = path.join(__dirname, '..', 'uploads', 'videos');

// Ensure directories exist
[TEMP_DIR, LOCAL_DIR].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// Multer saves to temp first, then we upload to R2
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, isR2Configured() ? TEMP_DIR : LOCAL_DIR),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || '.mp4';
        cb(null, `${uuidv4()}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ok = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'].includes(file.mimetype);
        cb(ok ? null : new Error('نوع الملف غير مدعوم'), ok);
    },
});

function createVideoRoutes() {
    const router = express.Router();

    // GET /api/videos/feed
    router.get('/feed', authOptional, async (req, res) => {
        try {
            const db = getDb();
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            const result = await db.execute({
                sql: `SELECT v.id, v.video_url, v.description, v.music,
              v.likes_count, v.comments_count, v.shares_count, v.bookmarks_count, v.views_count, v.created_at,
              u.id as user_id, u.username, u.display_name, u.avatar, u.verified
              FROM videos v JOIN users u ON v.user_id = u.id
              ORDER BY v.created_at DESC LIMIT ? OFFSET ?`,
                args: [limit, offset],
            });

            const videos = [];
            for (const v of result.rows) {
                let isLiked = false, isBookmarked = false, isFollowing = false;
                if (req.userId) {
                    const l = await db.execute({ sql: 'SELECT 1 FROM likes WHERE user_id = ? AND video_id = ?', args: [req.userId, v.id] });
                    isLiked = l.rows.length > 0;
                    const b = await db.execute({ sql: 'SELECT 1 FROM bookmarks WHERE user_id = ? AND video_id = ?', args: [req.userId, v.id] });
                    isBookmarked = b.rows.length > 0;
                    const f = await db.execute({ sql: 'SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?', args: [req.userId, v.user_id] });
                    isFollowing = f.rows.length > 0;
                }
                videos.push({
                    id: v.id, uri: v.video_url, description: v.description, music: v.music,
                    likes: v.likes_count, comments: v.comments_count, shares: v.shares_count,
                    bookmarks: v.bookmarks_count, views: v.views_count, isLiked, isBookmarked,
                    createdAt: v.created_at,
                    user: { id: v.user_id, username: v.username, displayName: v.display_name, avatar: v.avatar, verified: !!v.verified, isFollowing },
                });
            }

            const total = (await db.execute('SELECT COUNT(*) as count FROM videos')).rows[0].count;
            res.json({ videos, page, totalPages: Math.ceil(total / limit), total });
        } catch (err) {
            console.error('Feed error:', err);
            res.status(500).json({ error: 'حدث خطأ في تحميل الفيديوهات' });
        }
    });

    // GET /api/videos/following
    router.get('/following', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            const result = await db.execute({
                sql: `SELECT v.id, v.video_url, v.description, v.music,
              v.likes_count, v.comments_count, v.shares_count, v.bookmarks_count, v.views_count, v.created_at,
              u.id as user_id, u.username, u.display_name, u.avatar, u.verified
              FROM videos v JOIN users u ON v.user_id = u.id
              JOIN follows f ON f.following_id = u.id AND f.follower_id = ?
              ORDER BY v.created_at DESC LIMIT ? OFFSET ?`,
                args: [req.userId, limit, offset],
            });

            const videos = [];
            for (const v of result.rows) {
                const l = await db.execute({ sql: 'SELECT 1 FROM likes WHERE user_id = ? AND video_id = ?', args: [req.userId, v.id] });
                const b = await db.execute({ sql: 'SELECT 1 FROM bookmarks WHERE user_id = ? AND video_id = ?', args: [req.userId, v.id] });
                videos.push({
                    id: v.id, uri: v.video_url, description: v.description, music: v.music,
                    likes: v.likes_count, comments: v.comments_count, shares: v.shares_count,
                    bookmarks: v.bookmarks_count, isLiked: l.rows.length > 0, isBookmarked: b.rows.length > 0,
                    createdAt: v.created_at,
                    user: { id: v.user_id, username: v.username, displayName: v.display_name, avatar: v.avatar, verified: !!v.verified, isFollowing: true },
                });
            }
            res.json({ videos, page });
        } catch (err) {
            console.error('Following error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // POST /api/videos/upload
    router.post('/upload', authRequired, upload.single('video'), async (req, res) => {
        try {
            if (!req.file) return res.status(400).json({ error: 'يرجى اختيار فيديو' });

            const db = getDb();
            const { description, music } = req.body;
            const id = uuidv4();
            let videoUrl;

            if (isR2Configured()) {
                // Upload to Cloudflare R2
                const result = await uploadVideo(req.file.path, req.file.originalname);
                videoUrl = result.url;
            } else {
                // Local storage fallback
                videoUrl = `/uploads/videos/${req.file.filename}`;
            }

            await db.execute({
                sql: 'INSERT INTO videos (id, user_id, video_url, description, music) VALUES (?, ?, ?, ?, ?)',
                args: [id, req.userId, videoUrl, description || '', music || '♫ Original Sound'],
            });

            const v = await db.execute({
                sql: 'SELECT v.*, u.username, u.display_name, u.avatar, u.verified FROM videos v JOIN users u ON v.user_id = u.id WHERE v.id = ?',
                args: [id],
            });
            const video = v.rows[0];

            res.status(201).json({
                id: video.id, uri: videoUrl, description: video.description, music: video.music,
                likes: 0, comments: 0, shares: 0, bookmarks: 0,
                user: { id: video.user_id, username: video.username, displayName: video.display_name, avatar: video.avatar, verified: !!video.verified },
            });
        } catch (err) {
            console.error('Upload error:', err);
            res.status(500).json({ error: 'حدث خطأ في رفع الفيديو' });
        }
    });

    // POST /api/videos/:id/like
    router.post('/:id/like', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const videoId = req.params.id;
            const existing = await db.execute({ sql: 'SELECT 1 FROM likes WHERE user_id = ? AND video_id = ?', args: [req.userId, videoId] });

            if (existing.rows.length > 0) {
                await db.execute({ sql: 'DELETE FROM likes WHERE user_id = ? AND video_id = ?', args: [req.userId, videoId] });
                await db.execute({ sql: 'UPDATE videos SET likes_count = MAX(0, likes_count - 1) WHERE id = ?', args: [videoId] });
                res.json({ liked: false });
            } else {
                await db.execute({ sql: 'INSERT INTO likes (user_id, video_id) VALUES (?, ?)', args: [req.userId, videoId] });
                await db.execute({ sql: 'UPDATE videos SET likes_count = likes_count + 1 WHERE id = ?', args: [videoId] });
                res.json({ liked: true });
            }
        } catch (err) {
            console.error('Like error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // POST /api/videos/:id/bookmark
    router.post('/:id/bookmark', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const videoId = req.params.id;
            const existing = await db.execute({ sql: 'SELECT 1 FROM bookmarks WHERE user_id = ? AND video_id = ?', args: [req.userId, videoId] });

            if (existing.rows.length > 0) {
                await db.execute({ sql: 'DELETE FROM bookmarks WHERE user_id = ? AND video_id = ?', args: [req.userId, videoId] });
                await db.execute({ sql: 'UPDATE videos SET bookmarks_count = MAX(0, bookmarks_count - 1) WHERE id = ?', args: [videoId] });
                res.json({ bookmarked: false });
            } else {
                await db.execute({ sql: 'INSERT INTO bookmarks (user_id, video_id) VALUES (?, ?)', args: [req.userId, videoId] });
                await db.execute({ sql: 'UPDATE videos SET bookmarks_count = bookmarks_count + 1 WHERE id = ?', args: [videoId] });
                res.json({ bookmarked: true });
            }
        } catch (err) {
            console.error('Bookmark error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // GET /api/videos/:id/comments
    router.get('/:id/comments', authOptional, async (req, res) => {
        try {
            const db = getDb();
            const videoId = req.params.id;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const offset = (page - 1) * limit;

            const result = await db.execute({
                sql: `SELECT c.id, c.text, c.likes_count, c.created_at,
              u.id as user_id, u.username, u.display_name, u.avatar
              FROM comments c JOIN users u ON c.user_id = u.id
              WHERE c.video_id = ? ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
                args: [videoId, limit, offset],
            });

            const comments = [];
            for (const c of result.rows) {
                let isLiked = false;
                if (req.userId) {
                    const cl = await db.execute({ sql: 'SELECT 1 FROM comment_likes WHERE user_id = ? AND comment_id = ?', args: [req.userId, c.id] });
                    isLiked = cl.rows.length > 0;
                }
                const diff = Date.now() - new Date(c.created_at).getTime();
                const mins = Math.floor(diff / 60000);
                let time = 'الآن';
                if (mins >= 1440) time = `${Math.floor(mins / 1440)}ي`;
                else if (mins >= 60) time = `${Math.floor(mins / 60)}س`;
                else if (mins >= 1) time = `${mins}د`;

                comments.push({ id: c.id, user: c.display_name, avatar: c.avatar, text: c.text, likes: c.likes_count, time, isLiked });
            }
            res.json({ comments, page });
        } catch (err) {
            console.error('Comments error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // POST /api/videos/:id/comments
    router.post('/:id/comments', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const videoId = req.params.id;
            const { text } = req.body;
            if (!text || !text.trim()) return res.status(400).json({ error: 'التعليق فارغ' });

            const id = uuidv4();
            await db.execute({ sql: 'INSERT INTO comments (id, user_id, video_id, text) VALUES (?, ?, ?, ?)', args: [id, req.userId, videoId, text.trim()] });
            await db.execute({ sql: 'UPDATE videos SET comments_count = comments_count + 1 WHERE id = ?', args: [videoId] });

            const u = await db.execute({ sql: 'SELECT display_name, avatar FROM users WHERE id = ?', args: [req.userId] });
            const user = u.rows[0];

            res.status(201).json({ id, user: user.display_name, avatar: user.avatar, text: text.trim(), likes: 0, time: 'الآن', isLiked: false });
        } catch (err) {
            console.error('Add comment error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    // POST /api/videos/comments/:commentId/like
    router.post('/comments/:commentId/like', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const { commentId } = req.params;
            const existing = await db.execute({ sql: 'SELECT 1 FROM comment_likes WHERE user_id = ? AND comment_id = ?', args: [req.userId, commentId] });

            if (existing.rows.length > 0) {
                await db.execute({ sql: 'DELETE FROM comment_likes WHERE user_id = ? AND comment_id = ?', args: [req.userId, commentId] });
                await db.execute({ sql: 'UPDATE comments SET likes_count = MAX(0, likes_count - 1) WHERE id = ?', args: [commentId] });
                res.json({ liked: false });
            } else {
                await db.execute({ sql: 'INSERT INTO comment_likes (user_id, comment_id) VALUES (?, ?)', args: [req.userId, commentId] });
                await db.execute({ sql: 'UPDATE comments SET likes_count = likes_count + 1 WHERE id = ?', args: [commentId] });
                res.json({ liked: true });
            }
        } catch (err) {
            console.error('Comment like error:', err);
            res.status(500).json({ error: 'حدث خطأ' });
        }
    });

    return router;
}

module.exports = createVideoRoutes;
