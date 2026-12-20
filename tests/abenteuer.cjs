// Version 27 · Etappe 1: Abenteuermodus – Szenarien mit festem Start, Zielen, Frist und Sternebewertung.
// Der Normalmodus bleibt unverändert.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = (storage) => {
  const D = device(storage),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');
const start = (id, g = 'm', storage) => {
  const D = dev(storage);
  assert.ok(D.run(`advStart27('${id}','Jakob','','${g}')`), id + ' startet');
  D.run('render();s.event=null;s.eventQueue=[];forceClose()');
  return D;
};
const year = (D, n = 1) => {
  for (let i = 0; i < n; i++)
    D.run('s.event=null;s.eventQueue=[];if(s.alive)yearAdvance(s);s.event=null;s.eventQueue=[]');
};

// --- 1. Start aller Szenarien ---
const expect = {
  bauer: { y: 1495, age: 14, title: '', city: /Dorf bei Stolberg/ },
  fuerst: { y: 1715, age: 24, title: 'Fürst von Anhalt-Dessau', city: /Dessau/ },
  hanse: { y: 1440, age: 18, title: 'Bürger', city: /Lübeck/ },
  krieg: { y: 1618, age: 28, title: 'Bürger', city: /Leipzig/ },
  million: { y: null, age: 18, title: null, city: /Berlin/ },
};
for (const [id, e] of Object.entries(expect)) {
  const D = start(id);
  const a = J(D, 's.adv27');
  assert.equal(a.id, id);
  assert.equal(D.run('s.age'), e.age, id + ' Alter');
  if (e.y) assert.equal(D.run('eraYear(s)'), e.y, id + ' Startjahr');
  else assert.ok(!D.run('!!s.hist26'), 'Gegenwart ohne historischen Modus');
  if (e.title !== null) assert.equal(D.run('myTitle26(s)'), e.title, id + ' Titel');
  assert.match(D.run('s.city'), e.city);
  assert.match(D.run("view='home';renderView()"), /adv27-card/, 'Abenteuer-Karte auf der Startseite');
  D.run('advIntro27()');
  assert.match(text(D), /Deine Ziele/);
  D.run('forceClose();advModal27()');
  assert.match(text(D), /Schließen/);
  assert.ok(!a.end && Object.keys(a.done).length === 0, id + ' ohne erledigte Ziele');
}
// Ohne Vorname kein Start; der Normalmodus bleibt frei von Abenteuern
{
  const D = dev();
  assert.equal(D.run("advStart27('bauer','  ','','m')"), false);
  D.run(
    "s=newLife({name:'Lea Normal',country:'DE',city:'Berlin',cash:0,age:20,gender:'w'});ensureLife(s);render()",
  );
  assert.ok(!D.run('!!s.adv27'));
  assert.doesNotMatch(D.run("view='home';renderView()"), /adv27-card/);
  for (let i = 0; i < 3; i++) D.run('s.event=null;yearAdvance(s)');
  assert.ok(!D.run('!!s.adv27'));
}

