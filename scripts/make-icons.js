// Minimal PNG encoder (no deps) to generate the Owed app icon at various sizes.
// Run from the repo root: `node scripts/make-icons.js icons`
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const OUT_DIR = process.argv[2] || 'icons';

// ---- CRC32 ----
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgbaPixels /* Uint8Array length w*h*4 */) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdr = chunk('IHDR', ihdrData);

  // raw scanlines with filter byte 0 per row
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgbaPixels.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idatData = zlib.deflateSync(raw, { level: 9 });
  const idat = chunk('IDAT', idatData);
  const iend = chunk('IEND', Buffer.alloc(0));
  return Buffer.concat([sig, ihdr, idat, iend]);
}

// ---- drawing helpers on an RGBA buffer ----
function makeCanvas(size) {
  const buf = Buffer.alloc(size * size * 4);
  return buf;
}
function setPx(buf, size, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const i = (y * size + x) * 4;
  // simple alpha-over blend against existing (assumes drawing order back-to-front)
  const srcA = a / 255;
  const dr = buf[i], dg = buf[i + 1], db = buf[i + 2], da = buf[i + 3] / 255;
  const outA = srcA + da * (1 - srcA);
  if (outA === 0) { buf[i] = buf[i+1] = buf[i+2] = buf[i+3] = 0; return; }
  buf[i]   = Math.round((r * srcA + dr * da * (1 - srcA)) / outA);
  buf[i+1] = Math.round((g * srcA + dg * da * (1 - srcA)) / outA);
  buf[i+2] = Math.round((b * srcA + db * da * (1 - srcA)) / outA);
  buf[i+3] = Math.round(outA * 255);
}
function fillRect(buf, size, x0, y0, x1, y1, color) {
  const [r, g, b, a] = color;
  for (let y = Math.max(0, Math.round(y0)); y < Math.min(size, Math.round(y1)); y++)
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(size, Math.round(x1)); x++)
      setPx(buf, size, x, y, r, g, b, a);
}
function fillRoundRect(buf, size, x0, y0, x1, y1, radius, color) {
  const [r, g, b, a] = color;
  for (let y = Math.max(0, Math.round(y0)); y < Math.min(size, Math.round(y1)); y++) {
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(size, Math.round(x1)); x++) {
      // distance from nearest corner center if within corner box
      let inside = true;
      const corners = [
        [x0 + radius, y0 + radius],
        [x1 - radius, y0 + radius],
        [x0 + radius, y1 - radius],
        [x1 - radius, y1 - radius],
      ];
      if (x < x0 + radius && y < y0 + radius) inside = dist(x, y, corners[0]) <= radius;
      else if (x > x1 - radius && y < y0 + radius) inside = dist(x, y, corners[1]) <= radius;
      else if (x < x0 + radius && y > y1 - radius) inside = dist(x, y, corners[2]) <= radius;
      else if (x > x1 - radius && y > y1 - radius) inside = dist(x, y, corners[3]) <= radius;
      if (inside) setPx(buf, size, x, y, r, g, b, a);
    }
  }
}
function dist(x, y, [cx, cy]) { return Math.hypot(x - cx, y - cy); }

function strokeRoundRectOutline(buf, size, x0, y0, x1, y1, radius, thickness, color) {
  // draw by filling outer round rect then "erasing" (overlay bg) inner - simpler: draw outer, then draw inner with bg color on top
  fillRoundRect(buf, size, x0, y0, x1, y1, radius, color);
}

// ---- icon design: yellow bg, white receipt card, black lines, red angled stamp bar ----
function drawIcon(size, { maskable = false } = {}) {
  const buf = makeCanvas(size);
  const YEL = [255, 212, 59, 255];
  const INK = [20, 20, 20, 255];
  const WHITE = [255, 255, 255, 255];
  const RED = [217, 45, 32, 255];

  // background
  fillRect(buf, size, 0, 0, size, size, YEL);

  // safe zone padding for maskable icons (iOS/Android may crop ~10%)
  const pad = maskable ? size * 0.14 : size * 0.09;

  // receipt card (slightly rotated look simulated by trapezoid skip -> keep simple upright rounded rect)
  const rx0 = pad, ry0 = pad * 1.1, rx1 = size - pad, ry1 = size - pad * 1.3;
  const r = size * 0.06;
  // black border card (slightly larger, offset) then white card on top for "stamp card" look
  fillRoundRect(buf, size, rx0 + size*0.02, ry0 + size*0.02, rx1 + size*0.02, ry1 + size*0.02, r, INK);
  fillRoundRect(buf, size, rx0, ry0, rx1, ry1, r, WHITE);
  // inner border stroke effect
  fillRoundRect(buf, size, rx0, ry0, rx1, ry1, r, WHITE);

  // ink lines (like receipt text)
  const lineH = size * 0.045;
  const lx0 = rx0 + size * 0.09, lx1 = rx1 - size * 0.09;
  const line1y = ry0 + size * 0.14;
  const line2y = line1y + size * 0.11;
  const line3y = line2y + size * 0.11;
  fillRect(buf, size, lx0, line1y, lx1, line1y + lineH, INK);
  fillRect(buf, size, lx0, line2y, lx1, line2y + lineH, INK);
  fillRect(buf, size, lx0, line3y, (lx0 + lx1) / 2, line3y + lineH, INK);

  // red "OWED" stamp bar near bottom of card, slightly rotated feel via trapezoid shift
  const stampY0 = ry1 - size * 0.22;
  const stampY1 = ry1 - size * 0.08;
  const stampX0 = rx0 + size * 0.14;
  const stampX1 = rx1 - size * 0.14;
  const stampR = size * 0.03;
  fillRoundRect(buf, size, stampX0, stampY0, stampX1, stampY1, stampR, [0,0,0,0]); // no-op placeholder
  // stamp outline (double rect to fake a border)
  fillRoundRect(buf, size, stampX0, stampY0, stampX1, stampY1, stampR, RED);
  fillRoundRect(buf, size, stampX0 + size*0.012, stampY0 + size*0.012, stampX1 - size*0.012, stampY1 - size*0.012, stampR*0.7, WHITE);
  fillRoundRect(buf, size, stampX0 + size*0.03, stampY0 + size*0.03, stampX1 - size*0.03, stampY1 - size*0.03, stampR*0.5, RED);

  return buf;
}

const targets = [
  { name: 'apple-touch-icon.png', size: 180, maskable: false },
  { name: 'icon-192.png', size: 192, maskable: false },
  { name: 'icon-512.png', size: 512, maskable: false },
  { name: 'icon-512-maskable.png', size: 512, maskable: true },
];

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
for (const t of targets) {
  const buf = drawIcon(t.size, { maskable: t.maskable });
  const png = encodePNG(t.size, t.size, buf);
  fs.writeFileSync(path.join(OUT_DIR, t.name), png);
  console.log('wrote', t.name, png.length, 'bytes');
}
