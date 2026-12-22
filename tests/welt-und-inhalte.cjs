// Version 30, Etappe 4: Welt und Inhalte (js/41-reich-daten.js, js/73-welt-und-inhalte.js, js/74-abenteuer-30.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const seed = Number(process.argv[3] || 7);
const dev = (store = new Map()) => {
  const D = device(store),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  D.run(`Math.random=(()=>{let x=${seed};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);
  return D;
};
const hist = (D, terr, birth, age, g = 'm', estate = 'gentry') =>
  D.run(
    `histCreating26={birth:${birth},estate:'${estate}',terr:'${terr}',house:''};s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:${age},gender:'${g}'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')') ?? 'null');
const year = (D) =>
  D.run('s.event=null;s.eventQueue=[];yearAdvance(s);s.event=null;s.eventQueue=[];forceClose()');

// --- 4a: Territorien ---
let D = dev();
const ids = J(D, 'HIST_TERRITORIES26.map(t=>t[0])');
assert.ok(ids.length >= 140, 'mindestens 140 Herrschaften');
assert.equal(new Set(ids).size, ids.length, 'keine doppelten Ids');
for (const id of [
  'schlesien',
  'luxemburg',
  'luettich',
  'strassburg',
  'wetzlar',
  'mark',
  'hohenlohe',
  'essen',
])
  assert.ok(ids.includes(id), id);
const badEnd = J(
  D,
  'HIST_TERRITORIES26.filter(t=>t[4].end&&t[4].end[1]&&!terrAt26(t[4].end[1],t[4].end[0])).map(t=>t[0])',
);
assert.deepEqual(badEnd, [], 'jedes Ende zeigt auf eine Herrschaft, die es dann gibt');
assert.equal(D.run("terrAt26('strassburg',1300).n"), 'Reichsstadt Straßburg');
assert.equal(D.run("terrAt26('strassburg',1690)"), null, 'ab 1681 französisch');
assert.equal(D.run("terrAt26('luxemburg',1400).n"), 'Herzogtum Luxemburg');
assert.equal(D.run("terrAt26('mark',1500).c"), 'Hamm');
assert.equal(D.run("terrAt26('schlesien',1600).h"), 'Habsburger');
assert.equal(D.run("rulerTitle26(terrAt26('essen',1600),'w',1600)"), 'Fürstäbtissin von Essen');
// alter Spielstand: fehlende Herrschaften werden nachgetragen
hist(D, 'bavaria', 1470, 30);
assert.ok(J(D, 's.hist26.w.t.luettich'), 'neu im Spiel');
D.run('delete s.hist26.w.t.luettich;delete s.hist26.w.t.speyer;ensureLife(s)');
assert.ok(J(D, 's.hist26.w.t.luettich') && J(D, 's.hist26.w.t.speyer'), 'nachgetragen');
assert.equal(J(D, 's.hist26.w.t.strassburg') !== null, true);
// Ende einer Herrschaft erscheint in der Chronik (Leuchtenberg 1646)
const L = dev();
hist(L, 'bavaria', 1605, 40);
for (let i = 0; i < 2; i++) year(L);
assert.ok(L.run('s.hist26.chron.some(c=>/Leuchtenberg sterben aus/.test(c.t))'), 'Leuchtenberg endet 1646');

// --- 4c: Ereignisse aus Europa ---
const E = dev();
hist(E, 'saxony', 1460, 30);
for (let i = 0; i < 2; i++) year(E);
assert.ok(E.run("s.hist26.chron.some(c=>c.i==='🇪🇸'&&/Kolumbus/.test(c.t))"), 'Spanien 1492');
assert.ok(E.run('HIST_EVENTS26.every((e,i,a)=>!i||a[i-1].y<=e.y)'), 'sortiert');
assert.ok(
  E.run('HIST_EVENTS26.filter(e=>/^(England|Frankreich|Spanien|Portugal|Italien|Polen)/.test(e.t)).length') >=
    18,
);
const keys = J(E, "HIST_EVENTS26.map(e=>e.y+':'+e.i)");
assert.equal(new Set(keys).size, keys.length, 'Schlüssel eindeutig');