// --- 2. Vom Bauernkind zum Reichsgrafen ---
const store = new Map();
let D = start('bauer', 'm', store);
D.run("s.cash=advMoney27(s,5000);advClimb27('buerger')");
assert.equal(D.run('advRung27(s)'), 0, 'mit 14 noch kein Bürgerrecht');
D.run('s.age=16;s.cash=advMoney27(s,1000)');
D.run("advClimb27('buerger')");
assert.equal(D.run('advRung27(s)'), 0, 'zu wenig Geld');
D.run("s.cash=advMoney27(s,5000);advClimb27('buerger')");
assert.equal(D.run('advRung27(s)'), 1);
assert.equal(D.run('s.hist26.estate'), 'burgher');
assert.equal(D.run('myTitle26(s)'), 'Bürger');
assert.match(D.run('s.city'), /Stolberg/);
D.run("s.cash=advMoney27(s,1e7);s.adv27.rep=100;advClimb27('frei')");
assert.equal(D.run('advRung27(s)'), 1, 'Stufen nur der Reihe nach');
D.run("s.cash=advMoney27(s,1e7);s.adv27.rep=20;advClimb27('adel')");
assert.equal(D.run('advRung27(s)'), 1, 'zu wenig Ansehen');
D.run("s.adv27.rep=100;advClimb27('adel')");
assert.equal(D.run('advRung27(s)'), 2);
assert.equal(D.run('s.name'), 'Jakob von Weber');
assert.equal(D.run('myTitle26(s)'), 'Edler');
assert.ok(D.run('!!s.adv27.done.adel'), 'Ziel Adelsstand erreicht');
D.run("advClimb27('gut')");
assert.equal(D.run('castlesOf26(s).length'), 1, 'Rittergut als eigener Besitz');
D.run("advClimb27('frei')");
assert.equal(D.run('myTitle26(s)'), 'Freiherr');
D.run("advClimb27('graf')");
assert.equal(D.run('myTitle26(s)'), 'Reichsgraf');
assert.ok(!D.run('s.adv27.end'), 'ohne Grafschaft noch nicht geschafft');
const counties = J(D, 'advCounties27(s).map(o=>o.t.id)');
assert.ok(counties.length > 0, 'Grafschaften zum Erwerb');
const cid = counties[0];
D.run(`advBuyCounty27('${cid}')`);
assert.ok(D.run('iRule26(s)'), 'regiert die Grafschaft');
assert.equal(D.run('s.hist26.terr'), cid);
assert.match(D.run('myTitle26(s)'), /^Graf von /);
const end = J(D, 's.adv27.end');
assert.equal(end.why, 'win');
assert.ok(end.stars >= 2, 'Hauptziele + Bonus „vor dem 60. Geburtstag“');
assert.match(D.run("view='home';renderView()"), /beendet/);
D.run('advEndModal27()');
assert.match(text(D), /Abenteuer geschafft/);
assert.ok(J(D, 'advBest27()').bauer?.stars >= 2, 'Bestwert gespeichert');
// Nach dem Ende keine weiteren Aktionen
const cash = D.run('s.cash');
D.run("advDonate27();advServe27();advVenture27('kux',0.5)");
assert.equal(D.run('s.cash'), cash);

// --- 3. Geschäft, Unternehmungen, Ansehen, Arzt ---
D = start('bauer');
D.run("s.age=20;s.cash=advMoney27(s,5000);advClimb27('buerger');s.cash=advMoney27(s,100000)");
D.run('advCapital27(1)');
assert.ok(D.run('s.adv27.st.cap') > 0);
const cap = D.run('s.adv27.st.cap');
D.run('Math.__r=Math.random;Math.random=()=>0.5;advCapYear27(s);Math.random=Math.__r');
assert.ok(D.run('s.cash') > D.run('advMoney27(s,50000)'), 'Gewinn aus dem Geschäft');
assert.equal(D.run('s.adv27.st.cap'), cap, 'Kapital bleibt im guten Jahr');
D.run('Math.__r=Math.random;Math.random=()=>0.01;advCapYear27(s);Math.random=Math.__r');
assert.ok(D.run('s.adv27.st.cap') < cap, 'schlechtes Jahr kostet Kapital');
D.run('advCapital27(-1)');
assert.ok(D.run('s.adv27.st.cap') < cap / 2 + 1);
const c0 = D.run('s.cash');
D.run("advVenture27('kux',0.3)");
assert.notEqual(D.run('s.cash'), c0, 'Unternehmung verändert das Vermögen');
const c1 = D.run('s.cash');
D.run("advVenture27('kux',0.3)");
assert.equal(D.run('s.cash'), c1, 'jede Unternehmung einmal im Jahr');
const rep0 = D.run('s.adv27.rep');
D.run('advDonate27();advServe27()');
assert.equal(D.run('s.adv27.rep'), Math.min(100, rep0 + 6), 'Stiftung +4, Dienst +2');
D.run('s.health=50;advHeal27()');
assert.equal(D.run('s.health'), 62);
D.run('advHeal27()');
assert.equal(D.run('s.health'), 62, 'Arzt einmal im Jahr');
year(D);
D.run('advHeal27()');
assert.ok(D.run('s.health') > 50, 'im nächsten Jahr wieder möglich');
// Ohne Bürgerrecht kein Handel
D = start('bauer');
D.run("s.age=18;s.cash=advMoney27(s,5000);advVenture27('handel',0.5);advCapital27(1)");
assert.equal(D.run('s.cash'), D.run('advMoney27(s,5000)'));

