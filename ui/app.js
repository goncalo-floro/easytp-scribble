"use strict";
// O desenho de um lado, com cada coisa contornada, e os nomes do outro.
const saying = (pt, en) => lang === "pt" ? pt : en, PENCILS = ["#d8412f", "#1f77b4", "#2f8f4e", "#b8640a", "#7d4fb5", "#c43d84", "#14808a", "#6b6f12"], NS = "http://www.w3.org/2000/svg";
const svg = (tag, props, ...children) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) if (v !== undefined) n.setAttribute(k, v); n.append(...children); return n; };
const things = () => App.result.elements, nameOf = e => Reader.nameOf(e, saying), groups = () => { const out = new Map(); for (const e of things()) { const n = nameOf(e); if (!out.has(n)) out.set(n, []); out.get(n).push(e); } return [...out].sort((a, b) => Boolean(b[1][0].name) - Boolean(a[1][0].name) || b[1].length - a[1].length); };
const pencil = name => PENCILS[Math.max(0, [...new Set(things().map(nameOf))].indexOf(name)) % PENCILS.length];
let source = null; // a imagem, já aberta

async function openImage(url, was) {
  const img = new Image(); img.src = url; await img.decode(); const most = 2400, z = Math.min(1, most / Math.max(img.naturalWidth, img.naturalHeight)), c = el("canvas", { width: Math.round(img.naturalWidth * z), height: Math.round(img.naturalHeight * z) }), g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, c.width, c.height); if (!was || was.width !== c.width || was.height !== c.height) url = Reader.upright(c, url); // um trabalho guardado antes de haver isto fica como estava
  return { url, canvas: c, g, width: c.width, height: c.height };
}
async function look(url, file) {
  const work = $("work"); work.className = "looking"; work.replaceChildren(el("p", { role: "status" }, L("A olhar para o desenho...", "Looking at the drawing..."))); await new Promise(r => setTimeout(r, 60));
  try {
    source = await openImage(url); const found = Reader.read(source.g.getImageData(0, 0, source.width, source.height), { words: Words.all });
    const before = App.result ? [App.last] : []; Object.assign(App, { result: found, file, chosen: null, view: "drawing", past: before, future: [] }); App.cols = squares(found); App.fresh = true; App.last = snapshot(); refresh(); save(); Tutorial.visit();
    if (!found.elements.length) notice(L("Não encontrei nada neste desenho. Experimenta uma imagem com mais luz, ou com traços mais fortes.", "I found nothing in this drawing. Try a picture with more light, or stronger lines."), 12000);
  } catch { source = null; App.result ? refresh() : welcome(); notice(L("Não consegui abrir esta imagem. Usa PNG, JPG ou WebP.", "I couldn't open this picture. Use PNG, JPG or WebP.")); }
}
/** Quantos quadrados ao comprido: o tamanho das coisas mais pequenas que se repetem. */
function squares(r) { const sides = r.elements.filter(e => e.shape !== "line").map(e => Math.min(e.w, e.h)).filter(v => v > r.width / 90).sort((a, b) => a - b); return Math.max(16, Math.min(80, Math.round(r.width / (sides[Math.floor(sides.length * .3)] ?? r.width / 40)))); }
async function pick() { const [file] = await easytp.pick([".png", ".jpg", ".jpeg", ".webp"]); if (file) look(new URL(easytp.url(file.file), document.baseURI).href, file.file); }

const SAMPLES = () => [["papel.jpg", L("Fotografia de um papel", "Photo of a sheet of paper")], ["paint.png", L("Feito no computador", "Made on the computer")], ["site.png", L("Esboço de um site", "Sketch of a website")]];
function welcome() {
  $("work").className = "welcome"; $("work").replaceChildren(el("section", {}, el("h2", {}, L("Mostra-me um desenho", "Show me a drawing")), el("p", {}, L("Pode ser uma fotografia de um papel ou uma imagem feita no computador. Escreve o nome ao lado de uma coisa de cada, e ele passa a valer para todas as parecidas.", "It can be a photo of a sheet of paper or a picture made on the computer. Write the name next to one of each thing, and it will count for all the similar ones.")), button(L("Escolher uma imagem", "Choose a picture"), pick, "main", { id: "pick" })),
    el("section", {}, el("h3", {}, L("Ou experimenta com um destes", "Or try one of these")), el("div", { className: "samples" }, SAMPLES().map(([f, name]) => button([el("img", { src: `samples/${f}`, alt: "" }), el("span", {}, name)], () => look(new URL(`samples/${f}`, document.baseURI).href, `sample:${f}`))))));
}

