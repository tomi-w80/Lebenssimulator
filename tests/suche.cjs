// Version 34.6: Suche „Was möchtest du tun?“
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const LIVES = {
  normal: "s=newLife({name:'Anna Berger',country:'DE',city:'Berlin',cash:250000,age:35,gender:'w'});",
  koenig:
    "s=newLife({name:'Ludwig Wittelsbach',country:'DE',city:'München',cash:0,age:40,gender:'m',royalMode:'monarch',royalLand:'BY'});",
  hist: "histCreating26={birth:1665,estate:'ruler',terr:'wernigerode',house:'Stolberg'};s=newLife({name:'Moritz von Germanien',country:'DE',city:'W',cash:0,age:40,gender:'m'});histCreating26=null;",
};
const start = (D, k) =>
  D.run(LIVES[k] + 's.event=null;s.eventQueue=[];ensureLife(s);save();forceClose();go("home")');
const titles = (D, q) => D.run(`searchMatch35(${JSON.stringify(q)}).map(it=>it.title)`);

for (const k of Object.keys(LIVES)) {
  const D = fresh();
  start(D, k);
  const before = D.run('JSON.stringify(s)'),
    store = JSON.stringify([...D.storage.entries()]),
    hooks = D.run(
      '[modal,toast,finish,render,forceClose,closeModal,localStorage.setItem].map(String).join("|")',
    );
  D.run(
    'globalThis.__saves = 0; const save0 = save; save = function () { __saves++; return save0.apply(this, arguments); }',
  );
  D.run('globalThis.__real = s; searchIdx35 = searchBuild35()');
  assert.equal(D.run('s === __real'), true, k + ': derselbe Spielstand (keine Kopie)');
  // Auswahllisten (dieselbe Funktion für viele Personen/Gebiete) sind nicht im Index
  const fns = D.run(
    "searchIdx35.filter(it=>it.path.length===2).map(it=>it.where+'|'+((it.path[1].match(/^\\s*([\\w$]+)\\s*\\(/)||[])[1]||''))",
  );
  const per = fns.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  assert.ok([...per.values()].every((c) => c < 3), k + ': keine Auswahllisten im Index');
  assert.equal(D.run('__saves'), 0, k + ': beim Durchsuchen wird nicht gespeichert');
  const keys = D.run("searchIdx35.map(it=>it.title+'|'+it.where)");
  assert.equal(new Set(keys).size, keys.length, k + ': keine doppelten Einträge');
  const n = D.run('searchIdx35.length');
  assert.ok(n > 40, k + ': Index mit vielen Einträgen (' + n + ')');
  assert.equal(D.run('JSON.stringify(s)'), before, k + ': Spielstand unverändert');
  assert.equal(JSON.stringify([...D.storage.entries()]), store, k + ': nichts gespeichert');
  assert.equal(
    D.run('[modal,toast,finish,render,forceClose,closeModal,localStorage.setItem].map(String).join("|")'),
    hooks,
    k + ': Funktionen wiederhergestellt',
  );
  assert.equal(D.run('view'), 'home');
  assert.equal(D.run('searchCapture35'), false);
  // Kopfzeile ist immer dabei
  assert.equal(titles(D, 'speichern')[0], 'Meine Leben', k + ': Synonym „speichern“');
  assert.ok(titles(D, 'testament').includes('Testament'), k + ': Testament');
  assert.ok(titles(D, 'geld').includes('Einkommen im Jahr'), k + ': Synonym „Geld“ findet das Einkommen');
  assert.deepEqual(titles(D, 'xyzqq'), [], 'nichts bei Unsinn');
  assert.deepEqual(titles(D, '   '), []);
  // Umlaute egal
  assert.deepEqual(titles(D, 'Vermoegen'), titles(D, 'Vermögen'));
}

// --- Historischer Herrscher: tiefe Menüs werden gefunden und geöffnet ---
{
  const D = fresh();
  start(D, 'hist');
  D.run('searchModal35()');
  assert.match(
    D.run("document.querySelector('#dialogs').innerHTML"),
    /Was möchtest du tun\?[\s\S]*id="search35"/,
  );
  assert.match(D.run('searchRows35("")'), /Universität/, 'Hinweis mit Beispielen');
  assert.ok(titles(D, 'Universität').includes('Hofuniversität bauen'), 'Hofuniversität (Untermenü) gefunden');
  assert.ok(
    titles(D, 'Flagge').some((t) => /Flagge/.test(t)),
    'Flagge gefunden',
  );
  assert.ok(titles(D, 'Stammbaum').length > 0);
  // Einträge aus Untermenüs mit Pfad („Reich › Meine Herrschaft“) – und sie lassen sich öffnen
  const deep = D.run('searchIdx35.filter(it=>it.path.length===2).length');
  assert.ok(deep > 10, 'Einträge aus Untermenüs: ' + deep);
  const j = D.run('searchIdx35.findIndex(it=>it.path.length===2)');
  assert.match(D.run('searchIdx35[' + j + '].where'), / › /);
  D.run('forceClose(); searchGo35(' + j + ')');
  assert.ok(
    D.run("document.querySelector('#dialogs').innerHTML").length > 50,
    'Untermenü-Eintrag öffnet etwas',
  );
  assert.ok(!D.toasts.includes('Das geht gerade nicht.'));
  // Ohne lange Datenlisten (Territorien)
  assert.ok(!titles(D, 'Hessen-Kassel').length, 'keine Territorienliste im Index');
  // Treffer öffnen
  D.run("searchInput35('Universität')");
  assert.match(D.run("$('#search35Results').innerHTML"), /Hofuniversität bauen/);
  const i = D.run("searchIdx35.indexOf(searchMatch35('Hofuniversität')[0])");
  D.run(`searchGo35(${i})`);
  assert.match(
    D.run("document.querySelector('#dialogs').innerHTML"),
    /Hofuniversität bauen/,
    'Dialog geöffnet',
  );
  assert.equal(D.run('view'), 'family', 'zur richtigen Ansicht gewechselt');
  // Kopfzeilen-Eintrag öffnen
  D.run("searchIdx35 = searchBuild35(); searchGo35(searchIdx35.findIndex(it=>it.title==='Meine Leben'))");
  assert.match(D.run("document.querySelector('#dialogs').innerHTML"), /Aktuelles Leben speichern/);
}

// --- Gesperrte Einträge (z. B. Testament vor 18) erscheinen nicht ---
{
  const D = fresh();
  D.run(
    "s=newLife({name:'Kind',country:'DE',city:'Berlin',cash:0,age:10,gender:'w'});s.event=null;s.eventQueue=[];ensureLife(s);forceClose();go('home');searchIdx35=searchBuild35()",
  );
  assert.ok(!titles(D, 'Testament').includes('Testament'), 'gesperrtes Testament nicht im Index');
}

// --- Suchleiste nur auf der Startseite ---
{
  const D = fresh();
  start(D, 'normal');
  assert.match(D.run('renderView()'), /search35-bar/, 'Startseite');
  D.run("go('money')");
  assert.doesNotMatch(D.run('renderView()'), /search35-bar/, 'nicht auf Vermögen');
  D.run("go('home')");
  assert.equal((D.run('renderView()').match(/search35-bar/g) || []).length, 1, 'genau einmal');
  D.run('s.alive=false');
  assert.doesNotMatch(D.run('renderView()'), /search35-bar/, 'nicht nach dem Tod');
}

console.log('PASS: Version 34.6 – Suche.');