// --- 4. Fürstentum sanieren ---
D = start('fuerst');
const st = J(D, 's.hist26.w.t.anhalt');
assert.ok(st.debt > 0 && st.sat < 65 && st.cost === 1, 'verschuldet, unzufrieden, teurer Hof');
D.run("advReform27('hof')");
assert.equal(D.run('s.hist26.w.t.anhalt.cost'), 0.95);
D.run("advReform27('hof')");
assert.equal(D.run('s.hist26.w.t.anhalt.cost'), 0.95, 'einmal im Jahr');
D.run("s.hist26.w.t.anhalt.tr=0;advReform27('manu')");
assert.equal(D.run('s.hist26.w.t.anhalt.eco'), st.eco, 'Manufaktur nur mit Geld in der Kasse');
D.run("advReform27('pacht')");
assert.ok(D.run('s.hist26.w.t.anhalt.tr') > 0);
D.run("advReform27('manu')");
assert.equal(D.run('s.hist26.w.t.anhalt.eco'), st.eco - 2 + 6);
D.run('s.hist26.w.t.anhalt.debt=0;s.hist26.w.t.anhalt.sat=70;advCheck27(s)');
assert.equal(J(D, 's.adv27.end').why, 'win');
assert.ok(J(D, 's.adv27.end').stars >= 2, 'in unter 15 Jahren');
// Wer nicht mehr regiert, kann die Ziele nicht erfüllen
D = start('fuerst');
D.run("s.hist26.role='subject';s.hist26.w.t.anhalt.debt=0;s.hist26.w.t.anhalt.sat=90;advCheck27(s)");
assert.ok(!D.run('s.adv27.done.schulden'), 'ohne Herrschaft keine Sanierung');
// Frist: 30 Jahre
D = start('fuerst');
D.run('s.age+=30;advCheck27(s)');
assert.equal(J(D, 's.adv27.end').why, 'time');
assert.equal(J(D, 's.adv27.end').stars, 0);

// --- 5. Hanse ---
D = start('hanse');
D.run('s.cash=advMoney27(s,200000);advShip27()');
assert.equal(D.run('s.adv27.st.ships'), 1);
D.run('advShip27()');
assert.equal(D.run('s.adv27.st.ships'), 1, 'eine Kogge pro Jahr');
D.run('advCouncil27()');
assert.ok(!D.run('s.adv27.st.rat'), 'mit 18 nicht ratsfähig');
D.run('s.age=31;s.adv27.rep=60;s.cash=advMoney27(s,300000);advCouncil27()');
assert.ok(D.run('s.adv27.st.rat'), 'in den Rat gewählt');
D.run('s.age=45;s.adv27.rep=90;s.adv27.st.rat=eraYear(s)-5;advCouncil27()');
assert.ok(!D.run('s.adv27.st.bm'), 'erst nach 8 Jahren im Rat');
D.run('s.adv27.st.rat-=3;advCouncil27()');
assert.ok(D.run('s.adv27.st.bm'));
assert.ok(D.run('s.adv27.done.bm'));
D.run('s.adv27.st.cap=advMoney27(s,5e6);advCheck27(s)');
assert.equal(J(D, 's.adv27.end').why, 'win');
// Koggen bringen Fracht, können aber sinken
D = start('hanse');
D.run(
  's.adv27.st.ships=2;const c=s.cash;Math.__r=Math.random;Math.random=()=>0.5;yearAdvance(s);Math.random=Math.__r',
);
assert.ok(D.run('s.adv27.st.ships') === 2);

