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
// o que não é um desenho não rebenta
for (const [w, h, f] of [[1, 1, () => 0], [40, 40, () => 255], [300, 200, () => Math.random() * 255], [500, 2, i => i % 7 * 30]]) { const data = Uint8ClampedArray.from({ length: w * h * 4 }, (_, i) => i % 4 === 3 ? 255 : f(i)); const r = Reader.read({ width: w, height: h, data }, { words: Words.all }); Reader.map(r, {}, { cols: 20 }); Reader.brief(r); }
console.log("OK imagens sem nada");
// o comando
const home = mkdtempSync(path.join(tmpdir(), "leveldesign-")), run = (...a) => { const r = spawnSync("node", [path.join(HERE, "..", "leveldesign.mjs"), ...a], { encoding: "utf8", env: { ...process.env, LANG: "pt_PT.UTF-8" }, cwd: home }); return { code: r.status, text: r.stdout + r.stderr }; };
let r = run("map", at("legenda.png"), "--cols", "40"); assert.equal(r.code, 0, r.text); assert.match(r.text, /^#{40}$/m); assert.match(r.text, /o\.o/); assert.match(r.text, /P {2}herói/);
r = run("read", at("paint.png"), "--names", "moeda=joia"); assert.match(r.text, /"joia": \{ "is": "yellow circle"/); JSON.parse(r.text.replace(/^(aviso|warning).*$/gm, ""));
r = run("new", at("papel.jpg")); assert.equal(r.code, 0, r.text); for (const f of ["drawing.json", "map.txt", "README.md"]) assert.ok(existsSync(path.join(home, "papel", f)), f);
assert.equal(run("read", "nada.png").code, 1); assert.match(run("help").text, /leveldesign\.mjs map/); console.log("OK comando");
if (wrong.length) { console.log(wrong.join("\n")); process.exit(1); }
