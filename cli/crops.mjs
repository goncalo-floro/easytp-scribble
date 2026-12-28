// Um PNG pequeno só com os textos pedidos, uns por baixo dos outros. Em tons de cinzento, para pesar pouco.
import { deflateSync } from "node:zlib";
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
const chunk = (kind, body) => { const b = Buffer.alloc(12 + body.length); b.writeUInt32BE(body.length, 0); b.write(kind, 4, "latin1"); body.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + body.length)), 8 + body.length); return b; };
export function crops({ width, height, data }, texts) {
  const HIGH = 32, GAP = 10, rows = texts.map(t => ({ ...t, z: t.h / HIGH, wide: Math.min(400, Math.ceil(t.w * HIGH / t.h)) })), W = Math.max(...rows.map(r => r.wide)) + 12, H = rows.length * (HIGH + GAP) + GAP, raw = Buffer.alloc(H * (W + 1), 255); for (let y = 0; y < H; y++) raw[y * (W + 1)] = 0;
  rows.forEach((r, i) => { for (let y = -4; y < HIGH + 4; y++) for (let x = -4; x < r.wide + 4; x++) { const u = Math.round(r.x + (x + .5) * r.z), v = Math.round(r.y + (y + .5) * r.z); if (u < 0 || v < 0 || u >= width || v >= height) continue; const k = (v * width + u) * 4; raw[(GAP + i * (HIGH + GAP) + y) * (W + 1) + 1 + x + 6] = .3 * data[k] + .59 * data[k + 1] + .11 * data[k + 2]; } });
  const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
