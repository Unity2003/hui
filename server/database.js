const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');

let db = null;

async function initDatabase() {
  // Turso cloud database (free tier: 9GB, 500M reads/month)
  // Get your URL & token from: https://turso.tech
  db = createClient({
    url: process.env.TURSO_DATABASE_URL || 'file:tiktok.db',  // Falls back to local file
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  });

  // Create tables
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      verified INTEGER DEFAULT 0,
      followers_count INTEGER DEFAULT 0,
      following_count INTEGER DEFAULT 0,
      likes_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      video_url TEXT NOT NULL,
      thumbnail_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      music TEXT DEFAULT '♫ Original Sound',
      likes_count INTEGER DEFAULT 0,
      comments_count INTEGER DEFAULT 0,
      shares_count INTEGER DEFAULT 0,
      bookmarks_count INTEGER DEFAULT 0,
      views_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      video_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, video_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      video_id TEXT NOT NULL,
      text TEXT NOT NULL,
      likes_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS comment_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      comment_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, comment_id)
    );

    CREATE TABLE IF NOT EXISTS follows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id TEXT NOT NULL,
      following_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(follower_id, following_id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      video_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, video_id)
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user1_id TEXT NOT NULL,
      user2_id TEXT NOT NULL,
      last_message TEXT DEFAULT '',
      last_message_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user1_id, user2_id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      text TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );
  `);

  // Create indexes
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_videos_user ON videos(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_videos_date ON videos(created_at DESC)',
    'CREATE INDEX IF NOT EXISTS idx_likes_video ON likes(video_id)',
    'CREATE INDEX IF NOT EXISTS idx_likes_user ON likes(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_comments_video ON comments(video_id)',
    'CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id)',
    'CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id)',
    'CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id)',
    'CREATE INDEX IF NOT EXISTS idx_messages_date ON messages(created_at DESC)',
    'CREATE INDEX IF NOT EXISTS idx_conv_user1 ON conversations(user1_id)',
    'CREATE INDEX IF NOT EXISTS idx_conv_user2 ON conversations(user2_id)',
  ];
  for (const idx of indexes) {
    await db.execute(idx);
  }

  // Seed demo data
  await seedDemoData();

  console.log('✅ Database initialized!');
  return db;
}

async function seedDemoData() {
  const result = await db.execute('SELECT COUNT(*) as count FROM users');
  if (result.rows[0].count > 0) return;

  console.log('🌱 Seeding demo data...');

  const defaultPassword = bcrypt.hashSync('demo123', 10);

  const demoUsers = [
    ['u1', 'ahmed_gamer', 'أحمد', 'ahmed@demo.com', defaultPassword, 'https://i.pravatar.cc/150?u=ahmed_gamer', '🎮 قيمر محترف | بث مباشر كل يوم', 1, 245000, 120],
    ['u2', 'sara_lifestyle', 'سارة', 'sara@demo.com', defaultPassword, 'https://i.pravatar.cc/150?u=sara_lifestyle', '✨ لايف ستايل | موضة | جمال', 1, 512000, 340],
    ['u3', 'chef_khalid', 'خالد الطباخ', 'khalid@demo.com', defaultPassword, 'https://i.pravatar.cc/150?u=chef_khalid', '🍕 أحب الطبخ وأشارك وصفاتي', 0, 89000, 210],
    ['u4', 'travel_nora', 'نورة المسافرة', 'nora@demo.com', defaultPassword, 'https://i.pravatar.cc/150?u=travel_nora', '🌍 أسافر حول العالم | 30 دولة', 1, 378000, 156],
    ['u5', 'funny_omar', 'عمر الكوميدي', 'omar@demo.com', defaultPassword, 'https://i.pravatar.cc/150?u=funny_omar', '😂 كوميدي | محتوى مضحك كل يوم', 0, 891000, 89],
  ];

  for (const u of demoUsers) {
    await db.execute({
      sql: 'INSERT INTO users (id, username, display_name, email, password_hash, avatar, bio, verified, followers_count, following_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      args: u,
    });
  }

  const demoVideos = [
    ['v1', 'u1', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', '', '🔥 أفضل لحظات اللعب هذا الأسبوع! شاركوني رأيكم 🎮', '♫ Original Sound - ahmed_gamer', 45200, 1832, 892, 3401, 320000],
    ['v2', 'u2', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', '', 'يوم كامل معي ✨ روتيني الصباحي #lifestyle #morning', '♫ Aesthetic Vibes - Trending', 128000, 5621, 2341, 8920, 890000],
    ['v3', 'u3', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', '', '🍕 وصفة بيتزا سهلة وسريعة! جربوها وقولولي شو صار 😂', '♫ Cooking Time - chef_khalid', 67800, 3210, 1567, 12300, 456000],
    ['v4', 'u4', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', '', '🌍 أجمل مكان زرته في حياتي! لازم تروحون 😍 #travel', '♫ Adventure Awaits - Trending', 234000, 8923, 5672, 19200, 1200000],
    ['v5', 'u5', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', '', '😂😂 لما أمك تقولك قوم صلي وانت نايم #comedy #funny', '♫ Funny Moments - funny_omar', 891000, 23400, 15600, 45000, 3400000],
  ];

  for (const v of demoVideos) {
    await db.execute({
      sql: 'INSERT INTO videos (id, user_id, video_url, thumbnail_url, description, music, likes_count, comments_count, shares_count, bookmarks_count, views_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      args: v,
    });
  }

  const demoComments = [
    ['c1', 'u2', 'v1', 'ياخي عجبتني كثير 🔥🔥', 234],
    ['c2', 'u3', 'v1', 'أنا بعد ألعب هالقيم 😍', 89],
    ['c3', 'u4', 'v1', 'وش اسم اللعبة؟', 45],
    ['c4', 'u5', 'v1', 'مستواك تطور كثير ماشاء الله', 567],
    ['c5', 'u1', 'v2', 'روتينك يحمس! ❤️', 890],
    ['c6', 'u3', 'v2', 'من وين الفستان؟ 👗', 234],
    ['c7', 'u1', 'v3', 'جربتها طلعت لذيذة! 🍕', 1200],
    ['c8', 'u2', 'v3', 'أبي الوصفة كاملة بليز 🙏', 345],
    ['c9', 'u1', 'v4', 'وين هالمكان؟! 😍', 2300],
    ['c10', 'u5', 'v5', '😂😂😂 متت من الضحك', 5600],
    ['c11', 'u2', 'v5', 'هذا أنا كل يوم 💀', 3400],
    ['c12', 'u3', 'v5', 'سوي بارت 2 بليييز', 890],
  ];

  for (const c of demoComments) {
    await db.execute({
      sql: 'INSERT INTO comments (id, user_id, video_id, text, likes_count) VALUES (?, ?, ?, ?, ?)',
      args: c,
    });
  }

  console.log('✅ Demo data seeded!');
}

function getDb() {
  return db;
}

module.exports = { initDatabase, getDb };