// --- 4e: Berufe je Epoche, 4b: Theologie ---
const jobs = (D) => J(D, 'JOBS.map(j=>j.id)');
D = dev();
hist(D, 'saxony', 1480, 20);
D.run('syncEraCatalogs(s)');
let j = jobs(D);
for (const id of ['alchemist30', 'courtpainter30', 'miner30', 'bellfounder30', 'pastor30'])
  assert.ok(j.includes(id), id);
assert.ok(!j.includes('railengineer30') && !j.includes('postmaster30'), 'noch nicht');
assert.ok(J(D, 'STUDIES.map(x=>x.id)').includes('theology'), 'Theologie studierbar');
assert.equal(D.run("academicTrack(STUDIES.find(x=>x.id==='theology')).degree"), 'Theologischer Abschluss');
const R = dev();
hist(R, 'saxony', 1830, 20);
R.run('syncEraCatalogs(s)');
j = jobs(R);
assert.ok(j.includes('railengineer30') && j.includes('postmaster30') && !j.includes('alchemist30'));
assert.deepEqual(J(R, "JOBS.find(x=>x.id==='railengineer30').requires"), ['engineering']);
// normaler Modus: Pfarrer/in mit Theologie
const N = dev();
N.run(
  "s=newLife({name:'Heute Test',country:'DE',city:'Berlin',cash:0,age:20,gender:'w'});ensureLife(s);syncEraCatalogs(s)",
);
assert.ok(jobs(N).includes('pastor30') && !jobs(N).includes('alchemist30'), 'Gegenwart');

// --- 4b: Geistliche Laufbahn (Frauen: Damenstift) ---
const W = dev();
hist(W, 'bavaria', 1480, 15, 'w');
assert.match(W.run('realmView26()'), /Geistlicher Stand/);
W.run('joinStift30()');
assert.equal(J(W, 's.hist26.cl30'), null, 'erst ab 16');
W.run('s.age=16;joinStift30()');
assert.equal(W.run('s.hist26.cl30.k'), 'stift');
assert.equal(W.run('myTitle26(s)'), 'Stiftsdame');
assert.match(W.run('abbotLock30(s)'), /Ab 30/);
W.run('s.age=31;s.edu=40');
assert.match(W.run('abbotLock30(s)'), /Bildung/);
W.run('s.edu=90;Math.random=()=>0.99;becomeAbbot30()');
assert.equal(W.run('s.hist26.cl30.k'), 'stift', 'nicht gewählt');
assert.match(W.run('abbotLock30(s)'), /nächstes Jahr/);
W.run('s.used={};Math.random=()=>0.01;becomeAbbot30()');
assert.equal(W.run('s.hist26.cl30.k'), 'abt');
assert.match(W.run('myTitle26(s)'), /^Äbtissin von Kloster /);
let cash;
year(W);
assert.ok(
  W.run('(s.yearFinance||[]).some(e=>/^Einkünfte von Kloster/.test(e.label)&&e.value>price(s,30000))'),
  'Einkünfte des Klosters',
);
const sees = J(W, 'seesOf30(s).map(t=>t.id)');
assert.ok(
  sees.length && sees.every((id) => ['quedlinburg', 'gandersheim', 'essen', 'herford'].includes(id)),
  'Damenstifte',
);
W.run(`s.used={};Math.random=()=>0.99;standElection30('${sees[0]}')`);
assert.equal(W.run('s.hist26.role'), J(W, 's.hist26.role'));
assert.ok(!W.run('iRule26(s)'), 'verloren');
assert.match(W.run('electLock30(s)'), /eine Wahl pro Jahr/);
W.run(`s.used={};Math.random=()=>0.01;standElection30('${sees[0]}',true)`);
assert.ok(W.run('iRule26(s)'), 'gewählt');
assert.equal(W.run('s.hist26.terr'), sees[0]);
assert.match(W.run('myTitle26(s)'), /^Fürstäbtissin von /);
assert.doesNotMatch(W.run('realmView26()'), /Geistliche Laufbahn/);

