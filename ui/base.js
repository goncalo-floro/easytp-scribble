"use strict";
// O que toda a interface usa: textos em várias línguas, estado, desfazer e campos.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) if (value !== undefined && value !== false) key in node && key !== "list" ? node[key] = value : node.setAttribute(key, value);
  node.append(...children.flat(3).filter(c => c !== null && c !== undefined && c !== false && c !== ""));
  return node;
};
let lang = "pt";
/** Um texto da interface. As outras línguas estão em lang.js. */
const L = (pt, en, vars) => textIn(lang, pt, en, vars);
const button = (text, onclick, className = "", props = {}) => el("button", { type: "button", onclick, className, ...props }, text);

/** result é o que se leu do desenho, já com o que a pessoa corrigiu; file diz qual é a imagem; cols são os quadrados do mapa. */
const App = { result: null, file: "", cols: 40, view: "drawing", chosen: null, past: [], future: [], last: "" };

const snapshot = () => JSON.stringify({ result: App.result, file: App.file, cols: App.cols });
let settling = 0, saving = 0;
/** Chama-se depois de qualquer mudança. Mudanças seguidas, como escrever, contam como uma. */
function touch() { clearTimeout(settling); settling = setTimeout(settle, 400); buttons(); }
function settle() {
  clearTimeout(settling);
  const now = snapshot(); if (now === App.last) return;
  App.past.push(App.last); App.past.splice(0, App.past.length - 100); App.future = []; App.last = now; buttons(); save();
}
function restore(text) { Object.assign(App, JSON.parse(text)); App.last = text; refresh(); save(); }
function undo() { if (!App.last) return; settle(); if (App.past.length) { App.future.push(App.last); restore(App.past.pop()); } }
function redo() { settle(); if (App.future.length) { App.past.push(App.last); restore(App.future.pop()); } }
const draftOf = () => JSON.stringify({ result: App.result, file: App.file, cols: App.cols, seen: Tutorial.seen });
function save() { clearTimeout(saving); saving = setTimeout(() => easytp.save(draftOf()), 800); }
const buttons = () => { $("undo").disabled = !App.last || !App.past.length && snapshot() === App.last; $("redo").disabled = !App.future.length; };
const notice = (text, time = 6000) => { $("notice").textContent = text; clearTimeout(notice.timer); notice.timer = setTimeout(() => { $("notice").textContent = ""; }, time); };
