// Script to generate placeholder asset PNGs for Expo
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
        c ^= buf[i];
        for (let j = 0; j < 8; j++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
    }
    return (c ^ 0xffffffff);
}

function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const t = Buffer.from(type);
    const crc = Buffer.alloc(4);
    crc.writeInt32BE(crc32(Buffer.concat([t, data])));
    return Buffer.concat([len, t, data, crc]);
}

function createPNG(w, h, r, g, b) {
    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    let raw = Buffer.alloc(0);
    for (let y = 0; y < h; y++) {
        const row = Buffer.alloc(1 + w * 3);
        row[0] = 0;
        for (let x = 0; x < w; x++) {
            row[1 + x * 3] = r;
            row[2 + x * 3] = g;
            row[3 + x * 3] = b;
        }
        raw = Buffer.concat([raw, row]);
    }
    const deflated = zlib.deflateSync(raw);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(w, 0);
    ihdr.writeUInt32BE(h, 4);
    ihdr[8] = 8; ihdr[9] = 2;
    return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflated), chunk('IEND', Buffer.alloc(0))]);
}

const dir = path.join(__dirname, 'assets');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

// Black icons with TikTok-like feel
fs.writeFileSync(path.join(dir, 'icon.png'), createPNG(1024, 1024, 0, 0, 0));
fs.writeFileSync(path.join(dir, 'adaptive-icon.png'), createPNG(1024, 1024, 0, 0, 0));
fs.writeFileSync(path.join(dir, 'splash.png'), createPNG(1284, 2778, 0, 0, 0));
fs.writeFileSync(path.join(dir, 'favicon.png'), createPNG(48, 48, 0, 0, 0));

console.log('✅ Asset placeholders created in ./assets/');
