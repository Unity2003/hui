require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./database');
const createAuthRoutes = require('./routes/auth');
const createVideoRoutes = require('./routes/videos');
const createUserRoutes = require('./routes/users');
const createMessageRoutes = require('./routes/messages');
const { isR2Configured } = require('./storage');

// ═══════════════════════════════════════════
//  🎵 TikTok Clone - Backend Server
// ═══════════════════════════════════════════

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Static files (local uploads fallback) ───
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── API Routes ──────────────────────────
app.use('/api/auth', createAuthRoutes());
app.use('/api/videos', createVideoRoutes());
app.use('/api/users', createUserRoutes());
app.use('/api/messages', createMessageRoutes());

// ─── Health check ────────────────────────
app.get('/api/health', async (req, res) => {
    const { getDb } = require('./database');
    const db = getDb();
    const videos = (await db.execute('SELECT COUNT(*) as count FROM videos')).rows[0].count;
    const users = (await db.execute('SELECT COUNT(*) as count FROM users')).rows[0].count;
    const comments = (await db.execute('SELECT COUNT(*) as count FROM comments')).rows[0].count;

    res.json({
        status: '✅ السيرفر شغال!',
        storage: isR2Configured() ? '☁️ Cloudflare R2' : '📁 Local',
        database: process.env.TURSO_DATABASE_URL ? '☁️ Turso Cloud' : '📁 Local SQLite',
        stats: { videos, users, comments },
        timestamp: new Date().toISOString(),
    });
});

// ─── Error handling ──────────────────────
app.use((err, req, res, next) => {
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'حجم الفيديو كبير جداً (الحد الأقصى 100MB)' });
    }
    console.error('Server error:', err);
    res.status(500).json({ error: 'حدث خطأ في السيرفر' });
});

// ─── Start ───────────────────────────────
async function start() {
    await initDatabase();

    app.listen(PORT, '0.0.0.0', () => {
        console.log('');
        console.log('╔══════════════════════════════════════════════╗');
        console.log('║     🎵  TikTok Clone Server Running!  🎵     ║');
        console.log('╠══════════════════════════════════════════════╣');
        console.log(`║  🌐  http://localhost:${PORT}                    ║`);
        console.log(`║  📡  API: http://localhost:${PORT}/api            ║`);
        console.log(`║  💾  DB: ${process.env.TURSO_DATABASE_URL ? 'Turso Cloud ☁️' : 'Local SQLite 📁'}              ║`);
        console.log(`║  📦  Storage: ${isR2Configured() ? 'Cloudflare R2 ☁️' : 'Local Files 📁'}          ║`);
        console.log('╚══════════════════════════════════════════════╝');
        console.log('');
    });
}

start().catch(err => {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
});

module.exports = app;
