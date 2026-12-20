// Version 27.1: Grafenstand im Abenteuermodus (js/51-grafenstand.js) – Kammergut-Einkünfte für den regierenden
// Grafen (ein Viertel der Grafschaftseinnahmen, getrennt von der Staatskasse), Güter und Lehen für den
// Reichsgrafen ohne Grafschaft, Titel der Kinder nach Stand der Eltern
// (Erbgraf, Junggraf/Graf, Komtess/Gräfin, Freiherr/Freiin, Edler/Edle). Andere Abenteuer bleiben unverändert;
// ab 27.4 gilt das System auch im Normalmodus (tests/grafenstand-normalmodus.cjs).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const start = (id) => {
  const D = dev();
  assert.ok(D.run(`advStart27('${id}','Jakob','','m')`), id + ' startet');
  D.run('render();s.event=null;s.eventQueue=[];forceClose()');
  return D;
};
// Ein Jahr ohne Zufallsereignisse und ohne Tod; liefert die Einträge der Jahresfinanzen.
const year = (D) =>
  J(
    D,
    '(()=>{s.event=null;s.eventQueue=[];s.health=100;yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[];return s.yearFinance||[]})()',
  );
const climb = (D, to) => {
  D.run('s.age=30;s.adv27.rep=100;s.cash=advMoney27(s,1e7)');
  for (const k of ['buerger', 'adel', 'gut', 'frei', 'graf'].slice(0, to)) D.run(`advClimb27('${k}')`);
  D.run('forceClose()');
};
const kid = (D, g, age) =>
  D.run(`(()=>{const p=person(s,'child','${g}',${age});s.family.push(p);return p.id})()`);

// --- 1. Bauernkind: noch keine Einkünfte, Kinder ohne Titel ---
let D = start('bauer');
D.run('s.age=30');
const k0 = kid(D, 'm', 3);
assert.equal(D.run('kammerEur27(s)'), 0);
assert.equal(D.run('lehenEur27(s)'), 0);
assert.ok(!year(D).some((f) => /Kammergut|Lehen/.test(f.label)), 'Bauer bekommt nichts');
assert.equal(D.run(`role(s.family.find(p=>p.id==='${k0}'))`), 'Sohn');

// --- 2. Titel der Kinder auf der Ständeleiter ---
const titles = { 2: ['Edler', 'Edle'], 4: ['Freiherr', 'Freiin'], 5: ['Junggraf', 'Komtess'] };
for (const [rung, [m, w]] of Object.entries(titles)) {
  D = start('bauer');
  climb(D, +rung);
  assert.equal(D.run('advRung27(s)'), +rung);
  const a = kid(D, 'm', 5),
    b = kid(D, 'w', 2);
  assert.equal(D.run(`role(s.family.find(p=>p.id==='${a}'))`), 'Sohn · ' + m, 'Stufe ' + rung);
  assert.equal(D.run(`role(s.family.find(p=>p.id==='${b}'))`), 'Tochter · ' + w, 'Stufe ' + rung);
}

// --- 3. Reichsgraf ohne Grafschaft: Güter und Lehen ---
D = start('bauer');
climb(D, 5);
assert.ok(!D.run('iRule26(s)'));
assert.equal(D.run('lehenEur27(s)'), 120000);
let fin = year(D);
let lehen = fin.find((f) => f.label === 'Güter und Lehen');
assert.ok(lehen, 'Lehen in den Jahresfinanzen');
const salary = D.run('advMoney27(s,30000)');
assert.ok(lehen.value >= salary * 3, 'deutlich mehr als ein Gehalt: ' + lehen.value + ' vs ' + salary);

// --- 4. Regierender Graf: ein Viertel der Grafschaftseinnahmen ---
const cid = J(D, 'advCounties27(s).map(o=>o.t.id)')[0];
D.run(`s.cash=advMoney27(s,1e7);advBuyCounty27('${cid}');forceClose()`);
assert.ok(D.run('iRule26(s)'), 'regiert die Grafschaft');
assert.ok(D.run('s.hist26.kammer27'), 'Merker für die Familie');
assert.equal(D.run('lehenEur27(s)'), 0, 'mit Grafschaft keine Lehen mehr');
const inc = D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))');
assert.equal(D.run('kammerEur27(s)'), Math.round(inc * 0.25), '25 % der Einnahmen');
assert.ok(D.run('kammerEur27(s)') >= inc * 0.1, 'mindestens 10 %');
const tr0 = D.run('s.hist26.w.t[s.hist26.terr].tr'),
  cash0 = D.run('s.cash');
