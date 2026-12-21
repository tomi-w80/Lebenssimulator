// Version 28 Etappe 1: Längeres Leben, Leibarzt und Kur (js/56-lebenserwartung.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const start = (D, year = null, age = 30) =>
  D.run(
    `eraSetupStart25=${year};eraStartChoice=${year};` +
      `s=newLife({name:'Test',country:'DE',city:'Berlin',cash:0,age:${age},gender:'m'});` +
      'eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()',
  );
// Jahre mit festem Zufall: keine neuen Krankheiten, keine Schwankung. Math wird mit dem Testgerät geteilt und
// danach zurückgesetzt.
const calmYear = (D) => {
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    year(D);
  } finally {
    Math.random = random;
  }
};
const year = (D) =>
  D.run(
    's.event=null;s.eventQueue=[];forceClose();yearAdvance(s,{events:false});s.event=null;s.eventQueue=[]',
  );

// --- 1. Sterblichkeit: kein Sprung mit 50, steigt sanft, Epoche und Gesundheit wirken ---
let D = dev();
start(D);
const m = (age, health, y) => D.run(`mortality28(${age},${health},${y})`);
assert.equal(m(40, 20, 2000), 0, 'unter 45 kein Altersrisiko');
assert.ok(m(51, 30, 1500) < 0.03, 'mit 51 kein hohes Risiko mehr');
assert.ok(m(70, 80, 2000) < m(80, 80, 2000) && m(80, 80, 2000) < m(90, 80, 2000), 'steigt mit dem Alter');
assert.ok(m(75, 30, 2000) > m(75, 90, 2000), 'schlechte Gesundheit erhöht das Risiko');
assert.ok(m(70, 70, 1500) > m(70, 70, 2020), 'früher gefährlicher');
assert.ok(
  D.run('mortality(70,70)') > 0 && D.run('mortality(70,70)') < 0.2,
  'mortality nutzt das neue Modell',
);

// --- 2. Erholung: ohne Beschwerden steigt die Gesundheit, abgeklungene Krankheiten geben Punkte zurück ---
D.run("s.health=60;s.conditions=[{id:'cold',name:'Erkältung',severity:10,until:s.age}]");
const h0 = D.run('s.health');
calmYear(D);
assert.ok(!D.run("s.conditions.some(c=>c.id==='cold')"), 'Krankheit klingt ab');
assert.ok(D.run('s.health') >= h0 + 6, 'abgeklungene Krankheit gibt Punkte zurück (+5) zusätzlich zur Erholung');

// Erholung: ohne Erholung bliebe die Gesundheit bei festem Zufall bei 50
{
  const R = dev();
  start(R);
  R.run('s.health=50;s.conditions=[]');
  for (let i = 0; i < 5; i++) calmYear(R);
  assert.ok(R.run('s.health') >= 58, 'natürliche Erholung: ' + R.run('s.health'));
}

// --- 3. Lebenserwartung (Spielwert) ---
D.run('s.health=90');
const good = D.run('lifeExpect28(s)');
D.run('s.health=30');
const bad = D.run('lifeExpect28(s)');
assert.ok(good > bad && good >= 75 && good <= 100, 'Lebenserwartung ' + good + '/' + bad);
D.run("go('activity','health')");
assert.match(D.run('healthPage()'), /Lebenserwartung[\s\S]*etwa \d+ Jahre/);
assert.match(D.run('healthPage()'), /Privatarzt einstellen/);

// --- 4. Leibarzt/Privatarzt: kostet jährlich, behandelt eine Beschwerde, geht ohne Geld ---
D.run('s.cash=price(s,100000)');
D.run('physicianToggle28()');
assert.ok(D.run('!!s.physician28'));
D.run("s.health=60;s.conditions=[{id:'stress',name:'Erschöpfung',severity:13,until:s.age+5}]");
D.run(
  'globalThis.__spent=[];const sp0=spend;spend=function(l,a,t){__spent.push(t);return sp0.apply(this,arguments)}',
);
calmYear(D);
assert.ok(D.run("__spent.includes('Privatarzt')"), 'Arzt kostet Geld');
assert.ok(!D.run("s.conditions.some(c=>c.id==='stress')"), 'Arzt behandelt die Beschwerde');
D.run('s.cash=0');
calmYear(D);
assert.ok(!D.run('!!s.physician28'), 'ohne Geld kein Arzt');

// --- 5. Kur: einmal im Jahr ---
D.run(
  "s.cash=price(s,100000);s.health=50;s.used={};s.conditions=[{id:'cold',name:'Erkältung',severity:8,until:s.age+3}]",
);
D.run('kur28()');
assert.ok(D.run('s.health') >= 60, 'Kur hilft');
assert.equal(D.run('s.conditions.length'), 0, 'Kur lindert die Beschwerde');
const afterKur = D.run('s.cash');
D.run('kur28()');
assert.equal(D.run('s.cash'), afterKur, 'nur einmal im Jahr');

// --- 6. Epochenbegriffe ---
D = dev();
start(D, 1500);
assert.equal(D.run('physLabel28(s)'), 'Leibarzt');
assert.equal(D.run('kurLabel28(s)'), 'Badereise');
assert.match(D.run('healthPage()'), /Leibarzt einstellen/);

// --- 7. Spielfiguren werden älter: 20 Leben ohne Zutun im Abenteuer, Ø mindestens 65 ---
const ages = [];
for (let i = 0; i < 20; i++) {
  const A = dev();
  A.run("advStart27('bauer','Jakob','','m');render();forceClose()");
  for (let k = 0; k < 110; k++) {
    if (!A.run('s.alive')) break;
    A.run('s.event=null;s.eventQueue=[];forceClose();yearAdvance(s,{events:true})');
  }
  ages.push(A.run('s.age'));
}
const avg = ages.reduce((a, b) => a + b, 0) / ages.length;
assert.ok(avg >= 65, 'durchschnittliches Sterbealter im Abenteuer: ' + avg);

console.log('Lebenserwartung: alle Prüfungen bestanden (Abenteuer Ø ' + Math.round(avg) + ' Jahre)');
