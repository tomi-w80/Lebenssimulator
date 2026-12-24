// Simuliertes Browser-Gerät für Node-Tests: eigener vm-Kontext mit allen Spielskripten aus
// dist/index.html, Speicher (localStorage), Downloads, FileReader und aufgefangenen Toasts.
// Zeitgesteuerte Aufrufe (setTimeout) landen in `timers` und werden mit `flushTimers()` ausgeführt.
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const DIST = process.argv[2] || path.resolve(__dirname, '../../dist');
const index = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const scripts = [...index.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map((m) => m[1]);

// Ein "Gerät": eigener Browser-Kontext, optional mit vorhandenem localStorage.
function device(storage = new Map()) {
  const nodes = new Map(),
    timers = [],
    toasts = [],
    downloads = [];
  const el = (sel) => ({
    sel,
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: false,
    dataset: {},
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    insertAdjacentHTML(p, h) {
      this.innerHTML += h;
    },
    addEventListener() {},
    setAttribute() {},
    appendChild: (c) => c,
    remove() {
      this.removed = true;
    },
    click() {
      this.clicked = true;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    getContext: () => null,
  });
  const created = [];
  const document = {
    documentElement: el('html'),
    body: el('body'),
    querySelector(q) {
      if (!nodes.has(q)) nodes.set(q, el(q));
      return nodes.get(q);
    },
    getElementById(id) {
      return this.querySelector('#' + id);
    },
    querySelectorAll: () => [],
    addEventListener() {},
    createElement(tag) {
      const e = el(tag);
      created.push(e);
      return e;
    },
  };
  class Blob {
    constructor(parts) {
      this.text = parts.join('');
    }
  }
  class FileReader {
    readAsText(file) {
      this.result = file.content;
      this.onload();
    }
  }
  const ctx = vm.createContext({
    document,
    navigator: {},
    console,
    Intl,
    Math,
    Date,
    JSON,
    Blob,
    FileReader,
    URL: { createObjectURL: (b) => (downloads.push(b.text), 'blob:x'), revokeObjectURL() {} },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    setTimeout: (fn) => (timers.push(fn), timers.length),
    clearTimeout() {},
    scrollTo() {},
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(DIST, f), 'utf8'), ctx, { filename: f });
  const run = (code) => vm.runInContext(code, ctx);
  // Version 34.1: Zufallswetter, neue Briefe und Ruhestand des Hofstaats verändern Kassen und Beziehungen.
  // Ältere Tests erwarten feste Werte – im Testgerät sind diese Systeme daher ruhig, außer ein Test schaltet sie ein.
  run("if (typeof worldQuiet34 !== 'undefined') worldQuiet34 = true");
  run('render()');
  run('toast=function(t){__toasts.push(t)}');
  ctx.__toasts = toasts;
  return {
    ctx,
    run,
    storage,
    toasts,
    downloads,
    created,
    timers,
    flushTimers() {
      for (let i = 0; i < 50 && timers.length; i++) timers.splice(0).forEach((fn) => fn());
    },
    node: (sel) => document.querySelector(sel),
    dialog: () => document.querySelector('#dialogs').innerHTML,
  };
}

module.exports = { device, DIST };
