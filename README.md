# 🎵 TikTok Clone - تطبيق مثل تيك توك

تطبيق كامل مشابه لتيك توك مع فيديوهات، لايكات، تعليقات، ومتابعة.
**كل شي مجاني بالكامل!** ☁️

---

## 🆓 الخدمات المجانية المستخدمة

| الخدمة | الاستخدام | الحد المجاني |
|--------|-----------|-------------|
| **Render.com** | استضافة السيرفر | مجاني (750 ساعة/شهر) |
| **Turso** | قاعدة بيانات | مجاني (9GB / 500M قراءة/شهر) |
| **Cloudflare R2** | تخزين الفيديوهات | مجاني (10GB / 10M قراءة/شهر) |
| **Expo EAS** | بناء APK | مجاني (30 بناء/شهر) |

---

## 📁 هيكل المشروع

```
tiktok-clone/
├── App.js                      # نقطة الدخول
├── src/
│   ├── components/             # واجهات التطبيق
│   │   ├── VideoFeed.jsx       # فيد الفيديوهات
│   │   ├── VideoCard.jsx       # بطاقة فيديو + أنيميشن
│   │   ├── CommentsPanel.jsx   # التعليقات
│   │   ├── BottomNav.jsx       # شريط التنقل
│   │   └── TopHeader.jsx       # لك / المتابَعون
│   └── services/api.js         # اتصال بالسيرفر
├── server/
│   ├── server.js               # Express سيرفر
│   ├── database.js             # Turso / SQLite
│   ├── storage.js              # Cloudflare R2
│   ├── auth.js                 # JWT مصادقة
│   └── routes/                 # API endpoints
└── render.yaml                 # نشر تلقائي
```

---

## 🚀 التشغيل المحلي (للتجربة)

```powershell
# 1. ثبت مكتبات السيرفر
cd C:\Users\Administrator\.gemini\antigravity\scratch\tiktok-clone\server
npm install

# 2. شغل السيرفر (يشتغل بدون اعدادات سحابية - محلي)
node server.js

# 3. (نافذة ثانية) ثبت مكتبات التطبيق
cd C:\Users\Administrator\.gemini\antigravity\scratch\tiktok-clone
npm install

# 4. شغل التطبيق
npx expo start
```

> 💡 بدون إعدادات R2/Turso، السيرفر يشتغل محلياً بقاعدة بيانات محلية وتخزين محلي

---

## ☁️ إعداد الخدمات السحابية (مجاني)

### 1️⃣ Turso - قاعدة البيانات

```bash
# 1. سجل في turso.tech
# 2. ثبت turso CLI:
npm install -g @turso/cli
turso auth login

# 3. أنشئ قاعدة بيانات:
turso db create tiktok-clone

# 4. احصل على الرابط والمفتاح:
turso db show tiktok-clone --url
turso db tokens create tiktok-clone
```

### 2️⃣ Cloudflare R2 - تخزين الفيديوهات

1. ادخل [dash.cloudflare.com](https://dash.cloudflare.com)
2. من القائمة: **R2 Object Storage** → **Create bucket**
3. سمه: `tiktok-videos`
4. فعّل **Public Access** (عشان التطبيق يقدر يقرا الفيديوهات)
5. من **Manage R2 API Tokens** → أنشئ توكن وأنسخ المفاتيح

### 3️⃣ Render.com - استضافة السيرفر

1. ارفع المشروع على **GitHub**
2. ادخل [render.com](https://render.com) وسجل بـ GitHub
3. **New → Web Service** → اختر الريبو
4. أضف Environment Variables من ملف `.env.example`
5. اضغط **Deploy** — السيرفر يشتغل مجاناً!

---

## 📱 بناء APK

```powershell
cd C:\Users\Administrator\.gemini\antigravity\scratch\tiktok-clone
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

> سجل حساب مجاني في [expo.dev](https://expo.dev/signup)

---

## 🔌 API Reference

| Method | Endpoint | الوصف | Auth |
|--------|----------|-------|------|
| POST | `/api/auth/register` | إنشاء حساب | ❌ |
| POST | `/api/auth/login` | تسجيل دخول | ❌ |
| GET | `/api/videos/feed` | فيد "لك" | اختياري |
| GET | `/api/videos/following` | فيد المتابَعون | ✅ |
| POST | `/api/videos/upload` | رفع فيديو | ✅ |
| POST | `/api/videos/:id/like` | لايك | ✅ |
| POST | `/api/videos/:id/bookmark` | حفظ | ✅ |
| GET | `/api/videos/:id/comments` | التعليقات | اختياري |
| POST | `/api/videos/:id/comments` | تعليق جديد | ✅ |
| GET | `/api/users/:username` | ملف شخصي | اختياري |
| POST | `/api/users/:userId/follow` | متابعة | ✅ |
| GET | `/api/health` | حالة السيرفر | ❌ |

## 👥 حسابات تجريبية

كل الحسابات بكلمة مرور: `demo123`

`ahmed_gamer` · `sara_lifestyle` · `chef_khalid` · `travel_nora` · `funny_omar`
