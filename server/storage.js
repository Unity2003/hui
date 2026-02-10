const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Cloudflare R2 Configuration (S3-compatible)
// Get these from: Cloudflare Dashboard → R2 → API Tokens
const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT || 'https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com',
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
    },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'tiktok-videos';
// Public URL for your R2 bucket (set up a custom domain or use R2 public access)
const PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://your-r2-public-url.com';

/**
 * Upload a video file to Cloudflare R2
 * @param {string} filePath - Local file path
 * @param {string} originalName - Original filename
 * @returns {Promise<{key: string, url: string}>}
 */
async function uploadVideo(filePath, originalName) {
    const ext = path.extname(originalName) || '.mp4';
    const key = `videos/${uuidv4()}${ext}`;

    const fileBuffer = fs.readFileSync(filePath);

    await r2Client.send(new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: fileBuffer,
        ContentType: getContentType(ext),
    }));

    // Delete local temp file after upload
    try { fs.unlinkSync(filePath); } catch (e) { }

    return {
        key,
        url: `${PUBLIC_URL}/${key}`,
    };
}

/**
 * Delete a video from Cloudflare R2
 * @param {string} key - The R2 object key
 */
async function deleteVideo(key) {
    await r2Client.send(new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
    }));
}

function getContentType(ext) {
    const types = {
        '.mp4': 'video/mp4',
        '.mov': 'video/quicktime',
        '.avi': 'video/x-msvideo',
        '.webm': 'video/webm',
    };
    return types[ext.toLowerCase()] || 'video/mp4';
}

/**
 * Check if R2 is configured
 */
function isR2Configured() {
    return !!(process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_ENDPOINT);
}

module.exports = { uploadVideo, deleteVideo, isR2Configured, PUBLIC_URL };
