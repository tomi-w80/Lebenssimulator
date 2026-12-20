// Version 27.3/27.4: Länder durch Heirat vereinen (js/53-landesvereinigung.js) – Abenteuer und Normalmodus; gemeinsamer Titel
// nach dem ranghöchsten Land, gemeinsame Staatskasse, Kammergut aus allen Ländern, Titel der Kinder.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const year = (D) =>
  D.run(
    's.event=null;s.eventQueue=[];s.health=100;yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[]',
  );
// Graf mit eigener Grafschaft im Abenteuer
const count = (g = 'm') => {
  const D = dev();
  assert.ok(D.run(`advStart27('bauer','Jakob','','${g}')`));
  D.run('render();s.event=null;s.eventQueue=[];forceClose()');
  D.run('s.age=30;s.adv27.rep=100;s.cash=advMoney27(s,1e7)');
  for (const k of ['buerger', 'adel', 'gut', 'frei', 'graf']) D.run(`advClimb27('${k}')`);
  D.run(`advBuyCounty27(advCounties27(s)[0].t.id);forceClose()`);
  assert.ok(D.run('iRule26(s)'));
  return D;
};
// Eine heiratsfähige Tochter in einem bestimmten Land anlegen (feste Testfigur und Beziehung, unabhängig vom Zufall)
const bride = (D, tid, age = 29, g = 'w') =>
  D.run(
    `(()=>{const st=s.hist26.w.t['${tid}'];const y=eraYear(s);st.r={n:'Karl',g:'m',b:y-57,h:'Testhaus',k:[]};st.rel=40;delete st.r.me;delete st.r.fam;st.r.k.push({n:'Agnes',g:'${g}',b:y-${age}});return 'k:${tid}:0'})()`,
  );
const find = (D, cond) =>
  D.run(
    `(()=>{const y=histYear26(s);return Object.keys(s.hist26.w.t).find(id=>{const t=terrAt26(id,y);return t&&${cond}&&id!==s.hist26.terr&&hereditary26(t)&&!isElector26(id,y)})})()`,
  );

// --- 1. Vereinigung mit einem Herzogtum (Tochter des Herzogs) ---
let D = count();
const home = D.run('myTerr26(s)').n,
  homeShort = D.run('shortName26(myTerr26(s).n)');
const duchy = find(D, "t.t==='duchy'");
assert.ok(duchy, 'ein Herzogtum zum Testen');
const dShort = D.run(`shortName26(terrAt26('${duchy}',histYear26(s)).n)`);
const key = bride(D, duchy, 29);
const c = `matchByKey26(s,'${key}')`;
assert.ok(D.run(`!!${c}`), 'Herzogstochter steht auf der Heiratsliste');
assert.ok(D.run(`unionOk27(s,${c})`), 'Vereinigung möglich');
let m = J(D, `matchCheck26(s,${c})`);
assert.ok(m.union27, 'Prüfung kündigt die Vereinigung an');
assert.ok(m.checks.some(([a]) => a === 'Vereinigung'));
D.run(`matchModal26('${key}')`);
assert.match(D.dialog(), /wird mit deinem Land vereint/);
D.run('forceClose()');
// Kassen vor der Hochzeit
D.run(`s.hist26.w.t['${duchy}'].tr=50000;s.hist26.w.t['${duchy}'].debt=8000`);
const tr0 = D.run('s.hist26.w.t[s.hist26.terr].tr'),
  debt0 = D.run('s.hist26.w.t[s.hist26.terr].debt||0');
