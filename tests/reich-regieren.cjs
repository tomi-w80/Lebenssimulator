// Version 30, Etappe 1: Reich regieren (js/69-reich-regieren.js) – Haushalt, Steuern einzeln, Bauprojekte,
// Audienz, Minister und Unruhen.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const seed = Number(process.argv[3] || 5);
const ruler = (store = new Map()) => {
  const D = device(store),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  D.run(`Math.random=(()=>{let x=${seed};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);
  D.run(
    `histCreating26={birth:1700,estate:'ruler',terr:'saxony',house:'Wettiner'};s=newLife({name:'August Test',country:'DE',city:'Dresden',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  return D;
};
const J = (D, code) => {
  const v = D.run('JSON.stringify(' + code + ')');
  return v === undefined ? undefined : JSON.parse(v);
};
const inc = (D) => D.run('terrIncome26(main30(s),myTerr26(s),eraYear(s))');
const year = (D) => D.run('s.event=null;s.eventQueue=[];yearAdvance(s);forceClose()');
const clearEv = (D) => D.run('s.event=null;s.eventQueue=[]');

const store0 = new Map();
let D = ruler(store0);
assert.ok(D.run('gov30(s)'), 'regiert selbst');

// --- 1b Steuern einzeln ---
const base = inc(D);
D.run("setTax30('grund',2)");
assert.deepEqual(J(D, 'main30(s).tx30'), { grund: 2, zoll: 1, zehnt: 1 });
assert.equal(D.run('main30(s).tax'), 1, 'alte Steuerstufe neutral');
const high = inc(D);
assert.ok(high > base * 1.1 && high < base * 1.14, 'Grundsteuer hoch: +12,5 % (' + base + ' → ' + high + ')');
D.run("setTax30('zoll',0);setTax30('zehnt',0)");
assert.ok(inc(D) < high, 'niedrige Zölle senken die Einnahmen');
// Wirkung auf Stimmung und Handel
D.run("setTax30('grund',2);setTax30('zoll',2);setTax30('zehnt',1)");
const before = J(D, '{sat:main30(s).sat,eco:main30(s).eco}');
D.run('reignYear30(s)');
const after = J(D, '{sat:main30(s).sat,eco:main30(s).eco}');
assert.equal(after.sat, before.sat - 2, 'hohe Grundsteuer kostet Zufriedenheit');
assert.equal(after.eco, before.eco - 1, 'hohe Zölle bremsen den Handel');
// Der alte Knopf stellt alle drei gleich
D.run('histTax26(0)');
assert.deepEqual(J(D, 'main30(s).tx30'), { grund: 0, zoll: 0, zehnt: 0 });
D.run("setTax30('grund',1);setTax30('zoll',1);setTax30('zehnt',1)");
// Ohne eigene Regierung keine Änderung
D.run('s.hist26.regent={n:"Onkel",until:eraYear(s)+3}');
D.run("setTax30('grund',2)");
assert.equal(D.run('main30(s).tx30.grund'), 1, 'unter Regentschaft gesperrt');
D.run('delete s.hist26.regent');

// --- 1c Bauprojekte ---
clearEv(D);
D.run('main30(s).tr=1e9');
const cost = D.run("projCost30(s,s.hist26.terr,PROJ30.find(p=>p.k==='markt'))");
const tr0 = D.run('main30(s).tr');
D.run("buildProj30(s.hist26.terr,'markt')");
assert.equal(D.run('main30(s).tr'), tr0 - cost, 'Baukosten aus der Staatskasse');
D.run("buildProj30(s.hist26.terr,'eisenbahn')");
assert.ok(!J(D, 's.hist26.bq30').some((b) => b.k === 'eisenbahn'), 'Eisenbahn gibt es 1730 noch nicht');
assert.equal(D.run('s.hist26.bq30.length'), 1);
D.run("buildProj30(s.hist26.terr,'universitaet');buildProj30(s.hist26.terr,'kanal')");
assert.equal(D.run('s.hist26.bq30.length'), 2, 'höchstens zwei Baustellen');
D.run("buildProj30(s.hist26.terr,'eisenbahn')");
assert.ok(!J(D, 's.hist26.bq30').some((b) => b.k === 'eisenbahn'), 'Eisenbahn gibt es 1730 noch nicht');
const preInc = inc(D);
year(D);
assert.equal(J(D, 'main30(s).pj30').markt, D.run('eraYear(s)'), 'Markt nach einem Jahr fertig');
assert.ok(!J(D, 'main30(s).pj30').universitaet, 'Universität noch im Bau');
assert.ok(inc(D) > preInc * 1.03, 'Markt bringt mehr Einnahmen');
for (let i = 0; i < 3; i++) year(D);
assert.ok(J(D, 'main30(s).pj30').universitaet, 'Universität nach vier Jahren fertig');
assert.equal(D.run('s.hist26.bq30.length'), 0);
assert.ok(
  J(D, 's.hist26.chron').some((c) => /Landesuniversität/.test(c.t)),
  'in der Hofchronik',
);
// Der Mehrertrag kommt in der Kasse an (nicht von den Ausgaben aufgefressen)
const b = J(D, 's.hist26.bud30.at(-1)');
clearEv(D);
const gain = D.run('extraGain30(main30(s),myTerr26(s),eraYear(s))'),
  extra = D.run('extraCosts30(s)'),
  trA = D.run('main30(s).tr');
assert.ok(gain > 0, 'Mehrertrag durch Projekte');
D.run('reignYear30(s)');
assert.ok(Math.abs(D.run('main30(s).tr') - (trA - extra + gain * 0.95)) <= 2, 'Mehrertrag in der Kasse');
clearEv(D);
assert.ok(b.inc - b.exp > 0.03 * b.inc, 'deutlicher Überschuss im Haushalt (ohne Projekte etwa 1 %)');

// --- 1e Minister ---
clearEv(D);
const tr1 = D.run('main30(s).tr');
D.run("candModal30('kaemmerer');hireMin30('kaemmerer',0);forceClose()");
const k = J(D, 's.hist26.min30.kaemmerer');
assert.ok(k && k.n && k.skill >= 35, 'Kämmerer ernannt');
assert.ok(
  Math.abs(
    inc(D) / D.run('terrIncomeBase30(main30(s),myTerr26(s),eraYear(s))') -
      (1 + projSum(D)) * (1 + k.skill / 1000),
  ) < 0.01,
);
function projSum(X) {
  return X.run('projBonus30(main30(s))');
}
const sal = D.run('minSalary30(s,s.hist26.min30.kaemmerer)');
assert.ok(sal > 0, 'Gehalt');
assert.equal(D.run('extraCosts30(s)') >= sal, true, 'Gehalt in den Ausgaben');
D.run("fireMin30('kaemmerer')");
assert.equal(J(D, 's.hist26.min30.kaemmerer'), undefined, 'entlassen');
// Unterschlagung bei untreuem Kämmerer
D.run("hireMin30('kaemmerer',0);s.hist26.min30.kaemmerer.loy=5;main30(s).tr=1e8");
let found = false;
for (let i = 0; i < 12 && !found; i++) {
  clearEv(D);
  D.run('s.hist26.min30.kaemmerer.loy=5;reignYear30(s)');
  found = J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).some(e=>e.k==="embezzle")');
}
assert.ok(found, 'untreuer Kämmerer unterschlägt');
D.run(
  'while(s.event&&s.event.k!=="embezzle")s.event=s.eventQueue.shift()||null;eventModal();resolveEvent(0)',
);
assert.equal(J(D, 's.hist26.min30.kaemmerer'), undefined, 'nach Unterschlagung entlassen');

// --- 1d Audienz ---
clearEv(D);
D.run('delete s.hist26.aud30;holdAudience30()');
assert.equal(D.run('s.event.kind'), 'dec30');
assert.ok(/Audienz/.test(D.run('$("#dialogs").innerHTML')), 'Audienz-Fenster offen');
D.run('s.event=petitionEvent30(s,"ernte")');
const st0 = J(D, '{tr:main30(s).tr,sat:main30(s).sat}'),
  nachlass = D.run('s.event.opts[0].state');
D.run('eventModal();resolveEvent(0)');
assert.equal(D.run('main30(s).tr'), st0.tr - nachlass, 'Nachlass kostet die Staatskasse');
assert.equal(D.run('main30(s).sat'), Math.min(100, st0.sat + 6), 'Bauern danken');
assert.equal(D.run('s.hist26.aud30'), D.run('eraYear(s)'), 'Audienz für dieses Jahr gehalten');
D.run('holdAudience30()');
assert.ok(!D.run('s.event'), 'nur einmal im Jahr');
// Einnahmen durch eine Gebühr und Privatgeld
D.run('s.event=petitionEvent30(s,"marktrecht")');
const tr2 = D.run('main30(s).tr'),
  fee = D.run('s.event.opts[1].gain');
D.run('resolveEvent(1)');
assert.equal(D.run('main30(s).tr'), tr2 + fee, 'Gebühr für die Staatskasse');
D.run('s.cash=0;s.event=petitionEvent30(s,"witwe");eventModal()');
assert.ok(/disabled/.test(D.run('$("#dialogs").innerHTML')), 'ohne Privatgeld gesperrt');
D.run('resolveEvent(0)');
assert.equal(D.run('s.event&&s.event.p'), 'witwe', 'Entscheidung ohne Geld nicht möglich');
clearEv(D);
D.run('forceClose()');

// --- 1f Unruhen ---
clearEv(D);
D.run(
  'main30(s).sat=10;main30(s).un30=1;delete main30(s).calm30;delete s.hist26.min30.kanzler;reignYear30(s)',
);
const ev = J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).find(e=>e.k==="unrest")');
assert.ok(ev, 'Unruhe nach zwei unzufriedenen Jahren');
D.run("setTax30('grund',2);setTax30('zoll',1);setTax30('zehnt',1)");
D.run('while(s.event&&s.event.k!=="unrest")s.event=s.eventQueue.shift()||null;resolveEvent(0)');
assert.deepEqual(J(D, 'main30(s).tx30'), { grund: 1, zoll: 0, zehnt: 0 }, 'Zugeständnis senkt alle Steuern');
assert.ok(D.run('main30(s).sat') >= 22, 'Stimmung steigt');
clearEv(D);
D.run('main30(s).sat=10;main30(s).un30=5;reignYear30(s)');
assert.ok(
  !J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).some(e=>e.k==="unrest")'),
  'nicht jedes Jahr',
);