// ---------- o desenho ----------
/** Uma volta à mão à roda de uma caixa: treme um bocadinho, e é sempre a mesma para a mesma coisa. */
function around(x, y, w, h, own) {
  let n = own * 7919 + 13; const shake = Math.min(Math.min(w, h) * .09, App.result.width / 170), r = () => { n = (n * 1103515245 + 12345) % 2147483648; return (n / 2147483648 - .5) * 2 * shake; }, at = (u, v) => `${(x + w * u + r()).toFixed(1)} ${(y + h * v + r()).toFixed(1)}`;
  return `M${at(.03, .12)}Q${at(0, 0)} ${at(.14, 0)}Q${at(.5, -.01)} ${at(.88, 0)}Q${at(1, 0)} ${at(1, .14)}Q${at(1.01, .5)} ${at(1, .86)}Q${at(1, 1)} ${at(.86, 1)}Q${at(.5, 1.01)} ${at(.12, 1)}Q${at(0, 1)} ${at(0, .86)}Q${at(-.01, .5)} ${at(0, .08)}Q${at(.02, -.02)} ${at(.24, -.01)}`;
}
function frame(e) { const name = nameOf(e), on = App.chosen === e.id, pad = App.result.width / 260, g = svg("g", { class: `thing${on ? " on" : ""}${e.name ? "" : " nameless"}`, tabindex: 0, role: "button", "aria-label": name, style: `--pencil:${pencil(name)}`, "data-id": e.id }, svg("rect", { x: e.x - pad, y: e.y - pad, width: e.w + pad * 2, height: e.h + pad * 2, rx: pad * 1.5 }), svg("path", { d: around(e.x - pad, e.y - pad, e.w + pad * 2, e.h + pad * 2, e.id), pathLength: e.name ? 1 : undefined })); const choose = () => { App.chosen = on ? null : e.id; refresh(); }; g.addEventListener("click", choose); g.addEventListener("keydown", event => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); choose(); } }); return g; }
function drawingView() {
  const r = App.result, s = svg("svg", { viewBox: `0 0 ${r.width} ${r.height}`, role: "group", "aria-label": L("O desenho", "The drawing") }), image = svg("image", { width: r.width, height: r.height }); if (source) image.setAttribute("href", source.canvas.width === r.width ? source.url : source.url); s.append(image);
  for (const t of r.texts) s.append(svg("rect", { class: `word ${t.use}`, x: t.x - 2, y: t.y - 2, width: t.w + 4, height: t.h + 4 }));
  for (const e of [...things()].sort((a, b) => b.w * b.h - a.w * a.h)) s.append(frame(e));
  if (App.fresh) { App.fresh = false; s.classList.add("fresh"); [...s.querySelectorAll(".thing")].forEach((g, i) => g.style.setProperty("--n", things().findIndex(e => e.id === +g.dataset.id) % 40)); }
  return el("div", { className: "sheet" }, s);
}
/** Um recorte de uma parte da imagem. Com clear, o fundo fica transparente. */
function cut({ x, y, w, h }, { clear = false, edge = 0 } = {}) {
  const c = el("canvas", { width: Math.max(1, Math.round(w + edge * 2)), height: Math.max(1, Math.round(h + edge * 2)) }), g = c.getContext("2d"); if (!source) return c; const z = source.width / App.result.width;
  g.drawImage(source.canvas, (x - edge) * z, (y - edge) * z, c.width * z, c.height * z, 0, 0, c.width, c.height);
  if (clear) { // o que se parece com o papel e chega à borda deixa de se ver
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data, back = [0, 2, 4].map(i => parseInt(App.result.paper.slice(1 + i, 3 + i), 16)), stack = [], seen = new Uint8Array(c.width * c.height), corner = [0, c.width - 1, (c.height - 1) * c.width, c.width * c.height - 1].map(i => [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]]), paper = App.result.photo ? corner.sort((a, b) => b[0] + b[1] + b[2] - a[0] - a[1] - a[2])[0] : back, limit = App.result.photo ? 46 : 34;
    const like = i => Math.max(...[0, 1, 2].map(k => Math.abs(p[i * 4 + k] - paper[k]))) < limit, add = i => { if (!seen[i] && like(i)) { seen[i] = 1; stack.push(i); } };
    for (let i = 0; i < c.width; i++) { add(i); add((c.height - 1) * c.width + i); } for (let i = 0; i < c.height; i++) { add(i * c.width); add(i * c.width + c.width - 1); }
    while (stack.length) { const i = stack.pop(), u = i % c.width; p[i * 4 + 3] = 0; if (u) add(i - 1); if (u < c.width - 1) add(i + 1); if (i >= c.width) add(i - c.width); if (i < c.width * (c.height - 1)) add(i + c.width); } g.putImageData(d, 0, 0);
  }
  return c;
}
const mapRows = () => { const by = Export.letters([...new Set(things().map(nameOf))]); return [Reader.map(App.result, by, { cols: App.cols, say: saying }), by]; };
function mapView() {
  const [rows, by] = mapRows(), many = el("output", {}, String(App.cols)), text = el("pre", { tabIndex: 0, "aria-label": L("O mapa", "The map") }, ...paint(rows)), slide = el("input", { type: "range", min: 12, max: 80, value: App.cols, "aria-label": L("Quadrados ao comprido", "Squares across"), oninput: () => { App.cols = +slide.value; many.textContent = slide.value; text.style.setProperty("--cols", App.cols); text.replaceChildren(...paint(mapRows()[0])); touch(); } });
  text.style.setProperty("--cols", App.cols);
  function paint(list) { const color = Object.fromEntries(Object.entries(by).map(([n, l]) => [l, pencil(n)])); return list.flatMap((row, i) => [...row.matchAll(/(.)\1*/g)].map(([run, c]) => { const s = el("span", {}, run); if (c !== ".") s.style.color = `color-mix(in srgb, ${color[c]} 50%, var(--ink))`; else s.className = "none"; return s; }).concat(i < list.length - 1 ? "\n" : [])); }
  return el("div", { className: "sheet map" }, el("label", { className: "bar" }, el("span", {}, L("Quadrados ao comprido", "Squares across")), slide, many), text);
}