D.run(`proposeMatch26('${key}',true)`);
assert.ok(D.run('s.married'), 'verheiratet');
assert.ok(D.run(`s.hist26.w.t['${duchy}'].r.me`), 'Herzogtum gehört jetzt dem Paar');
assert.deepEqual(J(D, 's.hist26.united27'), [duchy]);
assert.ok(J(D, 'myLands26(s)').includes(duchy));
// Gemeinsamer Titel nach dem ranghöchsten Land
assert.equal(D.run('myTitle26(s)'), 'Herzog von ' + dShort + ' und ' + homeShort);
assert.match(D.run('role(currentPartner(s))'), new RegExp('Herzogin von ' + dShort + ' und ' + homeShort));
// Gemeinsame Staatskasse
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), tr0 + 50000, 'Kassen zusammengelegt');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].debt||0'), debt0 + 8000, 'Schulden zusammengelegt');
assert.equal(D.run(`s.hist26.w.t['${duchy}'].tr`), 0);
assert.ok(D.run(`s.hist26.chron.some(e=>/überlässt .* dem Brautpaar/.test(e.t))`), 'Chronik: Übergabe');
// Kammergut aus beiden Ländern
const both = D.run(
  `[s.hist26.terr,'${duchy}'].reduce((n,id)=>n+Math.round(terrIncome26(s.hist26.w.t[id],terrAt26(id,histYear26(s)),eraYear(s))*0.25),0)`,
);
assert.equal(D.run('kammerEur27(s)'), both, 'Kammergut beider Länder');
let x = J(D, 'incomeParts27(s)');
assert.ok(x.own.some((r) => r.n === 'Kammergut · vereinte Länder'));
assert.ok(x.own.some((r) => r.n === 'Zivilliste · vereinte Länder'));
// Jahr: Kasse bleibt gemeinsam
year(D);
assert.equal(
  D.run(`s.hist26.w.t['${duchy}'].tr`),
  0,
  'Kasse des Herzogtums fließt jedes Jahr in die gemeinsame',
);
assert.ok(D.run(`s.hist26.w.t['${duchy}'].r.me`), 'bleibt vereint');
assert.ok(
  D.run('s.log.some(e=>/Kammergut der vereinten Länder/.test(e.text))'),
  'Kammergut beider Länder gebucht',
);
// Herrschafts-Ansicht
D.run('myRealmModal26()');
assert.match(D.dialog(), /Vereinte Länder/);
assert.match(D.dialog(), /Einnahmen aller Länder/);
D.run('forceClose()');
// Kinder: Titel des Herzogtums
const kid = (g, age) =>
  D.run(`(()=>{const p=person(s,'child','${g}',${age});s.family.push(p);return p.id})()`);
const k1 = kid('m', 5),
  k2 = kid('m', 3),
  k3 = kid('w', 2);
const by = ' von ' + dShort + ' und ' + homeShort;
const heirT = D.run(`typeOf26(terrAt26('${duchy}',histYear26(s))).heir[0]`),
  kidM = D.run(`typeOf26(terrAt26('${duchy}',histYear26(s))).kid[0]`),
  kidW = D.run(`typeOf26(terrAt26('${duchy}',histYear26(s))).kid[1]`);
assert.equal(D.run(`role(s.family.find(p=>p.id==='${k1}'))`), 'Sohn · ' + heirT + by);
assert.equal(D.run(`role(s.family.find(p=>p.id==='${k2}'))`), 'Sohn · ' + kidM + by);
assert.equal(D.run(`role(s.family.find(p=>p.id==='${k3}'))`), 'Tochter · ' + kidW + by);
// Nächste Generation erbt beide Länder
D.run(`s.family.find(p=>p.id==='${k1}').age=30;s.alive=false;continueChild('${k1}')`);
assert.ok(J(D, 'myLands26(s)').includes(duchy), 'Erbe regiert auch das Herzogtum');
assert.match(D.run('myTitle26(s)'), new RegExp('^Herzog von ' + dShort + ' und '));

// --- 2. Gleich große Grafschaft wird vereint, Kurfürstentum nicht ---
D = count();
D.run(`s.hist26.terr`);
const small = find(D, "t.t==='county'");
const sk = bride(D, small, 28);
assert.ok(D.run(`unionOk27(s,matchByKey26(s,'${sk}'))`), 'gleich großes Land (Grafschaft) wird vereint');
// Kurfürstentum ist ausgenommen
const elector = D.run(
  "(()=>{const y=histYear26(s);return Object.keys(s.hist26.w.t).find(id=>isElector26(id,y)&&terrAt26(id,y)&&terrAt26(id,y).t!=='archbishopric')})()",
);
if (elector) {
  const ek = bride(D, elector, 28);
  assert.ok(!D.run(`unionOk27(s,matchByKey26(s,'${ek}'))`), 'Kurfürstentum wird nicht vereint');
}

// --- 3. Ältere Töchter (bis 8 Jahre älter) stehen im Abenteuer auf der Liste ---
D = count();
D.run('s.age=40');
const d2 = find(D, "t.t==='duchy'");
const old = bride(D, d2, 45);
assert.ok(D.run(`!!matchByKey26(s,'${old}')`), '45-jährige Tochter bei 40-jährigem Grafen');
const tooOld = bride(D, d2, 49);
assert.ok(!D.run(`!!matchByKey26(s,'${tooOld}')`), 'mehr als 8 Jahre älter: nicht auf der Liste');