fin = year(D);
const kammer = fin.find((f) => /^Kammergut der /.test(f.label));
assert.ok(kammer, 'Kammergut in den Jahresfinanzen');
const inc1 = D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))');
const exp1 = D.run('advMoney27(s,' + inc1 * 0.25 + ')');
assert.ok(kammer.value >= exp1 * 0.8 && kammer.value <= exp1 * 1.2, 'Schwankung ±15 %');
assert.ok(kammer.value >= salary * 5, 'ein Vielfaches eines Gehalts: ' + kammer.value);
assert.ok(D.run('s.cash') > cash0, 'Privatvermögen wächst');
// Die Staatskasse wird dadurch nicht geleert (nur die übliche Zivilliste geht an den Hof)
const tr1 = D.run('s.hist26.w.t[s.hist26.terr].tr');
assert.ok(tr1 >= tr0 - inc1 * 0.05, 'Staatskasse nicht um das Kammergut gekürzt');
assert.ok(D.run('s.log.some(e=>/Kammergut der/.test(e.text))'), 'Eintrag im Lebenslauf');
// Ansicht der Herrschaft zeigt den Betrag
D.run('myRealmModal26()');
assert.match(D.dialog(), /Kammergut\/Jahr \(privat\)/, 'Betrag in der Herrschafts-Ansicht');
assert.match(D.dialog(), /Kammergüter/, 'Erklärung in der Herrschafts-Ansicht');
D.run('forceClose()');

// --- 5. Erbgraf und Grafen-Kinder ---
const son = kid(D, 'm', 6),
  son2 = kid(D, 'm', 4),
  dau = kid(D, 'w', 8);
const short = D.run('shortName26(myTerr26(s).n)');
assert.equal(D.run(`role(s.family.find(p=>p.id==='${son}'))`), 'Sohn · Erbgraf von ' + short);
assert.equal(D.run(`role(s.family.find(p=>p.id==='${son2}'))`), 'Sohn · Junggraf von ' + short);
assert.equal(D.run(`role(s.family.find(p=>p.id==='${dau}'))`), 'Tochter · Komtess von ' + short);
D.run(`s.family.find(p=>p.id==='${son}').age=30;s.family.find(p=>p.id==='${son2}').age=20`);
assert.equal(
  D.run(`role(s.family.find(p=>p.id==='${son2}'))`),
  'Sohn · Graf von ' + short,
  'erwachsen: Graf',
);
D.run(`s.family.find(p=>p.id==='${dau}').married26={n:'Hans von Mansfeld'}`);
assert.equal(
  D.run(`role(s.family.find(p=>p.id==='${dau}'))`),
  'Tochter · Gräfin von ' + short,
  'verheiratet: Gräfin',
);
D.run(`s.family.find(p=>p.id==='${son2}').age=4;delete s.family.find(p=>p.id==='${dau}').married26`);

// --- 6. Auch nach dem Ende des Abenteuers und in der nächsten Generation ---
assert.ok(D.run('!!s.adv27.end'), 'Abenteuer mit der Grafschaft geschafft');
assert.ok(
  year(D).some((f) => /^Kammergut/.test(f.label)),
  'Einkünfte laufen weiter',
);
D.run(`s.family.find(p=>p.id==='${son}').age=30;s.alive=false;continueChild('${son}')`);
assert.ok(!D.run('!!s.adv27'), 'Kind spielt frei weiter');
assert.ok(D.run('iRule26(s)'), 'der Erbgraf folgt als Graf');
{
  assert.ok(D.run('s.hist26.kammer27'));
  assert.ok(
    year(D).some((f) => /^Kammergut/.test(f.label)),
    'Erbe bekommt das Kammergut',
  );
}

// --- 7. Andere Szenarien und Normalmodus unverändert ---
for (const id of ['fuerst', 'hanse']) {
  D = start(id);
  D.run('s.age=30');
  assert.equal(D.run('kammerEur27(s)'), 0, id);
  assert.ok(!year(D).some((f) => /Kammergut|Lehen/.test(f.label)), id + ' ohne Kammergut');
  const k = kid(D, 'm', 4);
  assert.ok(!/·/.test(D.run(`role(s.family.find(p=>p.id==='${k}'))`)) || id === 'fuerst', id + ' Titel');
}

// Ab 27.4 gilt das System auch im Normalmodus: ein Graf ohne Abenteuer bekommt ebenfalls das Kammergut
D = start('bauer');
climb(D, 5);
D.run(`s.cash=advMoney27(s,1e7);advBuyCounty27(advCounties27(s)[0].t.id);forceClose()`);
D.run('delete s.adv27;delete s.hist26.kammer27');
assert.ok(D.run('iRule26(s)'));
assert.ok(D.run('kammerEur27(s)') > 0, 'Normalmodus: Kammergut');
assert.ok(
  year(D).some((f) => /Kammergut/.test(f.label)),
  'Normalmodus: Kammergut im Jahr',
);
const nk = kid(D, 'm', 4);
assert.match(
  D.run(`role(s.family.find(p=>p.id==='${nk}'))`),
  /Erbgraf|Junggraf/,
  'Normalmodus: Titel des Kindes',
);

console.log('Grafenstand: alle Prüfungen bestanden');