// --- 1a Haushalt und Oberfläche ---
D.run('forceClose();budgetModal30()');
const bud = D.run('$("#dialogs").innerHTML');
for (const w of ['Grundsteuer', 'Zölle', 'Zehnt', 'Verwaltung', 'Zivilliste', 'Überschuss', 'Verlauf'])
  assert.ok(bud.includes(w), 'Haushalt zeigt ' + w);
assert.ok(J(D, 's.hist26.bud30').length >= 4, 'Verlauf gespeichert');
D.run('forceClose();go("realm");render()');
const view = D.run('$("#gameContent").innerHTML');
for (const w of [
  'Regierung',
  'Haushalt',
  'Steuern und Zölle',
  'Bauprojekte im Land',
  'Minister und Räte',
  'Audienz',
])
  assert.ok(view.includes(w), 'Reich zeigt ' + w);
D.run('forceClose();taxModal30()');
assert.ok(D.run('$("#dialogs").innerHTML').includes('Zehnt'));
D.run('forceClose();ministersModal30()');
assert.ok(
  D.run('$("#dialogs").innerHTML').includes('Kämmerer') ||
    D.run('$("#dialogs").innerHTML').includes('Kammerpräsident'),
);
D.run('forceClose()');

// --- Speichern und Laden ---
D.run('save()');
const D2 = device(store0);
assert.deepEqual(
  JSON.parse(D2.run('JSON.stringify(main30(s).tx30)')),
  J(D, 'main30(s).tx30'),
  'Steuern gespeichert',
);
assert.ok(JSON.parse(D2.run('JSON.stringify(main30(s).pj30)')).universitaet, 'Projekte gespeichert');
assert.ok(JSON.parse(D2.run('JSON.stringify(s.hist26.bud30)')).length >= 4, 'Haushalt gespeichert');