// Männer: Pfarramt, nach der Reformation nicht in evangelischen Ländern
const M = dev();
hist(M, 'bavaria', 1480, 31);
M.run('s.edu=90');
assert.match(M.run('abbotLock30(s)'), /Pfarrer/);
M.run("s.job={id:'pastor30',level:1,salary:1000}");
assert.equal(M.run('abbotLock30(s)'), '');
M.run('s.married=true');
assert.match(M.run('abbotLock30(s)'), /unverheiratet/);
M.run('s.married=false;Math.random=()=>0.01;becomeAbbot30()');
assert.equal(M.run('myTitle26(s).split(" ")[0]'), 'Abt');
const msees = J(M, 'seesOf30(s).map(t=>t.t)');
assert.ok(msees.length && msees.every((t) => ['bishopric', 'archbishopric', 'abbey'].includes(t)));
M.run(`s.used={};standElection30(seesOf30(s)[0].id)`);
assert.ok(M.run('iRule26(s)'));
assert.equal(M.run('s.job'), null, 'Pfarramt aufgegeben');
const P = dev();
hist(P, 'saxony', 1560, 31);
P.run("s.edu=90;s.job={id:'pastor30',level:1,salary:1000}");
assert.match(P.run('abbotLock30(s)'), /evangelischen/);
const Z = dev();
hist(Z, 'bavaria', 1790, 31);
Z.run(
  "s.edu=90;s.job={id:'pastor30',level:1,salary:1000};s.hist26.cl30={k:'abt',n:'Kloster St. Peter',y:1800}",
);
for (let i = 0; i < 2; i++) year(Z);
assert.match(Z.run('electLock30(s)'), /1803/, 'nach 1803 keine geistlichen Fürsten');
Z.run('clergyModal30()');
assert.match(Z.run("$('#dialogs').innerHTML"), /Seit 1803/);

