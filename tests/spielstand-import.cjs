// Spielstand exportieren (Gerät A) und importieren (Gerät B): Datei, Prüfung, Bestätigung,
// Sicherung des aktiven Lebens, Speichern und Neuladen, ungültige Dateien.
const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert'),
  path = require('path');
const DIST = process.argv[2] || path.resolve(__dirname, '../dist');
const index = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const scripts = [...index.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map((m) => m[1]);

// Ein "Gerät": eigener Browser-Kontext, optional mit vorhandenem localStorage.
function device(storage = new Map()) {
  const nodes = new Map(),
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
    setTimeout() {},
    clearTimeout() {},
    scrollTo() {},
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(DIST, f), 'utf8'), ctx, { filename: f });
  const run = (code) => vm.runInContext(code, ctx);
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
    dialog: () => document.querySelector('#dialogs').innerHTML,
  };
}

// --- Gerät A: ein Leben spielen und als Datei exportieren ---
const A = device();
A.run(`s=newLife({name:'Erika Export',country:'AT',city:'Graz',cash:250000,age:18,gender:'w'});ensureLife(s);
  for(let i=0;i<25;i++){s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});}
  render();downloadLife();`);
assert.equal(A.downloads.length, 1, 'Export erzeugt eine Datei');
const exported = A.downloads[0];
const original = JSON.parse(exported);
assert.equal(original.name, 'Erika Export');
assert.equal(original.age, 43);

// --- Gerät B (neu, noch kein Leben): Import über die Dateiauswahl ---
const B = device();
assert.equal(B.run('s'), null);
B.run('settingsModal()');
assert(B.dialog().includes('Datei importieren'), 'Knopf in den Einstellungen');
assert(
  !/onclick="importLifeChooser\(\)"[^>]*disabled/.test(B.dialog()),
  'Import auch ohne aktives Leben möglich',
);
B.run('importLifeChooser()');
const input = B.created.find((e) => e.type === 'file');
assert(input && input.clicked && input.accept.includes('json'), 'Dateiauswahl für JSON geöffnet');
input.files = [{ size: exported.length, content: exported }];
input.onchange();
assert(input.removed, 'Eingabefeld wird wieder entfernt');
assert(
  B.dialog().includes('Spielstand importieren?') && B.dialog().includes('Erika Export'),
  'Bestätigung mit Name',
);
assert(B.dialog().includes('43 Jahre') && B.dialog().includes('Österreich'));
assert.equal(B.run('s'), null, 'vor der Bestätigung nichts geändert');
B.run('confirmImportLife()');
assert.equal(B.run('s.name'), 'Erika Export');
assert.equal(B.run('JSON.stringify(s)'), JSON.stringify(original), 'Spielstand unverändert übernommen');
assert.equal(B.toasts.at(-1), 'Spielstand importiert.');
assert(B.storage.get('lebenswege-v3'), 'im localStorage gespeichert');

// --- Neuladen auf Gerät B: der importierte Spielstand ist noch da und spielbar ---
const B2 = device(B.storage);
assert.equal(B2.run('s.name'), 'Erika Export');
assert.equal(B2.run('s.age'), 43);
B2.run('s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});render()');
assert.equal(B2.run('s.age'), 44, 'nach dem Import weiterspielbar');

// --- Gerät C mit aktivem Leben: Import sichert das bisherige Leben ---
const C = device();
C.run(
  `s=newLife({name:'Carl Bisher',country:'DE',city:'Leipzig',cash:0,age:30,gender:'m'});ensureLife(s);render();`,
);
assert(C.run(`importLifeText(${JSON.stringify(exported)})`));
assert(
  C.dialog().includes('Carl Bisher') && C.dialog().includes('Sicherung'),
  'Hinweis auf Sicherung des aktiven Lebens',
);
C.run('importLifeText(' + JSON.stringify(exported) + ');importPending=null;settingsModal()'); // Abbrechen
C.run('confirmImportLife()');
assert.equal(C.run('s.name'), 'Carl Bisher', 'Abbrechen ändert nichts');
C.run(`importLifeText(${JSON.stringify(exported)});confirmImportLife()`);
assert.equal(C.run('s.name'), 'Erika Export');
assert.equal(
  JSON.parse(C.storage.get('lebenswege-backup-v1')).name,
  'Carl Bisher',
  'altes Leben als Sicherung',
);

// --- Königshaus-Spielstand ---
const R = device();
R.run(`s=newLife({name:'Königin Export',country:'DE',city:'Quedlinburg',cash:1e6,age:24,gender:'w',royalMode:'monarch'});ensureLife(s);
  for(let i=0;i<10;i++){s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});} render();downloadLife();`);
const royal = R.downloads[0];
const R2 = device();
assert(R2.run(`importLifeText(${JSON.stringify(royal)})`));
R2.run('confirmImportLife()');
assert.equal(R2.run('royalTitle(s)'), R.run('royalTitle(s)'), 'Königstitel bleibt erhalten');
assert.equal(R2.run('JSON.stringify(s)'), R.run('JSON.stringify(s)'));

// --- Ungültige Dateien werden abgelehnt, nichts wird verändert ---
const D = device();
D.run(
  `s=newLife({name:'Dora Bleibt',country:'DE',city:'Berlin',cash:0,age:20,gender:'w'});ensureLife(s);render();`,
);
const bad = [
  '',
  'kaputt',
  '[]',
  '{}',
  'null',
  '42',
  JSON.stringify({ ...original, version: 2 }),
  JSON.stringify({ ...original, country: 'XX' }),
  JSON.stringify({ ...original, family: null }),
  JSON.stringify({ ...original, log: 'x' }),
  JSON.stringify({ ...original, name: 5 }),
  JSON.stringify({ ...original, age: 'alt' }),
];
for (const text of bad) {
  assert.equal(D.run(`importLifeText(${JSON.stringify(text)})`), false, 'abgelehnt: ' + text.slice(0, 30));
  assert.equal(D.toasts.at(-1), 'Diese Datei ist kein gültiger Lebensmanager-Spielstand.');
  D.run('confirmImportLife()');
  assert.equal(D.run('s.name'), 'Dora Bleibt');
}
// Zu große Datei
D.run('importLifeChooser()');
const big = D.created.filter((e) => e.type === 'file').at(-1);
big.files = [{ size: 26 * 1024 * 1024, content: exported }];
big.onchange();
assert.equal(D.toasts.at(-1), 'Die Datei ist zu groß für einen Spielstand.');
assert.equal(D.run('s.name'), 'Dora Bleibt');

console.log(
  'PASS: Spielstand-Import – Export→Import zwischen Geräten, Neuladen, Sicherung des aktiven Lebens, Königshaus, Abbrechen, ungültige und zu große Dateien.',
);
