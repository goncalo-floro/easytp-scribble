"use strict";
// Põe os textos nos botões, volta a abrir o último desenho e liga o tutorial.
const at = selector => () => document.querySelector(selector);
const tutorialSteps = () => ({ drawing: [
  [at(".sheet"), L("Cada coisa tem um contorno", "Each thing has an outline"), L("As da mesma cor têm o mesmo nome. Toca numa para lhe mudar o nome.", "Those in the same color have the same name. Tap one to change its name.")],
  [at(".names"), L("O texto passa a nome", "Text becomes the name"), L("O que escreveste ao lado de uma vale para todas as parecidas.", "What you wrote next to one counts for all the similar ones.")],
  [at("#view-map"), L("Também em quadrados", "Also in squares"), L("Serve para fazer um nível no Platformer.", "Good for making a level in Platformer.")],
  [at("#create"), L("Leva tudo", "Take it all"), L("A lista, o mapa e cada coisa recortada.", "The list, the map and each thing cut out.")]
] });
easytp.ready.then(async ({ lang: wanted, draft, can }) => {
  App.can = can ?? [];
  lang = ["pt", ...LANGS].includes(wanted) ? wanted : "en"; document.documentElement.lang = lang === "pt" ? "pt-PT" : lang; $("brand").textContent = document.title = lang === "pt" ? "Rabisco" : "Scribble";
  for (const [id, text] of Object.entries({ undo: L("Desfazer", "Undo"), redo: L("Refazer", "Redo"), file: L("Outro desenho", "Another drawing"), help: L("Tutorial", "Tutorial"), create: L("Exportar", "Export") })) $(id).append(text);
  $("undo").onclick = undo; $("redo").onclick = redo; $("file").onclick = () => { settle(); const old = { result: App.result }; welcome(); if (old.result) $("work").firstChild.append(button(L("Voltar ao que tinha", "Back to what I had"), refresh)); }; $("create").onclick = create;
  addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && ["z", "y"].includes(event.key.toLowerCase()) && !/^(INPUT|TEXTAREA)$/.test(event.target.tagName)) { event.preventDefault(); event.key.toLowerCase() === "y" || event.shiftKey ? redo() : undo(); } });
  addEventListener("paste", event => { const file = [...event.clipboardData?.files ?? []].find(f => /^image\//.test(f.type)); if (file) look(URL.createObjectURL(file), ""); }); // uma imagem copiada
  // Também se pode largar a imagem em cima da página
  const holds = event => [...event.dataTransfer?.types ?? []].includes("Files");
  addEventListener("dragover", event => { if (holds(event)) { event.preventDefault(); document.body.classList.add("over"); } });
  addEventListener("dragleave", event => { if (!event.relatedTarget) document.body.classList.remove("over"); });
  addEventListener("drop", event => { if (!holds(event)) return; event.preventDefault(); document.body.classList.remove("over"); const file = [...event.dataTransfer.files].find(f => /^image\//.test(f.type)); if (file) look(URL.createObjectURL(file), ""); });
  let saved = null; try { const d = draft && JSON.parse(draft); if (d?.result?.elements) saved = d; } catch { /* um rascunho estragado não impede de começar */ }
  document.body.classList.add("ready");
  if (saved) { App.result = saved.result; App.file = saved.file; App.cols = saved.cols ?? 40; App.last = snapshot(); try { source = await openImage(new URL(saved.file.startsWith("sample:") ? `samples/${saved.file.slice(7)}` : easytp.url(saved.file), document.baseURI).href, saved.result); } catch { notice(L("A imagem já não está onde estava, mas os nomes ficaram guardados.", "The picture isn't where it was, but the names were kept.")); } }
  refresh();
  Tutorial.setup({ button: $("help"), lang, key: "leveldesign-tutorial", page: () => "drawing", steps: tutorialSteps, seen: saved?.seen, save: () => { if (App.result) save(); }, blocked: () => !App.result, changed: on => { if (!on) notice(L("Tutorial desligado. Liga-o outra vez quando quiseres.", "Tutorial off. Turn it on again whenever you like.")); } });
});
