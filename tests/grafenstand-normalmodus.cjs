// Version 27.4: Das Grafen-System gilt auch im historischen Normalmodus (js/51-grafenstand.js,
// js/53-landesvereinigung.js): Kammergut für regierende Grafen bis Erzherzöge, Titel der Kinder,
// Einkünfte aus dem Gut für den Landadel und Länder vereinen durch Heirat. Könige, Erben ohne
// Regierung und Bürger bleiben, wie sie waren.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const hist = (cfg, life = {}) => {
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify(cfg)};` +
      `s=newLife(${JSON.stringify({ name: 'Albrecht', country: 'DE', city: 'X', cash: 0, age: 30, gender: 'm', ...life })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()`,
  );
  assert.ok(!D.run('!!s.adv27'), 'Normalmodus');
  D.run('s.cash=price(s,5e6)'); // Hochzeiten kosten Geld – das Startvermögen ist zufällig
  return D;
};
const year = (D) =>
  J(
    D,
    '(()=>{s.event=null;s.eventQueue=[];s.health=100;yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[];return s.yearFinance||[]})()',
  );
const kid = (D, g, age) =>
  D.run(`(()=>{const p=person(s,'child','${g}',${age});s.family.push(p);return p.id})()`);
const roleOf = (D, id) => D.run(`role(s.family.find(p=>p.id==='${id}'))`);
// Feste Testfigur: Herrscher mit heiratsfähigem Kind in einem Land
const bride = (D, tid, age = 29, g = 'w') =>
  D.run(
    `(()=>{const st=s.hist26.w.t['${tid}'];const y=eraYear(s);st.r={n:'Karl',g:'m',b:y-57,h:'Testhaus',k:[]};st.rel=40;st.r.k.push({n:'Agnes',g:'${g}',b:y-${age}});return 'k:${tid}:0'})()`,
  );

// --- 1. Regierender Herzog (Bayern 1500): Kammergut, Titel der Kinder, Einkommensübersicht ---
let D = hist({ birth: 1470, estate: 'ruler', terr: 'bavaria', house: 'Wittelsbacher' });
assert.ok(D.run('iRule26(s)'));
assert.ok(D.run('kammerEur27(s)') > 0, 'Herzog: Kammergut');
assert.ok(
  year(D).some((f) => /Kammergut/.test(f.label)),
  'Kammergut in den Jahresfinanzen',
);
assert.ok(
  J(D, 'incomeParts27(s).own').some((r) => /Kammergut/.test(r.n)),
  'Kammergut in der Einkommensübersicht',
);
const h1 = kid(D, 'm', 8),
  h2 = kid(D, 'm', 5),
  h3 = kid(D, 'w', 3);
const r1 = roleOf(D, h1),
  r2 = roleOf(D, h2),
  r3 = roleOf(D, h3);
assert.match(r1, / von Bayern/, 'Erbe hat Titel');
assert.match(r2, / von Bayern/, 'zweiter Sohn hat Titel');
assert.match(r3, / von Bayern/, 'Tochter hat Titel');
assert.notEqual(r1.split(' · ')[1], r2.split(' · ')[1], 'Erbe und zweiter Sohn unterscheiden sich');
assert.ok(!/Junggraf|Komtess/.test(r1 + r2 + r3), 'keine Grafentitel im Herzogtum');

// Heirat mit der Tochter des Herzogs von Lothringen vereint die Länder
const key = bride(D, 'lothringen');
assert.ok(D.run(`unionOk27(s,matchByKey26(s,'${key}'))`), 'Vereinigung möglich');
D.run(`proposeMatch26('${key}',true)`);
assert.ok(D.run('s.married'));
assert.ok(D.run(`s.hist26.w.t['lothringen'].r.me`), 'Lothringen gehört jetzt dem Brautpaar');
assert.match(D.run('myTitle26(s)'), /^Herzog von (Bayern und Lothringen|Lothringen und Bayern)$/);
assert.ok(D.run('kammerLands27(s).length') === 2, 'Kammergut aus beiden Ländern');
assert.ok(D.run(`s.hist26.chron.some(e=>/Fiktiver Spielverlauf/.test(e.t))`), 'als fiktiv gekennzeichnet');

// --- 2. Regierender Graf (Stolberg): Junggraf/Komtess, Heirat mit Herzogstochter ---
D = hist({ birth: 1470, estate: 'ruler', terr: 'stolberg', house: 'Stolberg' });
assert.ok(D.run('kammerEur27(s)') > 0, 'Graf: Kammergut');
const g1 = kid(D, 'm', 9),
  g2 = kid(D, 'm', 6),
  g3 = kid(D, 'w', 4);
assert.match(roleOf(D, g1), /Erbgraf von Stolberg/);
assert.match(roleOf(D, g2), /Junggraf von Stolberg/);
assert.match(roleOf(D, g3), /Komtess von Stolberg/);
const key2 = bride(D, 'kleve');
D.run(`proposeMatch26('${key2}',true)`);
assert.ok(D.run(`s.hist26.w.t['kleve'].r.me`), 'Kleve vereint');
assert.equal(D.run('myTitle26(s)'), 'Herzog von Kleve und Graf von Stolberg', 'jedes Land mit seinem Rang');

// --- 3. König von Böhmen: ab 28.1 vereint auch die Heirat mit einem kleineren Land; kein Kammergut, Kinder mit Titel ---
D = hist({ birth: 1470, estate: 'ruler', terr: 'bohemia', house: 'Jagiellonen' });
assert.equal(D.run('kammerEur27(s)'), 0, 'König: kein Kammergut');
const key3 = bride(D, 'lothringen');
assert.ok(
  D.run(`unionOk27(s,matchByKey26(s,'${key3}')||{key:'${key3}',tid:'lothringen'})`),
  'König: auch ein kleineres Herzogtum wird vereint',
);
const kk = kid(D, 'm', 6);
assert.match(roleOf(D, kk), / von Böhmen/, 'Königskind hat Titel');

// --- 4. Erbe ohne Regierung: noch kein Kammergut, keine Vereinigung ---
D = hist({ birth: 1500, estate: 'heir', terr: 'bavaria', house: 'Wittelsbacher' }, { age: 20 });
assert.ok(!D.run('iRule26(s)'));
assert.equal(D.run('kammerEur27(s)'), 0, 'Erbe: Eltern zahlen');
assert.ok(!D.run(`unionOk27(s,{key:'k:lothringen:0',tid:'lothringen'})`));

// --- 5. Landadel: Einkünfte aus dem Gut, Kinder Freiherr/Freiin bzw. Junker/Edelfräulein ---
D = hist({ birth: 1478, estate: 'gentry', terr: null }, { age: 22, name: 'Konrad von Stein' });
assert.ok(D.run('gutEur27(s)') > 0, 'Landadel: Gut');
assert.ok(
  year(D).some((f) => /Gut/.test(f.label)),
  'Gut in den Jahresfinanzen',
);
assert.ok(J(D, 'incomeParts27(s).own').some((r) => /Gut/.test(r.n)));
assert.match(roleOf(D, kid(D, 'm', 2)), /Freiherr$/);
assert.match(roleOf(D, kid(D, 'w', 1)), /Freiin$/);
D = hist({ birth: 1380, estate: 'gentry', terr: null }, { age: 30, name: 'Konrad von Stein' });
assert.match(roleOf(D, kid(D, 'm', 2)), /Junker$/);
assert.match(roleOf(D, kid(D, 'w', 1)), /Edelfräulein$/);
D = hist({ birth: 1484, estate: 'gentry', terr: null }, { age: 16, name: 'Konrad von Stein' });
assert.equal(D.run('gutEur27(s)'), 0, 'unter 18: die Eltern verwalten das Gut');

// --- 6. Bürger: unverändert ---
D = hist({ birth: 1470, estate: 'burgher', terr: null }, { name: 'Hans Müller' });
assert.equal(D.run('gutEur27(s)') + D.run('kammerEur27(s)'), 0);
assert.equal(roleOf(D, kid(D, 'm', 3)), 'Sohn', 'Bürgerkind ohne Titel');
assert.ok(!year(D).some((f) => /Kammergut|Gut|Lehen/.test(f.label)));

// --- 7. Gegenwart (kein historischer Modus): unverändert ---
D = dev();
D.run(
  `s=newLife({name:'Lena',country:'DE',city:'Berlin',cash:0,age:30,gender:'w'});ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()`,
);
assert.ok(!D.run('!!s.hist26'));
assert.equal(roleOf(D, kid(D, 'm', 3)), 'Sohn');

console.log('Grafenstand im Normalmodus: alle Prüfungen bestanden');
