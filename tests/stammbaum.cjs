// Version 29.3: Stammbaum über alle Generationen (js/68-stammbaum.js) – Familienbuch mit Geburts- und Sterbejahren,
// Ehepartnern, Kindern, Geschwistern, Schwiegerkindern, Enkeln und der Linie der Thronfolger.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const store = new Map();
const D = device(store),
  run = D.run;
D.run = (code) => run('{' + code + '\n}');
const J = (code) => {
  const v = D.run('JSON.stringify(' + code + ')');
  return v === undefined ? undefined : JSON.parse(v);
};
const quiet = () => D.run('s.event=null;s.eventQueue=[];forceClose()');
const years = (n) => {
  for (let i = 0; i < n; i++) D.run('s.event=null;s.eventQueue=[];if(s.alive)yearAdvance(s)');
  quiet();
};
const rec = (name) => J(`Object.values(s.tree293.p).find(r=>r.n===${JSON.stringify(name)})`);
// Personen über ihre ID suchen (Namen können sich in zufälligen Familien wiederholen)
const kid = (id) => D.run(`treeKey293(s.tree293, ${JSON.stringify(id)})`);
const byId = (id) => J(`s.tree293.p[treeKey293(s.tree293, ${JSON.stringify(id)})]`);
const ids = (role) => J(`s.family.filter(p=>p.role==='${role}').map(p=>p.id)`);
// Feste Zufallsfolge, damit niemand zufällig zu früh stirbt
const seed = Number(process.argv[3] || 7);
D.run(`Math.random=(()=>{let x=${seed};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);

// --- Start: König von Böhmen, 1481 geboren ---
D.run(
  `histCreating26={birth:1481,estate:'ruler',terr:'bohemia',house:'Warnecke'};s=newLife({name:'Karl von Warnecke',country:'DE',city:'Prag',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);`,
);
quiet();
assert.equal(D.run('eraYear(s)'), 1511);
D.run(`
  const add=(role,g,age,name,extra)=>{const p=person(s,role,g,age,name);Object.assign(p,extra||{});s.family.push(p);return p};
  const w=add('partner','w',28,'Anna von Sachsen',{id:'anna'});s.partner=w.id;s.married=true;
  add('child','m',6,'Philipp von Warnecke',{coParent:w.id,id:'philipp'});
  add('child','w',4,'Magdalena von Warnecke',{coParent:w.id,id:'magda'});
`);
years(1);
const first = J('s.tree293');
assert.ok(first && first.p['self:1'], 'Familienbuch angelegt');
assert.equal(first.p['self:1'].b, 1481, 'Geburtsjahr des Spielers');
assert.equal(first.p['self:1'].d, null, 'lebt noch');
assert.ok(byId('anna').sp.includes('self:1'), 'Ehefrau verbunden');
assert.deepEqual([...byId('philipp').par].sort(), ['anna', 'self:1'], 'Kind von Karl und Anna');
// Geschwister haben dieselben Eltern
const parentsOfMe = [...first.p['self:1'].par].sort();
assert.equal(parentsOfMe.length, 2, 'Vater und Mutter');
for (const sid of ids('sibling'))
  assert.deepEqual([...byId(sid).par].sort(), parentsOfMe, 'Geschwister teilen die Eltern');
// Großeltern paarweise verheiratet und Eltern eines Elternteils
const gd = ids('gdad'),
  gm = ids('gmom');
assert.ok(gd.length && gm.length, 'Großeltern vorhanden');
assert.ok(byId(gd[0]).sp.includes(kid(gm[0])), 'Großeltern sind verheiratet');
assert.ok(byId(ids('father')[0]).par.includes(kid(gd[0])), 'Opa ist Vater des Vaters');
if (gd[1]) assert.ok(byId(ids('mother')[0]).par.includes(kid(gd[1])), 'zweiter Opa ist Vater der Mutter');

// --- Philipp heiratet, bekommt ein Kind; Magdalena heiratet ---
years(20);
assert.ok(D.run("s.family.find(p=>p.id==='philipp').alive"), 'Philipp lebt');
D.run(`
  const ph=s.family.find(p=>p.id==='philipp'), ma=s.family.find(p=>p.id==='magda');
  if(!s.family.some(p=>p.role==='inlaw'&&p.spouseOf20==='philipp')){const st=person(s,'inlaw','w',ph.age-1,'Ludmila von Böhmen');st.spouseOf20='philipp';st.id='ludmila';s.family.push(st);ph.marriage20={spouseId:'ludmila'};}
  if(!s.family.some(p=>p.role==='inlaw'&&p.spouseOf20==='magda')){const sm=person(s,'inlaw','m',ma.age+2,'Otto Fischer');sm.spouseOf20='magda';s.family.push(sm);}
  const sp=s.family.find(p=>p.role==='inlaw'&&p.spouseOf20==='philipp');
  for(const k of s.family.filter(p=>p.role==='grandchild'&&(p.parent==='philipp'||p.parent20==='philipp')))k.age=Math.min(k.age,0);
  const e=person(s,'grandchild','m',1,'Georg von Warnecke');e.parent='philipp';e.coParent=sp.id;e.id='georg';s.family.push(e);
`);
years(1);
const philSpId = J("s.family.find(p=>p.role==='inlaw'&&p.spouseOf20==='philipp').id"),
  philSp = J(`s.family.find(p=>p.id==='${philSpId}').name`);
assert.ok(byId('philipp').sp.includes(kid(philSpId)), 'Schwiegertochter mit Philipp verheiratet');
assert.ok(byId('georg').par.includes('philipp'), 'Enkel hängt an Philipp');
assert.ok(byId('georg').par.includes(kid(philSpId)), 'Enkel hängt an der Schwiegertochter');
const magSpId = J("s.family.find(p=>p.role==='inlaw'&&p.spouseOf20==='magda').id");
assert.ok(byId(magSpId).sp.includes('magda'), 'Schwiegersohn mit Magdalena verheiratet');
// Verstorbene Verwandte haben ein Sterbejahr: Geburtsjahr + Sterbealter
const dead = J(
  "s.family.filter(p=>!p.alive&&['gdad','gmom','father','mother','sibling'].includes(p.role)).map(p=>({id:p.id,da:p.deathAge??p.age}))",
);
assert.ok(dead.length > 0, 'nach 21 Jahren ist jemand gestorben');
for (const d of dead) {
  const r = byId(d.id);
  assert.ok(Number.isFinite(r.d), 'Sterbejahr bei ' + r.n);
  assert.equal(r.d - r.b, d.da, 'Sterbealter passt bei ' + r.n);
}
assert.equal(
  D.run('s.tree293.cur'),
  D.run('treeKey293(s.tree293, treeHeir293(s).id)'),
  'Thronfolger eingetragen',
);
assert.equal(D.run('s.tree293.cur'), 'philipp', 'Philipp (ältester Sohn) ist Thronfolger');

// --- Tod des Königs: Philipp übernimmt ---
const deathYear = D.run('eraYear(s)');
D.run("s.alive=false;continueChild('philipp')");
quiet();
assert.equal(D.run('s.generation'), 2);
let t = J('s.tree293');
assert.ok(!t.p.philipp, 'Philipp wurde zu self:2');
assert.equal(kid('philipp'), 'self:2', 'alte ID zeigt auf self:2');
assert.equal(t.p['self:2'].n, 'Philipp von Warnecke');
assert.equal(t.p['self:2'].b, 1505, 'Geburtsjahr Philipp');
assert.ok(t.p['self:2'].par.includes('self:1'), 'Philipp ist Kind von Karl');
assert.ok(t.p['self:2'].par.includes('anna'), 'Philipp ist Kind von Anna');
assert.equal(t.p['self:1'].d, deathYear, 'Sterbejahr des Vaters');
assert.equal(t.p['self:1'].b + '–' + t.p['self:1'].d, '1481–' + deathYear);
assert.ok(byId('magda'), 'Schwester bleibt im Stammbaum');
assert.ok(byId('anna'), 'Mutter bleibt im Stammbaum');
assert.ok(t.p['self:2'].sp.includes(kid(philSpId)), 'Ehefrau nach dem Wechsel noch verbunden');
// Jede gespielte Person nur einmal
assert.equal(J('Object.values(s.tree293.p).filter(r=>r.me).length'), 2, 'jede gespielte Person nur einmal');
assert.equal(J("Object.values(s.tree293.p).filter(r=>r.n==='Karl von Warnecke'&&r.b===1481).length"), 1);
assert.equal(D.run('s.tree293.cur'), D.run('treeKey293(s.tree293, treeHeir293(s).id)'), 'neuer Thronfolger');
assert.equal(D.run('s.tree293.cur'), 'georg', 'Georg ist neuer Thronfolger');

// --- Noch ein Wechsel: Georg wird König ---
years(30);
D.run("s.alive=false;continueChild('georg')");
quiet();
years(2);
t = J('s.tree293');
assert.equal(D.run('s.generation'), 3);
assert.equal(t.p['self:3'].n, 'Georg von Warnecke');
assert.ok(t.p['self:3'].par.includes('self:2'));
assert.ok(t.p['self:2'].d > t.p['self:2'].b, 'Sterbejahr Philipp');
assert.ok(rec('Karl von Warnecke'), 'Urgroßvater bleibt erhalten');

// --- Ansicht ---
D.run('go("family","tree");render()');
const html = D.run('familyTree25()');
assert.match(html, /Linie der Thronfolger/);
assert.match(html, /1481–\d{4}/, 'Lebensdaten Karl wie „1481–1536“');
assert.match(html, /1\. Generation/);
assert.match(html, /2\. Generation/);
assert.match(html, /3\. Generation/);
assert.match(html, /Kinder von Karl ⚭ Anna/);
assert.match(html, /Magdalena von Warnecke/);
assert.match(html, new RegExp('⚭ ' + philSp), 'Ehepartner neben der Person');
assert.match(html, /Kronprinz unter Karl · folgt \d{4}/, 'Nachfolge in der Linie');
assert.match(html, /tree293-card me/, 'eigene Karte hervorgehoben');
// Die Linie ist in der richtigen Reihenfolge
const line = html.slice(
  html.indexOf('tree293-line'),
  html.indexOf('</section>', html.indexOf('tree293-line')),
);
assert.ok(
  line.indexOf('Karl von Warnecke') < line.indexOf('Philipp von Warnecke') &&
    line.indexOf('Philipp von Warnecke') < line.indexOf('Georg von Warnecke'),
  'Reihenfolge der Thronfolger',
);
// Jede Person erscheint als Karte oder als Ehepartner
for (const n of J('Object.values(s.tree293.p).map(r=>r.n)'))
  assert.ok(html.includes(n.replace(/&/g, '&amp;')), 'im Stammbaum: ' + n);

// --- Speichern und Laden ---
D.run('save()');
const D2 = device(store);
assert.equal(D2.run('s.name'), 'Georg von Warnecke', 'Spielstand geladen');
assert.equal(
  D2.run('Object.keys(s.tree293.p).length'),
  D.run('Object.keys(s.tree293.p).length'),
  'gespeichert',
);

// --- Alter Spielstand ohne Familienbuch: aus der Ahnenliste nachbauen ---
const O = device(new Map());
O.run(`s=newLife({name:'Lena Neu',country:'DE',city:'Berlin',cash:0,age:30,gender:'w'});ensureLife(s);s.event=null;s.eventQueue=[];forceClose();
  delete s.tree293;s.generation=3;
  s.dynasty=[{name:'Otto Alt',generation:1,age:70,estate:0,year:1950,ruler:true,title:'König von Testland'},{name:'Eva Mitte',generation:2,age:60,estate:0,year:1990}];`);
const ot = JSON.parse(O.run('JSON.stringify(treeSync293(s))'));
assert.equal(ot.p['self:1'].b + '–' + ot.p['self:1'].d, '1880–1950');
assert.ok(ot.p['self:2'].par.includes('self:1'));
assert.ok(ot.p['self:3'].par.includes('self:2'), 'heutige Person hängt an der Ahnenliste');
const oh = O.run('familyTree25()');
assert.match(oh, /Otto Alt/);
assert.match(oh, /1930–1990/);
// Zweimal synchronisieren ändert nichts
const again = JSON.parse(O.run('JSON.stringify(treeSync293(s))'));
assert.deepEqual(again.p['self:1'], ot.p['self:1']);
assert.equal(Object.keys(again.p).length, Object.keys(ot.p).length, 'keine doppelten Einträge');

// --- Knopf im Dynastie-Fenster öffnet den Stammbaum ---
O.run('openTree293()');
assert.equal(O.run('view'), 'family');
assert.equal(O.run('tab'), 'tree');

console.log('Stammbaum: alle Prüfungen bestanden');