// --- Graf im Abenteuer: dieselbe Regierung ---
const A = device(new Map()),
  runA = A.run;
A.run = (code) => runA('{' + code + '\n}');
A.run(`Math.random=(()=>{let x=${seed + 3};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);
assert.ok(A.run(`advStart27('bauer','Jakob','','m')`));
A.run('render();s.event=null;s.eventQueue=[];forceClose()');
A.run('s.age=30;s.adv27.rep=100;s.cash=advMoney27(s,1e7)');
for (const k2 of ['buerger', 'adel', 'gut', 'frei', 'graf']) A.run(`advClimb27('${k2}')`);
A.run('advBuyCounty27(advCounties27(s)[0].t.id);forceClose()');
assert.ok(A.run('gov30(s)'), 'Graf regiert');
A.run("setTax30('zoll',2);main30(s).tr=1e9;buildProj30(s.hist26.terr,'muehle')");
assert.equal(A.run('main30(s).tx30.zoll'), 2);
assert.equal(A.run('s.hist26.bq30.length'), 1, 'Graf baut');
A.run('s.event=null;s.eventQueue=[];yearAdvance(s);forceClose()');
assert.ok(A.run('main30(s).pj30.muehle'), 'Mühle fertig');

// --- Kein Absturz für Untertanen ---
const U = device(new Map()),
  runU = U.run;
U.run = (code) => runU('{' + code + '\n}');
U.run(
  `histCreating26={birth:1700,estate:'peasant',terr:'saxony'};s=newLife({name:'Hans',country:'DE',city:'Dresden',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
);
U.run('for(let i=0;i<3;i++){s.event=null;s.eventQueue=[];yearAdvance(s)};forceClose()');
assert.ok(!U.run('main30(s)'), 'Untertan regiert nicht');
U.run('budgetModal30();projModal30();ministersModal30();holdAudience30()');
assert.ok(U.toasts.length >= 3, 'freundliche Hinweise statt Fehler');

console.log('Reich regieren: alle Prüfungen bestanden');