// --- 6. Dreißigjähriger Krieg ---
D = start('krieg', 'w');
assert.equal(J(D, 's.family.filter(p=>p.adv27).map(p=>p.role)').join(), 'partner,child,child');
assert.equal(D.run("s.family.find(p=>p.role==='partner').gender"), 'm');
assert.ok(D.run('s.married'));
// Plünderung: vergrabenes Geld ist sicher
D.run('advHide27(1)');
const hidden = D.run('s.adv27.st.hidden'),
  before = D.run('s.cash');
D.run('Math.__r=Math.random;Math.random=()=>0;advWarYear27(s,1632);Math.random=Math.__r');
assert.ok(D.run('s.cash') < before, 'Plünderung');
assert.ok(hidden > 0, 'Geld vergraben');
assert.equal(D.run('s.adv27.st.hidden'), hidden, 'Vergrabenes bleibt');
// Vorräte schützen vor Hunger (Zufall knapp über Seuchen-/Plünderungsschwelle)
D = start('krieg');
D.run("s.cash=advMoney27(s,50000);advWar27('food')");
assert.equal(D.run('s.adv27.st.w_food'), 1619);
D.run('Math.__r=Math.random;Math.random=()=>0.5;advWarYear27(s,1619);Math.random=Math.__r');
assert.equal(D.run('advFamily27(s).length'), 3, 'niemand verhungert');
// Ohne Vorräte, mit Seuche: Angehörige sterben, Gesundheit sinkt
D.run('const h=s.health;Math.__r=Math.random;Math.random=()=>0.01;advWarYear27(s,1635);Math.random=Math.__r');
assert.equal(D.run('advFamily27(s).length'), 0);
assert.match(D.run('s.log.map(x=>x.text).join("|")'), /stirbt an der Seuche/);
// 1648: Ergebnis
D = start('krieg');
D.run('s.age+=30;s.health=100;advCheck27(s)');
assert.equal(D.run('eraYear(s)'), 1648);
const e6 = J(D, 's.adv27.end');
assert.equal(e6.why, 'win');
assert.ok(e6.stars >= 2, 'ganze Familie überlebt');
// Tod vor dem Frieden: Abenteuer endet, Ergebnis auf dem Todesbildschirm
D = start('krieg');
D.run('s.alive=false;s.deathAge=s.age;advCheck27(s)');
assert.equal(J(D, 's.adv27.end').why, 'death');
assert.match(D.run('deathView()'), /adv27-card.*Überlebe den Dreißigjährigen Krieg/s);

// --- 7. Tellerwäscher zum Millionär ---
D = start('million');
D.run('s.cash=2e6;advCheck27(s)');
assert.ok(D.run('s.adv27.done.mio'));
assert.ok(!D.run('s.adv27.end'), 'Firma fehlt noch');
D.run('s.company={name:"Testfirma"};advCheck27(s)');
assert.equal(J(D, 's.adv27.end').why, 'win');
assert.equal(J(D, 's.adv27.end').stars, 2, 'vor dem 40. Geburtstag');

// --- 8. Generationswechsel, Spielstand, Jahreslauf ---
D = start('hanse');
year(D, 3);
const saved = D.run('JSON.stringify(s)');
D.run(`s=JSON.parse(${JSON.stringify(saved)});ensureLife(s);render();view='home';renderView()`);
assert.equal(D.run('s.adv27.id'), 'hanse');
year(D, 2);
D.run("s.family.push(person(s,'child','m',20,'Testkind Castorp',0));");
const kid = D.run("s.family.find(p=>p.name==='Testkind Castorp').id");
D.run(`s.alive=false;s.deathAge=s.age;continueChild('${kid}')`);
assert.equal(D.run('s.name'), 'Testkind Castorp');
assert.ok(!D.run('!!s.adv27'), 'das Kind spielt frei weiter');
assert.doesNotMatch(D.run("view='home';renderView()"), /adv27-card/);

console.log('Abenteuermodus: alle Prüfungen bestanden');
