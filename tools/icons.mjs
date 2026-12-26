// Custom minimalist 70%/60% stepped-bar icon for es-paro-check (#f5f3ec & #d9a441 on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundRect(px, py, x, y, w, h, r) {
  const cx = Math.max(x + r, Math.min(x + w - r, px));
  const cy = Math.max(y + r, Math.min(y + h - r, py));
  if (px >= x && px <= x + w && py >= y && py <= y + h) {
    if ((px < x + r || px > x + w - r) && (py < y + r || py > y + h - r)) {
      return Math.hypot(px - cx, py - cy) <= r;
    }
    return true;
  }
  return false;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const rad = n * 0.03;
  const baseY = n * 0.78;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Phase 1 bar (70% height) + Phase 2 stepped bars (60% height) + IPREM cap bar
      const bar1 = inRoundRect(u, v, n * 0.18, n * 0.30, n * 0.16, baseY - n * 0.30, rad);
      const bar2 = inRoundRect(u, v, n * 0.39, n * 0.40, n * 0.16, baseY - n * 0.40, rad);
      const bar3 = inRoundRect(u, v, n * 0.60, n * 0.40, n * 0.16, baseY - n * 0.40, rad);
      const capLine = v >= n * 0.22 && v <= n * 0.255 && u >= n * 0.16 && u <= n * 0.84;
      const baseLine = v >= baseY && v <= baseY + n * 0.035 && u >= n * 0.16 && u <= n * 0.84;
      let color = 0x2f5746;
      if (capLine) color = 0xd9a441;
      else if (bar1 || bar2 || bar3 || baseLine) color = 0xf5f3ec;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
