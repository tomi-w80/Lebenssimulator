// Version 30, Etappe 2: Thronfolge und Familie (js/70-thronfolge-und-familie.js, heirOrder30 in Modul 42).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const seed = Number(process.argv[3] || 3);
function make(opts = {}) {
  const store = opts.store || new Map(),
    D = device(store),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  D.run(`Math.random=(()=>{let x=${seed};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);
  D.run(
    `histCreating26={birth:${opts.birth || 1700},estate:'ruler',terr:'${opts.terr || 'saxony'}',house:'Wettiner',alt:${!!opts.alt}};s=newLife({name:'August Test',country:'DE',city:'Dresden',cash:0,age:${opts.age || 40},gender:'m'});histCreating26=null;ensureLife(s);s.hist26.alt=${!!opts.alt};s.event=null;s.eventQueue=[];forceClose();`,
  );
  D.store = store;
  return D;
}
const J = (D, code) => {
  const v = D.run('JSON.stringify(' + code + ')');
  return v === undefined ? undefined : JSON.parse(v);
};
const clearEv = (D) => D.run('s.event=null;s.eventQueue=[];forceClose()');
const kid = (D, name, g, age) =>
  D.run(
    `(()=>{const p=person(s,'child','${g}',${age},'${name}');p.relation=60;s.family.push(p);return p.id})()`,
  );

// --- 2a Erbfolge-Regel ---
let D = make();
const order = (law) =>
  J(
    D,
    `heirOrder30([{n:'A',gender:'w',age:30},{n:'B',gender:'m',age:25},{n:'C',gender:'w',age:20}],'${law}').map(p=>p.n)`,
  );
assert.deepEqual(order('salic'), ['B'], 'salisch: nur Söhne');
assert.deepEqual(order('semi'), ['B', 'A', 'C'], 'semi: Söhne, dann Töchter');
assert.deepEqual(order('absolute'), ['A', 'B', 'C'], 'absolut: ältestes Kind');
assert.equal(J(D, "firstHeir30([{n:'X',g:'w'}],'salic')"), null, 'g-Feld, keine Erbin');

D.run('s.family=s.family.filter(p=>p.role!=="child")');
const dau = kid(D, 'Maria', 'w', 20),
  son = kid(D, 'Friedrich', 'm', 15);
D.run('s.hist26.law30={}');
const lawNow = D.run('lawOf26(s,myTerr26(s))');
assert.equal(J(D, 'myHeirs26(s,myTerr26(s))[0].id'), son, 'Sohn zuerst (' + lawNow + ')');
// Im historischen Verlauf 1740 gibt es kein gleichberechtigtes Erbe
D.run("lawModal30();setLaw30('absolute')");
assert.notEqual(D.run('lawOf26(s,myTerr26(s))'), 'absolute', 'historisch 1740 nicht erlaubt');
assert.match(D.run('$("#dialogs").innerHTML'), /Erst ab 1980/);
D.run("setLaw30('semi')");
assert.equal(D.run('lawOf26(s,myTerr26(s))'), 'semi', 'Pragmatische Sanktion');
assert.equal(D.run('s.hist26.lawy30'), D.run('eraYear(s)'));
D.run("setLaw30('salic')");
assert.equal(D.run('lawOf26(s,myTerr26(s))'), 'semi', 'höchstens alle zehn Jahre');
// Alternativer Verlauf: ältestes Kind
D.run("s.hist26.alt=true;s.hist26.lawy30=-99;setLaw30('absolute')");
assert.equal(D.run('lawOf26(s,myTerr26(s))'), 'absolute');
assert.equal(J(D, 'myHeirs26(s,myTerr26(s))[0].id'), dau, 'die ältere Tochter erbt');
assert.match(D.run('forceClose();willModal();$("#dialogs").innerHTML') || '', /ältestes Kind|Titel/);
D.run('forceClose()');
// Generationswechsel: die Tochter wird Herrscherin
D.run(`s.alive=false;continueChild('${dau}')`);
assert.equal(D.run('s.name.split(" ")[0]'), 'Maria');
assert.equal(D.run('s.hist26.role'), 'ruler', 'Tochter regiert nach absolutem Erbrecht');

// --- 2b Regentschaft ---
D = make({ age: 12 });
D.run('s.hist26.regent=null;delete s.hist26.regent;becomeRuler26(s,"Test")');
const r = J(D, 's.hist26.regent');
assert.ok(r && r.skill >= 30 && r.loy >= 40, 'Regent mit Fähigkeit und Treue');
assert.ok(D.run('underRegency26(s)'));
// Schlechter, untreuer Regent kostet Geld
D.run('s.hist26.regent.skill=30;s.hist26.regent.loy=10;main30(s)||0;s.hist26.w.t[s.hist26.terr].tr=1e8');
const tr0 = D.run('s.hist26.w.t[s.hist26.terr].tr');
D.run(
  'const rnd=Math.random;Math.random=()=>0.1;for(let i=0;i<4;i++){s.hist26.regent.loy=10;regencyYear30(s)}Math.random=rnd',
);
assert.ok(D.run('s.hist26.w.t[s.hist26.terr].tr') < tr0, 'untreuer Regent bereichert sich');
assert.ok(J(D, 's.hist26.regent.rep.notes').length >= 1, 'Bericht');
// Ohne Regentschaft keine Regierungsgeschäfte
D.run("setTax30('grund',2)");
assert.notEqual(J(D, 's.hist26.w.t[s.hist26.terr].tx30?.grund'), 2);
D.run('regencyModal30()');
assert.match(D.run('$("#dialogs").innerHTML'), /Regentschaft/);
assert.match(D.run('$("#dialogs").innerHTML'), /disabled/, 'mit 12 noch kein Antrag');
// Mit 17 und guten Werten: vorzeitig volljährig
D.run('forceClose();s.age=17;s.smarts=100;s.rep=100;Math.random=()=>0.01;venia30()');
assert.ok(!D.run('s.hist26.regent'), 'Regentschaft endet');
assert.ok(D.run('canGovern26(s)'), 'regiert selbst');
// Abgelehnt: ein Versuch im Jahr
D = make({ age: 16 });
D.run('delete s.hist26.regent;becomeRuler26(s,"Test");s.smarts=0;s.rep=0;Math.random=()=>0.99;venia30()');
assert.ok(D.run('!!s.hist26.regent'), 'abgelehnt');
D.run('venia30()');
assert.equal(D.run('s.hist26.venia30'), D.run('eraYear(s)'));

// --- 2c/2d Heiratsberater für Enkel und Ehevertrag ---
D = make({ age: 60 });
D.run('s.family=s.family.filter(p=>p.role!=="child"&&p.role!=="grandchild")');
const parent = kid(D, 'Karl', 'm', 38);
const gk = D.run(
  `(()=>{const p=person(s,'grandchild','m',20,'Ludwig');p.parent='${parent}';s.family.push(p);return p.id})()`,
);
D.run(`s.family.find(p=>p.id==='${parent}').married26={n:'X',tid:'none',y:1700}`);
assert.ok(J(D, 'advisorKids292(s).map(p=>p.id)').includes(gk), 'Enkel beim Heiratsberater');
D.run('advisorModal292()');
assert.match(D.run('$("#dialogs").innerHTML'), /Ludwig \(Enkel\)/);
const m = J(
  D,
  `advisorMatches292(s,s.family.find(p=>p.id==='${gk}')).filter(m=>m.age>=18).map(m=>({tid:m.tid,ki:m.ki,u:m.unite}))`,
)[0];
assert.ok(m, 'Partie für den Enkel');
D.run(`s.hist26.w.t['${m.tid}'].rel=50;s.used={};forceClose();advisorMarry292('${m.tid}','${gk}',${m.ki})`);
const dlg = D.run('$("#dialogs").innerHTML');
assert.match(dlg, /Ehevertrag/);
assert.match(dlg, /Mitgift in Gold/);
const gold = D.run(`dowry30(s,'${m.tid}')`),
  trM = D.run('s.hist26.w.t[s.hist26.terr].tr');
// Ohne Vereinigung, damit die Mitgift in der eigenen Kasse landet
D.run(`const uo=unionOk27;unionOk27=()=>false;marry30('${m.tid}','${gk}',${m.ki},'gold');unionOk27=uo`);
assert.equal(J(D, `s.family.find(p=>p.id==='${gk}').married26.tid`), m.tid, 'Enkel verheiratet');
assert.ok(J(D, `s.family.find(p=>p.id==='${gk}').story25.spouse.name`), 'Ehe in der Lebensgeschichte');
assert.ok(gold > 0);
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), trM + gold, 'Mitgift in die Staatskasse');
assert.equal(J(D, `s.family.find(p=>p.id==='${gk}').contract30`), 'gold');
assert.ok(!J(D, 'advisorKids292(s).map(p=>p.id)').includes(gk), 'nicht doppelt verheiratet');
// Landstrich: dauerhaft mehr Einnahmen
const inc0 = D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))');
D.run('s.hist26.w.t[s.hist26.terr].dow30=0.02');
assert.ok(D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))') > inc0 * 1.015);
// Diplomatie-Knopf führt über den Ehevertrag
const other = D.run(
  `Object.keys(s.hist26.w.t).find(id=>id!==s.hist26.terr&&!myLands26(s).includes(id)&&s.hist26.w.t[id].r&&!s.hist26.w.t[id].r.fam&&!s.hist26.w.t[id].r.me)`,
);
const dip = D.run(`diploHTML26('${other}')`);
assert.ok(!/diplomacy26\('[^']*','marriage'\)/.test(dip), 'kein direkter Heirats-Knopf mehr');
assert.ok(dip.includes(`contractModal30('${other}')`));
// Erbvertrag: das andere Haus stirbt aus
D.run(`s.hist26.erb30=['${other}'];s.hist26.w.t['${other}'].r.k=[];Math.random=()=>0.01;inheritYear30(s)`);
assert.ok(!J(D, 's.hist26.erb30').includes(other), 'Erbvertrag eingelöst');
const united = J(D, 'myLands26(s)').includes(other);
assert.ok(
  united || J(D, 's.hist26.chron').some((c) => /Erbvertrag/.test(c.t)),
  'Land fällt an dich oder Ansehen',
);

// --- 2e Familienrat ---
D = make({ age: 50 });
D.run('s.family=s.family.filter(p=>p.role!=="child")');
const k1 = kid(D, 'Johann', 'm', 25),
  k2 = kid(D, 'Sophie', 'w', 23);
kid(D, 'Klein', 'm', 10);
D.run('familyCouncil30()');
let html = D.run('$("#dialogs").innerHTML');
assert.match(html, /Familienrat/);
assert.ok(!/Klein \(/.test(html), 'Kinder unter 18 bekommen kein Amt');
assert.ok(!html.includes(`famGive30('gesandter','${k2}')`), 'Gesandtin erst ab 1918');
const rel0 = D.run(`s.family.find(p=>p.id==='${k1}').relation`);
D.run(`famGive30('hofmeister','${k1}');famGive30('kirche','${k2}');famGive30('kammer','${k1}')`);
assert.deepEqual(J(D, 's.hist26.fam30'), { hofmeister: k1, kirche: k2 }, 'ein Amt je Person');
assert.equal(D.run(`s.family.find(p=>p.id==='${k1}').relation`), Math.min(100, rel0 + 8), 'freut sich');
D.run('s.hist26.w.t[s.hist26.terr].sat=50;s.hist26.w.t[s.hist26.terr].inf=50;famYear30(s)');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].sat'), 51, 'Hofmeister: zufriedener');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].inf'), 51, 'Kirche: Einfluss');
// Stirbt jemand, wird das Amt frei
D.run(`s.family.find(p=>p.id==='${k2}').alive=false;famOffices30(s)`);
assert.deepEqual(J(D, 's.hist26.fam30'), { hofmeister: k1 });
D.run("famFree30('hofmeister')");
assert.deepEqual(J(D, 's.hist26.fam30'), {});

// --- 2f Beinamen ---
D = make({ age: 50 });
assert.equal(D.run('epithet30(s)'), null, 'noch kein Beiname');
D.run('s.hist26.pious30=3');
assert.equal(D.run('epithet30(s)'), 'der Fromme');
D.run("s.gender='w'");
assert.equal(D.run('epithet30(s)'), 'die Fromme');
D.run("s.gender='m';main30(s).pj30={markt:1,muehle:1,deich:1,fernstrasse:1}");
assert.equal(D.run('epithet30(s)'), 'der Baumeister', 'Bauten vor Frömmigkeit');
D.run('s.family=s.family.filter(p=>p.role!=="child")');
const heir = kid(D, 'Georg', 'm', 20);
D.run(`s.alive=false;continueChild('${heir}')`);
assert.equal(J(D, 's.dynasty.at(-1).ep'), 'der Baumeister', 'Beiname in der Ahnenliste');
D.run('galleryModal30()');
assert.match(D.run('$("#dialogs").innerHTML'), /August Test der Baumeister/);
D.run('forceClose();go("family","tree");render()');
assert.match(D.run('$("#gameContent").innerHTML'), /August Test der Baumeister/, 'Beiname im Stammbaum');

// --- Menü und Speichern ---
D.run('forceClose();go("realm");render()');
const view = D.run('$("#gameContent").innerHTML');
for (const w of ['Erbfolgegesetz', 'Familienrat', 'Ahnengalerie'])
  assert.ok(view.includes(w), 'Reich zeigt ' + w);
D.run('save()');
const D2 = device(D.store);
assert.equal(D2.run('JSON.stringify(s.dynasty.at(-1).ep)'), '"der Baumeister"', 'gespeichert');

// --- Kein Absturz für Untertanen ---
const U = device(new Map()),
  runU = U.run;
U.run = (code) => runU('{' + code + '\n}');
U.run(
  `histCreating26={birth:1700,estate:'peasant',terr:'saxony'};s=newLife({name:'Hans',country:'DE',city:'Dresden',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
);
U.run('for(let i=0;i<3;i++){s.event=null;s.eventQueue=[];yearAdvance(s)};forceClose()');
U.run('lawModal30();familyCouncil30();regencyModal30();galleryModal30()');
assert.ok(U.toasts.length >= 3, 'freundliche Hinweise statt Fehler');

console.log('Thronfolge und Familie: alle Prüfungen bestanden');