// --- 4d: Abenteuer ---
const adv = (id, g = 'm') => {
  const A = dev();
  A.run(`advStart27('${id}','Test','','${g}');s.event=null;s.eventQueue=[];forceClose()`);
  return A;
};
assert.equal(
  dev().run("ADV27.filter(x=>['kontor','aebtissin','landsknecht','erbin'].includes(x.id)).length"),
  4,
);
// Kaufmann der Hanse
let A = adv('kontor');
assert.equal(A.run('eraYear(s)'), 1380);
assert.equal(A.run('myTitle26(s)'), 'Lehrjunge');
A.run("kontorTrip30('bruegge')");
assert.deepEqual(J(A, 's.adv27.st.kontore'), ['bergen'], 'erst ab Geselle');
A.run('s.adv27.st.kenntnis=40;kontorLearn30()');
assert.equal(A.run('s.adv27.st.stufe'), 0, 'Geselle erst ab 19');
A.run('s.used={};s.age=19;s.adv27.st.kenntnis=29;kontorLearn30()');
assert.equal(A.run('s.adv27.st.stufe'), 1);
assert.equal(A.run('myTitle26(s)'), 'Geselle');
A.run("s.cash=1e9;Math.random=()=>0.5;kontorTrip30('nowgorod')");
assert.ok(J(A, 's.adv27.st.kontore').includes('nowgorod'));
cash = A.run('s.cash');
A.run("kontorTrip30('london')");
assert.equal(A.run('s.cash'), cash, 'eine Fahrt pro Jahr');
A.run('s.adv27.st.kenntnis=60;s.adv27.rep=25;s.used={};kontorLearn30()');
assert.equal(A.run('s.adv27.st.stufe'), 2);
A.run("kontorFound30('hamburg')");
assert.equal(A.run('myTitle26(s)'), 'Kaufherr in Hamburg');
assert.equal(A.run('s.hist26.terr'), 'luebeck', 'Hamburg ist erst ab 1510 Reichsstadt');
assert.equal(A.run('s.city'), 'Hamburg');
assert.ok(A.run('!!s.adv27.done.haus'));
assert.match(A.run('kontorLock30(s)'), /35/);
A.run('s.age=36;s.adv27.rep=60;kontorHansetag30()');
assert.ok(A.run('!!s.adv27.end') && A.run('s.adv27.end.stars') >= 1, 'gewonnen');
// Äbtissin
A = adv('aebtissin', 'w');
assert.equal(A.run('s.hist26.terr'), 'quedlinburg');
assert.equal(A.run('myTitle26(s)'), 'Stiftsdame');
A.run("abbeyAct30('gueter')");
assert.equal(A.run('s.adv27.st.gueter'), 0, 'Güter ab 18');
A.run("abbeyAct30('schreib');abbeyAct30('studium')");
assert.equal(A.run('s.adv27.st.hs'), 1);
A.run('s.adv27.rep=100;Math.random=()=>0.01;abbeyElect30()');
assert.ok(!A.run('iRule26(s)'), 'ohne freien Sitz keine Wahl');
A.run('s.adv27.st.vakanz=1480;s.adv27.rep=100;s.adv27.st.gelehrt=100;Math.random=()=>0.3;abbeyElect30()');
assert.ok(A.run('iRule26(s)'));
assert.match(A.run('myTitle26(s)'), /^Fürstäbtissin von Quedlinburg/);
assert.ok(A.run('!!s.adv27.end'));
A = adv('aebtissin', 'm');
assert.equal(A.run('myTitle26(s)'), 'Mönch');
A.run('s.adv27.st.vakanz=1480;Math.random=()=>0.99;abbeyElect30()');
assert.ok(!A.run('iRule26(s)') && A.run('s.adv27.st.vakanz') === false, 'verloren, Sitz vergeben');
// Landsknecht
A = adv('landsknecht');
assert.equal(A.run('myTitle26(s)'), 'Landsknecht');
assert.match(A.run('mercLock30(s)'), /Ansehen mindestens 15/);
A.run('s.adv27.rep=15;s.cash=1e9;mercPromote30()');
assert.equal(A.run('myTitle26(s)'), 'Doppelsöldner');
A.run('s.adv27.rep=100;mercPromote30();mercPromote30();mercPromote30()');
assert.equal(A.run('myTitle26(s)'), 'Oberst');
assert.ok(A.run('!!s.adv27.done.oberst'));
A = adv('landsknecht');
A.run('s.adv27.st.rang=4;s.adv27.rep=95');
year(A);
assert.ok(A.run('!!s.adv27.st.adel') && A.run("s.hist26.estate==='gentry'"), 'geadelt');
A = adv('landsknecht');
A.run('Math.random=()=>0.05;mercCampaign30()');
assert.equal(A.run('s.adv27.st.wunden'), 1, 'verwundet');
// Erbin
A = adv('erbin', 'w');
assert.equal(A.run('eraYear(s)'), 1695);
A.run("s.cash=1e9;heirAct30('anwalt')");
assert.ok(A.run('s.adv27.st.akte') >= 7);
A.run("heirAct30('bitte')");
assert.equal(J(A, 's.adv27.st.bitte'), null, 'Bittschrift erst ab Ansehen 40');
A.run('s.adv27.st.akte=100;s.adv27.st.gunst=100;Math.random=()=>0.5');
year(A);
assert.equal(A.run('s.adv27.st.urteil'), 'win');
assert.ok(A.run('!!s.adv27.done.urteil'));
const offer = J(A, 'advCounties27(s)[0].t.id');
A.run(`heirBuy30('${offer}')`);
assert.ok(A.run('iRule26(s)') && A.run('s.hist26.terr') === offer);
assert.ok(A.run('!!s.adv27.end'));
A = adv('erbin', 'm');
A.run('s.adv27.st.akte=100;Math.random=()=>0.99');
year(A);
assert.ok(A.run('s.adv27.st.revision') && A.run('s.adv27.st.akte') === 40, 'Revision');
A.run('s.adv27.st.akte=100');
year(A);
assert.equal(A.run('s.adv27.st.urteil'), 'lost');

// --- Speichern und laden ---
const store = new Map();
const S1 = dev(store);
S1.run(`advStart27('kontor','Test','','m');s.adv27.st.kenntnis=44;save()`);
const S2 = device(store);
assert.equal(S2.run('s.adv27.st.kenntnis'), 44);
assert.ok(S2.run('advActionsHTML27(s).includes("Kontor")'));

console.log(
  'PASS: Welt und Inhalte – Territorien, Ereignisse Europa, Berufe, Theologie, geistliche Laufbahn, vier Abenteuer.',
);
