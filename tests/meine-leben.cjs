// Version 34.4: Speichersystem „Meine Leben“
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = (storage = new Map()) => {
  const D = device(storage),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const NORMAL = (name = 'Anna Test', age = 30) =>
  `s=newLife({name:'${name}',country:'DE',city:'Berlin',cash:5000,age:${age},gender:'w'});ensureLife(s);s.event=null;s.eventQueue=[];forceClose();render()`;
const HIST =
  "histCreating26={birth:1665,estate:'ruler',terr:'wernigerode',house:'Stolberg'};s=newLife({name:'Moritz von Germanien',country:'DE',city:'W',cash:0,age:40,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();render()";
const dlg = (D) => D.run("document.querySelector('#dialogs').innerHTML");
const list = (D) => D.run('livesList34()');
const years = (D, n) =>
  D.run(
    `for(let i=0;i<${n}&&s.alive;i++){s.used={};yearAdvance(s);s.event=null;s.eventQueue=[];forceClose()}`,
  );

// --- Packen: verlustfrei, kleiner, nur gültige Zeichen ---
{
  const D = fresh();
  D.run(HIST);
  years(D, 15);
  const json = D.run('JSON.stringify(s)');
  const packed = D.run('pack34(JSON.stringify(s))');
  assert.ok(packed.startsWith('L34:'));
  assert.equal(D.run(`unpack34(${JSON.stringify(packed)})`), json, 'verlustfrei');
  assert.ok(packed.length < json.length / 2.5, 'deutlich kleiner: ' + packed.length + ' von ' + json.length);
  for (let i = 0; i < packed.length; i++) {
    const c = packed.charCodeAt(i);
    assert.ok(!(c >= 0xd800 && c <= 0xdfff), 'keine Ersatzzeichen (Surrogate)');
  }
  // Umlaute, Emojis, lange Texte über mehrere Blöcke
  const t = 'Grüße aus Köln 👑 – Straße ' + 'äöü€'.repeat(30000) + JSON.stringify({ a: 'x'.repeat(70000) });
  assert.equal(D.run(`unpack34(pack34(${JSON.stringify(t)}))`), t, 'mehrere Blöcke und Unicode');
  assert.equal(D.run('unpack34(\'{"a":1}\')'), '{"a":1}', 'ungepackte Werte bleiben lesbar');
  assert.throws(() => D.run('unpackBlock34(String.fromCharCode(40,60000))'), /beschädigt/);
}

// --- Speichern, Liste, Laden ---
{
  const D = fresh();
  D.run(NORMAL('Anna Test', 30));
  assert.equal(list(D).length, 0);
  D.run("saveCurrent34('Vor der Hochzeit')");
  let l = list(D);
  assert.equal(l.length, 1);
  assert.equal(l[0].label, 'Vor der Hochzeit');
  assert.equal(l[0].name, 'Anna Test');
  assert.equal(l[0].age, 30);
  assert.equal(l[0].kind, 'hand');
  assert.equal(l[0].mode, 'Normal');
  assert.match(dlg(D), /Vor der Hochzeit/, 'Liste zeigt den Spielstand');
  assert.match(dlg(D), /Gespeicherte Leben \(1\)/);
  // Weiterspielen, dann zurückladen
  years(D, 5);
  D.run('s.cash = 123456');
  assert.equal(D.run('s.age'), 35);
  const id = l[0].id;
  D.run(`confirmLoad34('${id}')`);
  assert.match(dlg(D), /Vor dem Laden/, 'Hinweis auf automatische Sicherung');
  D.run(`loadLife34('${id}')`);
  assert.equal(D.run('s.age'), 30, 'altes Alter geladen');
  assert.notEqual(D.run('s.cash'), 123456);
  l = list(D);
  assert.equal(l.length, 2, 'Sicherung vor dem Laden angelegt');
  const before = l.find((m) => m.kind === 'vorher');
  assert.equal(before.age, 35);
  // Auch die Sicherung lässt sich laden
  D.run(`loadLife34('${before.id}')`);
  assert.equal(D.run('s.age'), 30 + 5);
  assert.equal(D.run('s.cash'), 123456, 'Stand von vor dem Laden zurück');
  assert.equal(list(D).filter((m) => m.kind === 'vorher').length, 1, 'nur eine Sicherung „vor dem Laden“');
  // Aktives Leben überlebt einen Neustart der App
  const D2 = fresh(D.storage);
  assert.equal(D2.run('s.age'), 35, 'geladenes Leben ist das aktive Leben');
  assert.equal(D2.run('livesList34().length'), 2, 'Bibliothek nach Neustart vorhanden');
}

// --- Umbenennen, Löschen, Herunterladen ---
{
  const D = fresh();
  D.run(HIST);
  D.run("saveCurrent34('')");
  const id = list(D)[0].id;
  assert.equal(list(D)[0].mode, 'Historisch');
  assert.equal(list(D)[0].year, 1705);
  assert.match(list(D)[0].title, /Graf von Wernigerode/, 'Titel wird angezeigt');
  D.run(`renameLifeApply34('${id}','Graf mit 40')`);
  assert.equal(list(D)[0].label, 'Graf mit 40');
  D.run(`downloadSaved34('${id}')`);
  const file = JSON.parse(D.downloads.at(-1));
  assert.equal(file.name, 'Moritz von Germanien', 'Datei enthält das Leben');
  D.run(`lifeMenu34('${id}')`);
  assert.match(dlg(D), /Umbenennen/);
  D.run(`deleteLife34('${id}')`);
  assert.match(dlg(D), /endgültig gelöscht/);
  D.run(`deleteLifeApply34('${id}')`);
  assert.equal(list(D).length, 0);
  assert.equal(D.run(`lifeData34('${id}')`), null);
}

// --- Automatische Sicherung am Lebensende (höchstens 5) ---
{
  const D = fresh();
  D.run(NORMAL('Einmal', 80));
  D.run('s.alive=false;render();render();render()');
  assert.equal(list(D).filter((m) => m.kind === 'ende').length, 1, 'nur eine Sicherung je Lebensende');
  for (let i = 0; i < 7; i++) {
    D.run(NORMAL('Person ' + i, 80));
    D.run("s.alive=false;s.cause='Alter';render();render()");
  }
  const ende = list(D).filter((m) => m.kind === 'ende');
  assert.equal(ende.length, 5, 'die letzten fünf');
  assert.equal(ende[0].name, 'Person 6');
  assert.equal(ende[0].alive, false);
  assert.match(ende[0].label, /Lebensende/);
  // Wer eine Sicherung umbenennt, behält sie
  D.run(`renameLifeApply34('${ende[4].id}','Lieblingsleben')`);
  D.run(NORMAL('Person X', 80));
  D.run('s.alive=false;render()');
  assert.ok(
    list(D).some((m) => m.label === 'Lieblingsleben' && m.kind === 'hand'),
    'umbenannt = behalten',
  );
}

// --- Alte drei Speicherplätze werden übernommen ---
{
  const storage = new Map();
  const A = fresh(storage);
  A.run(NORMAL('Altes Leben', 44));
  A.run('saveSlot(1)');
  assert.ok(storage.get('lebensmanager-slots-v10'));
  storage.delete('lebensmanager-leben34');
  storage.delete('lebensmanager-leben34-alt');
  const B = fresh(storage);
  B.run('livesModal34()');
  const l = B.run('livesList34()');
  assert.equal(l.length, 1, 'alter Platz übernommen');
  assert.equal(l[0].name, 'Altes Leben');
  assert.equal(l[0].label, 'Alter Spielstand 2');
  B.run('livesModal34()');
  assert.equal(B.run('livesList34().length'), 1, 'nur einmal übernommen');
  assert.equal(B.run('slotModal === livesModal34'), true, 'alte Schaltfläche führt zu „Meine Leben“');
}

// --- Speicher voll: automatische Sicherungen weichen, Handspeicherungen bleiben ---
{
  const D = fresh();
  D.run(NORMAL('Voll Test', 50));
  D.run("saveCurrent34('Wichtig')");
  D.run('s.alive=false;render();s.alive=true;s.endSaved34=0');
  assert.equal(list(D).length, 2);
  // Ab jetzt wirft localStorage ab einer bestimmten Größe einen Fehler
  D.run(
    "const set0=localStorage.setItem;globalThis.LIM=(localStorage.getItem(LIVES_KEY34)||'').length+500;localStorage.setItem=function(k,v){if(k===LIVES_KEY34&&String(v).length>LIM)throw new Error('QuotaExceededError');return set0.call(this,k,v)}",
  );
  D.run("saveCurrent34('Neu')");
  const l = list(D);
  assert.ok(
    l.some((m) => m.label === 'Wichtig'),
    'Handspeicherung bleibt',
  );
  assert.ok(
    l.some((m) => m.label === 'Neu'),
    'neuer Spielstand passt nach Aufräumen',
  );
  assert.ok(!l.some((m) => m.kind === 'ende'), 'Lebensende-Sicherung ist gewichen');
  D.run('LIM=10');
  D.run("saveCurrent34('Passt nicht')");
  assert.ok(
    D.toasts.some((t) => /Speicher ist voll/.test(t)),
    'Meldung bei vollem Speicher',
  );
  assert.ok(!list(D).some((m) => m.label === 'Passt nicht'));
}

// --- Kopfzeile, Einstellungen, Startbildschirm, Abgleich ---
{
  const D = fresh();
  D.run(NORMAL());
  assert.match(
    D.run('headerPanel()'),
    /onclick="livesModal34\(\)"[^>]*aria-label="Meine Leben"/,
    'Knopf in der Kopfzeile',
  );
  D.run('settingsModal()');
  assert.match(dlg(D), /💾 Meine Leben/);
  assert.doesNotMatch(dlg(D), /Spielstände wechseln/);
  D.run("saveCurrent34('Start')");
  assert.ok(D.run('SYNC_DATA_KEYS292()').includes('lebensmanager-leben34'), 'wird abgeglichen');
  assert.ok(D.run('syncBundle292().keys["lebensmanager-leben34"]').includes('Start'));
  // Startbildschirm ohne aktives Leben
  const S = fresh(new Map([['lebensmanager-leben34', D.storage.get('lebensmanager-leben34')]]));
  S.run('s=null;render()');
  assert.match(
    S.run("document.querySelector('.setup-form').innerHTML"),
    /lives34-start[\s\S]*1 gespeichertes Leben/,
    'Hinweis auf dem Startbildschirm',
  );
  // Beschädigte Daten: kein Absturz
  const X = fresh(new Map([['lebensmanager-leben34', '{kaputt']]));
  X.run(NORMAL());
  assert.equal(X.run('livesList34().length'), 0);
  X.run('livesModal34()');
  assert.match(X.run("document.querySelector('#dialogs').innerHTML"), /Noch keine gespeicherten Leben/);
}

console.log('PASS: Version 34.4 – Meine Leben.');
