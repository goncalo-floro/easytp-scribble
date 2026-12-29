#!/usr/bin/env node
// Lê um desenho sem abrir a interface. Uso: node scribble.mjs help
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { picture } from "./cli/image.mjs";
import { crops } from "./cli/crops.mjs";
import "./ui/weights-1.js";
import "./ui/weights-2.js";
import "./ui/letters.js";
import "./ui/words.js";
import "./ui/reader.js";
import "./ui/export.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url)), TOOL = JSON.parse(readFileSync(path.join(ROOT, "tool.json"), "utf8"));
const portuguese = /^pt/i.test(process.env.LC_ALL || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale), say = (pt, en) => portuguese ? pt : en, stop = text => { console.error(text); process.exit(1); };
const { values, positionals: [command = "help", file, where] } = parseArgs({ allowPositionals: true, options: { help: { type: "boolean", short: "h" }, cols: { type: "string" }, names: { type: "string", multiple: true }, words: { type: "string" }, legend: { type: "string", multiple: true }, name: { type: "string" }, base: { type: "string" } } });
const pairs = list => Object.fromEntries((list ?? []).flatMap(t => t.split(",")).map(t => t.split("=").map(x => x.trim())).filter(p => p.length === 2 && p[0]));

function look() {
  if (!file || !existsSync(file)) stop(say(`Não encontro ${file ?? "a imagem"}`, `Can't find ${file ?? "the picture"}`));
  let image; try { image = Reader.straighten(picture(readFileSync(file))); } catch { stop(say(`Não consigo abrir ${file}. Dá um PNG ou um JPG`, `Can't open ${file}. Give a PNG or a JPG`)); }
  const names = pairs(values.names), byText = Object.fromEntries(Object.entries(names).filter(([k]) => /^\d+$/.test(k))), result = Reader.read(image, { words: [...Words.all, ...(values.words ?? "").split(",").map(w => w.trim()).filter(Boolean)], names: byText });
  for (const e of result.elements) { const n = Reader.nameOf(e, say); if (names[n]) e.name = names[n]; } // também se pode dar nome ao que não tinha: --names "red circle=enemy"
  if (!result.elements.length) console.error(say("aviso  não encontrei nada neste desenho. Experimenta uma imagem com mais luz, ou com traços mais fortes", "warning  I found nothing in this drawing. Try a picture with more light, or stronger lines"));
  return [image, result];
}
/** Os textos em que não se confia: uma IA só precisa de ver este recorte pequeno, e não o desenho. */
function doubts(image, result) {
  const list = result.texts.filter(t => t.sure < .7); if (!list.length) return;
  const to = path.join(path.dirname(path.resolve(file)), `${path.basename(file, path.extname(file))}-texts.png`); writeFileSync(to, crops(image, list));
  console.error(say(`aviso  li mal ${list.map(t => `${t.id} (“${t.text}”)`).join(", ")}. Estão em ${to}, por ordem. Corrige com --names ${list[0].id}=nome`, `warning  not sure about ${list.map(t => `${t.id} (“${t.text}”)`).join(", ")}. They are in ${to}, in order. Fix with --names ${list[0].id}=name`));
}
const letters = result => { const out = Export.letters([...new Set(result.elements.map(e => Reader.nameOf(e, say)))]); for (const [l, n] of Object.entries(pairs(values.legend))) for (const name of Object.keys(out)) if (Words.plain(name) === Words.plain(n)) out[name] = l; return out; };
const guess = r => { const sides = r.elements.filter(e => e.shape !== "line").map(e => Math.min(e.w, e.h)).filter(v => v > r.width / 90).sort((a, b) => a - b); return Math.max(16, Math.min(80, Math.round(r.width / (sides[Math.floor(sides.length * .3)] ?? r.width / 40)))); };
const cols = r => { if (values.cols === undefined) return guess(r); const n = +values.cols; if (!(n >= 8 && n <= 400)) stop(say("--cols tem de ser de 8 a 400", "--cols must be from 8 to 400")); return n; };

if (values.help || command === "help") console.log(readFileSync(path.join(ROOT, "GUIDE.md"), "utf8"));
else if (command === "read") { const [image, r] = look(); console.log(Export.text(Reader.brief(r, { cols: values.cols ? cols(r) : 0, say })).trimEnd()); doubts(image, r); }
else if (command === "map") { const [image, r] = look(), by = letters(r); console.log(Export.mapText(Reader.trim(Reader.map(r, by, { cols: cols(r), say })), by, say).trimEnd()); doubts(image, r); }
else if (command === "check") { const [image, r] = look(), names = new Set(r.elements.map(e => e.name).filter(Boolean)); console.log(`OK: ${r.elements.length} ${say("coisas", "things")}, ${names.size} ${say("nomes", "names")}`); doubts(image, r); }
else if (command === "new") {
  const [image, r] = look(), target = path.resolve(where ?? ".", values.name ?? path.basename(file, path.extname(file))), by = letters(r); if (existsSync(target)) stop(say(`Já existe ${target}`, `${target} already exists`));
  mkdirSync(target, { recursive: true }); for (const [name, text] of Object.entries({ "drawing.json": Export.text(Reader.brief(r, { say })), "map.txt": Export.mapText(Reader.map(r, by, { cols: cols(r), say }), by, say), "README.md": Export.readme(say).replace(/^- `cutouts.*\n/m, ""), ".easytp.json": JSON.stringify({ tool: TOOL.id, version: TOOL.version, base: "data" }, null, 2) + "\n" })) writeFileSync(path.join(target, name), text);
  console.log(target); doubts(image, r);
} else stop(say(`Não conheço “${command}”. Há read, map, check, new e help.`, `Unknown “${command}”. There are read, map, check, new and help.`));