// --- 4. Spielerin heiratet den Sohn eines Herzogs ---
D = count('w');
const d3 = find(D, "t.t==='duchy'");
const groom = bride(D, d3, 30, 'm');
D.run(`proposeMatch26('${groom}',true)`);
assert.ok(D.run(`s.hist26.w.t['${d3}'].r.me`));
assert.match(D.run('myTitle26(s)'), /^Herzogin von /);

// --- 4b. Heiratsbündnis eines Kindes mit dem Haus eines Erzherzogs/Herzogs vereint ebenfalls ---
D = count();
const target = find(D, "['archduchy','duchy'].includes(t.t)");
D.run(
  `(()=>{const st=s.hist26.w.t['${target}'];const y=eraYear(s);st.r={n:'Max',g:'m',b:y-55,h:'Testhaus',k:[{n:'Maria',g:'w',b:y-22}]};st.rel=50})()`,
);
const son = D.run("(()=>{const p=person(s,'child','m',24);s.family.push(p);return p.id})()");
const tShort = D.run(`shortName26(terrAt26('${target}',histYear26(s)).n)`);
D.run(`terrModal26('${target}')`);
assert.match(D.dialog(), /Ein Heiratsbündnis mit diesem Haus vereint das Land/, 'Hinweis in der Diplomatie');
D.run('forceClose()');
D.run(`diplomacy26('${target}','marriage')`);
assert.ok(D.run(`!!s.family.find(p=>p.id==='${son}').married26`), 'Sohn ist verheiratet');
assert.ok(D.run(`s.hist26.w.t['${target}'].r.me`), 'Land gehört jetzt der Familie');
assert.ok(J(D, 's.hist26.united27').includes(target));
assert.match(D.run('myTitle26(s)'), new RegExp(' von ' + tShort + ' und '));
assert.ok(D.run(`s.hist26.chron.some(e=>/Max .* überlässt/.test(e.t))`), 'Chronik: Übergabe');
// Normalmodus (ab 27.4): Heiratsbündnis vereint ebenfalls
D = count();
const t2 = find(D, "t.t==='duchy'");
D.run(
  `(()=>{const st=s.hist26.w.t['${t2}'];const y=eraYear(s);st.r={n:'Max',g:'m',b:y-55,h:'Testhaus',k:[{n:'Maria',g:'w',b:y-22}]};st.rel=50})()`,
);
D.run("s.family.push(person(s,'child','m',24));delete s.adv27;delete s.hist26.kammer27");
D.run(`diplomacy26('${t2}','marriage')`);
assert.ok(D.run(`s.hist26.w.t['${t2}'].r.me`), 'Normalmodus: Bündnis vereint die Länder');
assert.ok(
  D.run(`s.hist26.chron.some(e=>/Vereinigung durch Heirat.*Fiktiver Spielverlauf/.test(e.t))`),
  'Chronik: fiktiv',
);

// --- 5. Normalmodus (ab 27.4): Heirat vereint ebenfalls ---
D = count();
const nd = find(D, "t.t==='duchy'");
const nk = bride(D, nd, 29);
D.run('delete s.adv27;delete s.hist26.kammer27');
const nc = `({key:'${nk}',tid:'${nd}',n:'Agnes',g:'w',b:eraYear(s)-29,h:'Testhaus',rank:terrRank26('${nd}',histYear26(s))-6})`;
assert.ok(D.run(`unionOk27(s,${nc})`), 'Normalmodus: Vereinigung möglich');
assert.ok(J(D, `matchCheck26(s,${nc})`).union27, 'Normalmodus: Hinweis');
assert.ok(!/Abenteuer/.test(J(D, `matchCheck26(s,${nc})`).checks.find(([a]) => a === 'Vereinigung')[1]));
D.run(`(()=>{const c=${nc};marryMatch26(s,c,matchCheck26(s,c),0)})()`);
assert.ok(D.run('s.married'), 'Hochzeit fand statt');
assert.ok(D.run(`s.hist26.w.t['${nd}'].r.me`), 'Normalmodus: Land gehört jetzt dem Brautpaar');
assert.ok(J(D, 's.hist26.united27||[]').includes(nd));

console.log('Landesvereinigung: alle Prüfungen bestanden');
