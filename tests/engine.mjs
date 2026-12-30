// Lê os desenhos de exemplo e confirma que cada coisa sai com o nome certo. Uso: node tests/engine.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { picture } from "../cli/image.mjs";
import "../ui/weights-1.js"; import "../ui/weights-2.js"; import "../ui/letters.js"; import "../ui/words.js"; import "../ui/reader.js"; import "../ui/export.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), at = f => path.join(HERE, "samples", f), want = JSON.parse(readFileSync(at("want.json"), "utf8")), wrong = [];
const count = r => { const out = {}; for (const e of r.elements) if (e.name) out[e.name] = (out[e.name] ?? 0) + 1; return out; };
for (const [file, names] of Object.entries(want)) {
  const image = picture(readFileSync(at(file))), t = performance.now(), got = count(Reader.read(image, { words: Words.all })), ms = Math.round(performance.now() - t), off = Object.entries(names).filter(([n, c]) => got[n] !== c).map(([n, c]) => `${n}: ${got[n] ?? 0} em vez de ${c}`), more = Object.keys(got).filter(n => !(n in names));
  if (off.length || more.length) wrong.push(`${file}: ${[...off, ...more.map(n => `a mais: ${n}`)].join(", ")}`); else console.log(`OK ${file} (${ms} ms)`);
}
// o mesmo desenho mais pequeno e virado para outra luz continua a ser o mesmo
const paper = picture(readFileSync(at("papel.jpg"))), dim = { ...paper, data: paper.data.map((v, i) => i % 4 === 3 ? v : v * .7) }, half = { width: paper.width >> 1, height: paper.height >> 1, data: new Uint8ClampedArray((paper.width >> 1) * (paper.height >> 1) * 4) };
for (let y = 0; y < half.height; y++) for (let x = 0; x < half.width; x++) for (let c = 0; c < 4; c++) { let v = 0; for (const [u, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) v += paper.data[((y * 2 + w) * paper.width + x * 2 + u) * 4 + c]; half.data[(y * half.width + x) * 4 + c] = v / 4; }
for (const [name, image] of [["mais escuro", dim], ["metade do tamanho", half]]) { const got = count(Reader.read(image, { words: Words.all })), good = Object.entries(want["papel.jpg"]).filter(([n, c]) => got[n] === c).length; if (good < 6) wrong.push(`papel ${name}: só ${good} de 7 (${JSON.stringify(got)})`); else console.log(`OK papel ${name}: ${good} de 7`); }
// como as pessoas fotografam: em cima de uma mesa, torto e de lado; ou um quadro de giz
function onTable(quad, table) {
  const w = 1800, h = 1300, data = new Uint8ClampedArray(w * h * 4), cross = ([ax, ay], [bx, by], x, y) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, wave = 14 * Math.sin(y / 9 + 3 * Math.sin(x / 180)), d = quad.map((q, i) => { const n = quad[(i + 1) % 4]; return cross(q, n, x, y) / Math.hypot(n[0] - q[0], n[1] - q[1]); });
    if (d.some(v => v < 0)) { for (let c = 0; c < 3; c++) data[o + c] = table[c] + wave; data[o + 3] = 255; continue; }
    const u = Math.min(paper.width - 1, d[3] / (d[3] + d[1]) * paper.width | 0), v = Math.min(paper.height - 1, d[0] / (d[0] + d[2]) * paper.height | 0); for (let c = 0; c < 4; c++) data[o + c] = paper.data[(v * paper.width + u) * 4 + c];
  }
  return { width: w, height: h, data };
}
const chalk = { ...paper, data: paper.data.map((v, i, all) => { if (i % 4 === 3) return v; const o = i - i % 4; return v + 255 - Math.max(all[o], all[o + 1], all[o + 2]) - Math.min(all[o], all[o + 1], all[o + 2]); }) };
for (const [name, image] of [["mesa de madeira", onTable([[250, 180], [1560, 240], [1660, 1140], [150, 1080]], [120, 85, 55])], ["mesa clara", onTable([[260, 250], [1500, 180], [1560, 1100], [290, 1150]], [176, 160, 140])], ["folha virada", onTable([[380, 130], [1640, 330], [1480, 1230], [200, 990]], [45, 42, 40])], ["quadro de giz", chalk]]) {
  const got = count(Reader.read(Reader.straighten(image), { words: Words.all })), off = Object.entries(want["papel.jpg"]).filter(([n, c]) => got[n] !== c).map(([n, c]) => `${n}: ${got[n] ?? 0} em vez de ${c}`); if (off.length) wrong.push(`${name}: ${off.join(", ")}`); else console.log(`OK ${name}`);
}
for (const file of Object.keys(want)) { const image = picture(readFileSync(at(file))); if (!/legenda/.test(file)) assert.equal(Reader.straighten(image), image, `${file} já está direito`); }
// um telemóvel ao alto guarda a fotografia deitada, com uma nota a dizer para que lado se vira
const jpg = readFileSync(at("papel.jpg")), note = Buffer.from("ffe1002245786966000049492a00080000000100120103000100000006000000000000000000".slice(0, 72), "hex"), side = picture(Buffer.concat([jpg.subarray(0, 2), note, jpg.subarray(2)])); assert.deepEqual([side.width, side.height], [paper.height, paper.width]); assert.equal(side.data[0], paper.data[(paper.height - 1) * paper.width * 4]); console.log("OK fotografia ao alto");
// a mesma cor em formas diferentes, cheias e vazias
const shapes = { width: 900, height: 300, data: new Uint8ClampedArray(900 * 300 * 4).fill(255) }, put = (x, y) => shapes.data.set([214, 45, 45], (y * 900 + x) * 4);
for (let y = 0; y < 300; y++) for (let x = 0; x < 900; x++) { const r = Math.hypot(x - 100, y - 150), q = Math.hypot(x - 700, y - 150); if (r < 60 || q < 60 && q > 52 || x > 240 && x < 360 && y > 90 && y < 210 || y > 90 && y < 210 && Math.abs(x - 500) < (y - 90) / 2) put(x, y); }
assert.deepEqual(Reader.read(shapes).elements.map(e => Reader.nameOf(e, pt => pt)).sort(), ["círculo vermelho", "círculo vermelho vazio", "retângulo vermelho", "triângulo vermelho"]); console.log("OK formas");
// o que não é um desenho não rebenta
for (const [w, h, f] of [[1, 1, () => 0], [40, 40, () => 255], [300, 200, () => Math.random() * 255], [500, 2, i => i % 7 * 30]]) { const data = Uint8ClampedArray.from({ length: w * h * 4 }, (_, i) => i % 4 === 3 ? 255 : f(i)); const r = Reader.read({ width: w, height: h, data }, { words: Words.all }); Reader.map(r, {}, { cols: 20 }); Reader.brief(r); }
console.log("OK imagens sem nada");
// o comando
const home = mkdtempSync(path.join(tmpdir(), "scribble-")), run = (...a) => { const r = spawnSync("node", [path.join(HERE, "..", "scribble.mjs"), ...a], { encoding: "utf8", env: { ...process.env, LANG: "pt_PT.UTF-8" }, cwd: home }); return { code: r.status, text: r.stdout + r.stderr }; };
let r = run("map", at("legenda.png"), "--cols", "40"); assert.equal(r.code, 0, r.text); assert.match(r.text, /^#{40}$/m); assert.match(r.text, /o\.o/); assert.match(r.text, /P {2}herói/);
r = run("read", at("paint.png"), "--names", "moeda=joia"); assert.match(r.text, /"joia": \{ "is": "yellow circle"/); JSON.parse(r.text.replace(/^(aviso|warning).*$/gm, ""));
r = run("new", at("papel.jpg")); assert.equal(r.code, 0, r.text); for (const f of ["drawing.json", "map.txt", "README.md"]) assert.ok(existsSync(path.join(home, "papel", f)), f);
assert.equal(run("read", "nada.png").code, 1); assert.match(run("help", "guide").text, /scribble\.mjs map/); console.log("OK comando");
if (wrong.length) { console.log(wrong.join("\n")); process.exit(1); }