// ---------- os nomes ----------
const rename = (list, name) => { for (const e of list) e.name = name.trim(); };
function group([name, list]) {
  const first = list[0], thumb = cut(first, { edge: 2 }), input = el("input", { type: "text", value: first.name, placeholder: name, "aria-label": L("Nome", "Name"), maxLength: 40 }), row = el("li", { className: `group${list.some(e => e.id === App.chosen) ? " on" : ""}` }, el("span", { className: "thumb" }, thumb), input, el("span", { className: "count" }, `× ${list.length}`), button("×", () => { App.result.elements = things().filter(e => !list.includes(e)); App.chosen = null; touch(); refresh(); }, "small", { "aria-label": L("Tirar {name}", "Remove {name}", { name }), title: L("Não conta", "Doesn't count") }));
  row.style.setProperty("--pencil", pencil(name));
  input.addEventListener("change", () => { rename(list, input.value); touch(); refresh(); });
  thumb.addEventListener("click", () => { App.chosen = first.id; refresh(); }); return row;
}
function chosenPanel() {
  const e = things().find(x => x.id === App.chosen); if (!e) return null; const same = things().filter(x => nameOf(x) === nameOf(e)), input = el("input", { type: "text", value: e.name, placeholder: nameOf(e), maxLength: 40, "aria-label": L("Nome desta coisa", "Name of this thing") });
  const give = list => { rename(list, input.value); App.chosen = null; touch(); refresh(); };
  return el("section", { className: "chosen" }, el("h2", {}, L("A que escolheste", "The one you chose")), input, el("div", { className: "bar" }, button(same.length > 1 ? L("Só esta", "Just this one") : L("Mudar o nome", "Change the name"), () => give([e]), "main"), same.length > 1 && button(L("Todas as {n}", "All {n}", { n: same.length }), () => give(same)), button(L("Tirar", "Remove"), () => { App.result.elements = things().filter(x => x !== e); App.chosen = null; touch(); refresh(); }, "danger")));
}
function wordsPanel() {
  const list = App.result.texts; if (!list.length) return null;
  return el("section", {}, el("h2", {}, L("O que li", "What I read")), el("ul", { className: "words" }, list.map(t => { const old = t.text, input = el("input", { type: "text", value: t.text, "aria-label": L("Texto {n}", "Text {n}", { n: t.id }), className: t.sure < .7 ? "unsure" : "" }); input.addEventListener("change", () => { t.text = input.value.trim(); t.sure = 1; for (const e of things()) if (e.name === old) e.name = t.text; touch(); refresh(); }); return el("li", {}, cut(t, { edge: 4 }), input); })), list.some(t => t.sure < .7) && el("p", { className: "hint" }, L("Os sublinhados li mal. Confirma-os.", "I wasn't sure about the underlined ones. Check them.")));
}
function refresh() {
  settle(); if (!App.result) return welcome(); const work = $("work"), side = work.querySelector(".side")?.scrollTop ?? 0; work.className = "open"; const all = groups();
  work.replaceChildren(el("div", { className: "table" }, el("div", { className: "bar views", role: "group", "aria-label": L("O que se vê", "What is shown") }, [["drawing", L("Desenho", "Drawing")], ["map", L("Mapa", "Map")]].map(([id, name]) => button(name, () => { App.view = id; refresh(); }, "", { "aria-pressed": String(App.view === id), id: `view-${id}` }))), App.view === "map" ? mapView() : drawingView()),
    el("div", { className: "side" }, chosenPanel(), el("section", { className: "names" }, el("h2", {}, L("Os nomes", "The names")), el("ul", {}, all.map(group)), !all.length && el("p", {}, L("Ainda não há nada.", "Nothing yet."))), usePanel(all), wordsPanel()));
  work.querySelector(".side").scrollTop = side; buttons();
}
/** O desenho segue para outra ferramenta com os nomes já certos, sem se voltar a ler. */
function usePanel(all) {
  if (!App.can?.includes("pass") || !all.length || !source) return null; const to = (id, text) => button(text, () => pass(id), "", { id: `to-${id}` });
  return el("section", { className: "use" }, el("h2", {}, L("Fazer com este desenho", "Make with this drawing")), el("div", { className: "bar" }, to("platformer", L("Um jogo de plataformas", "A platform game")), to("topdown", L("Um jogo visto de cima", "A top-down game")), to("novel", L("Uma visual novel", "A visual novel")), to("sites", L("Um site", "A website"))));
}
async function pass(to) {
  settle(); const r = App.result, c = el("canvas", { width: r.width, height: r.height }); c.getContext("2d").drawImage(source.canvas, 0, 0, r.width, r.height); const picture = await new Promise(done => c.toBlob(done, "image/png"));
  clearTimeout(saving); easytp.save(draftOf()); if (!await easytp.pass(to, r, { "drawing.png": picture })) notice(L("Não consegui passar para lá: este browser não deixa guardar. Experimenta fora do modo privado.", "I couldn't take it there: this browser won't store it. Try outside private mode."), 9000);
}
async function create() {
  if (!App.result) return pick(); settle(); const [rows, by] = mapRows(), say = saying, files = { "drawing.json": Export.text(Reader.brief(App.result, { say })), "map.txt": Export.mapText(rows, by, say), "README.md": Export.readme(say) }, slug = t => Words.plain(t).replace(/ /g, "-") || "x", taken = {};
  for (const [name, list] of groups()) for (const e of [list[0]]) { let id = slug(name); taken[id] = (taken[id] ?? 0) + 1; if (taken[id] > 1) id += `-${taken[id]}`; files[`cutouts/${id}.png`] = await new Promise(r => cut(e, { clear: true, edge: 1 }).toBlob(r, "image/png")); }
  clearTimeout(saving); easytp.save(draftOf()); await easytp.create({ base: "data", options: {}, files, name: L("o meu desenho", "my drawing") });
}
