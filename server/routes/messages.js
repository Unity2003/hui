const express = require('express');
const crypto = require('crypto');
const { getDb } = require('../database');
const { authRequired } = require('../auth');

module.exports = function createMessageRoutes() {
    const router = express.Router();

    // GET /api/messages/conversations - Get all conversations for current user
    router.get('/conversations', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const userId = req.userId;

            const result = await db.execute({
                sql: `SELECT c.*,
                    CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END as other_user_id,
                    u.username, u.display_name, u.avatar, u.verified,
                    (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_id != ? AND m.read = 0) as unread_count
                FROM conversations c
                JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
                WHERE c.user1_id = ? OR c.user2_id = ?
                ORDER BY c.last_message_at DESC`,
                args: [userId, userId, userId, userId, userId],
            });

            const conversations = result.rows.map(row => ({
                id: row.id,
                user: {
                    id: row.other_user_id,
                    name: row.display_name,
                    username: row.username,
                    avatar: row.avatar || 'https://i.pravatar.cc/150?img=1',
                    verified: !!row.verified,
                    online: false, // placeholder - would need WebSocket for real online status
                },
                lastMessage: row.last_message || '',
                time: formatTimeAgo(row.last_message_at),
                unread: row.unread_count || 0,
            }));

            res.json({ conversations });
        } catch (err) {
            console.error('Get conversations error:', err);
            res.status(500).json({ error: 'حدث خطأ في جلب المحادثات' });
        }
    });

    // POST /api/messages/conversations - Start a new conversation (or get existing)
    router.post('/conversations', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const userId = req.userId;
            const { targetUserId } = req.body;

            if (!targetUserId) return res.status(400).json({ error: 'حدد المستخدم' });
            if (targetUserId === userId) return res.status(400).json({ error: 'لا يمكنك مراسلة نفسك' });

            // Check if conversation already exists (in either direction)
            const existing = await db.execute({
                sql: `SELECT id FROM conversations 
                      WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)`,
                args: [userId, targetUserId, targetUserId, userId],
            });

            if (existing.rows.length > 0) {
                return res.json({ conversationId: existing.rows[0].id });
            }

            // Create new conversation
            const convId = 'conv_' + crypto.randomUUID();
            await db.execute({
                sql: 'INSERT INTO conversations (id, user1_id, user2_id) VALUES (?, ?, ?)',
                args: [convId, userId, targetUserId],
            });

            res.json({ conversationId: convId });
        } catch (err) {
            console.error('Create conversation error:', err);
            res.status(500).json({ error: 'حدث خطأ في إنشاء المحادثة' });
        }
    });

    // GET /api/messages/:conversationId - Get messages for a conversation
    router.get('/:conversationId', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const userId = req.userId;
            const { conversationId } = req.params;
            const page = parseInt(req.query.page) || 1;
            const limit = 50;
            const offset = (page - 1) * limit;

            // Verify user is part of this conversation
            const conv = await db.execute({
                sql: 'SELECT * FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)',
                args: [conversationId, userId, userId],
            });
            if (conv.rows.length === 0) {
                return res.status(403).json({ error: 'ليس لديك صلاحية لهذه المحادثة' });
            }

            // Get messages
            const result = await db.execute({
                sql: `SELECT m.*, u.username, u.display_name, u.avatar
                      FROM messages m
                      JOIN users u ON u.id = m.sender_id
                      WHERE m.conversation_id = ?
                      ORDER BY m.created_at ASC
                      LIMIT ? OFFSET ?`,
                args: [conversationId, limit, offset],
            });

            // Mark messages as read
            await db.execute({
                sql: `UPDATE messages SET read = 1 
                      WHERE conversation_id = ? AND sender_id != ? AND read = 0`,
                args: [conversationId, userId],
            });

            const messages = result.rows.map(msg => ({
                id: msg.id,
                text: msg.text,
                sender: msg.sender_id === userId ? 'me' : 'other',
                senderId: msg.sender_id,
                username: msg.username,
                avatar: msg.avatar || 'https://i.pravatar.cc/150?img=1',
                time: formatTime(msg.created_at),
                read: !!msg.read,
            }));

            res.json({ messages });
        } catch (err) {
            console.error('Get messages error:', err);
            res.status(500).json({ error: 'حدث خطأ في جلب الرسائل' });
        }
    });

    // POST /api/messages/:conversationId - Send a message
    router.post('/:conversationId', authRequired, async (req, res) => {
        try {
            const db = getDb();
            const userId = req.userId;
            const { conversationId } = req.params;
            const { text } = req.body;

            if (!text || !text.trim()) return res.status(400).json({ error: 'الرسالة فارغة' });

            // Verify user is part of this conversation
            const conv = await db.execute({
                sql: 'SELECT * FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)',
                args: [conversationId, userId, userId],
            });
            if (conv.rows.length === 0) {
                return res.status(403).json({ error: 'ليس لديك صلاحية لهذه المحادثة' });
            }

            const msgId = 'msg_' + crypto.randomUUID();
            await db.execute({
                sql: 'INSERT INTO messages (id, conversation_id, sender_id, text) VALUES (?, ?, ?, ?)',
                args: [msgId, conversationId, userId, text.trim()],
            });

            // Update conversation last message
            await db.execute({
                sql: 'UPDATE conversations SET last_message = ?, last_message_at = CURRENT_TIMESTAMP WHERE id = ?',
                args: [text.trim().substring(0, 100), conversationId],
            });

            res.json({
                message: {
                    id: msgId,
                    text: text.trim(),
                    sender: 'me',
                    senderId: userId,
                    time: formatTime(new Date().toISOString()),
                    read: false,
                },
            });
        } catch (err) {
            console.error('Send message error:', err);
            res.status(500).json({ error: 'حدث خطأ في إرسال الرسالة' });
        }
    });

    return router;
};

// ─── Helpers ─────────────────────────────
function formatTimeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'الآن';
    if (mins < 60) return mins + 'د';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + 'س';
    const days = Math.floor(hrs / 24);
    if (days < 7) return days + 'ي';
    return Math.floor(days / 7) + 'أ';
}

function formatTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
}
