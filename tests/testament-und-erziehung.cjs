// Version 28 Etappe 2: Testament und Erziehung der Kinder (js/57-testament-und-erziehung.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');
const start = (D, year = null, age = 40, cash = 0) =>
  D.run(
    `eraSetupStart25=${year};eraStartChoice=${year};` +
      `s=newLife({name:'Test',country:'DE',city:'Berlin',cash:${cash},age:${age},gender:'m'});` +
      'eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()',
  );
const year = (D) =>
  D.run(
    's.event=null;s.eventQueue=[];s.health=100;forceClose();yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[]',
  );
const kid = (D, name, age, g = 'm') =>
  D.run(`const p=person(s,'child','${g}',${age},'${name}',0);s.family.push(p);p.id`);
const saveWill = (D, mode, heir, title) =>
  D.run(
    `willModal();$('#will28Mode').value='${mode}';$('#heir').value='${heir || ''}';` +
      (title !== undefined ? `$('#will28Title').value='${title}';` : '') +
      'saveWill()',
  );

// --- 1. Testament: Verteilung gleich, Haupterbe, Alleinerbe ---
let D = dev();
start(D, null, 50, 300000);
D.run("s.family=s.family.filter(p=>p.role!=='child'&&p.role!=='partner');s.partner=null;s.married=false");
const a = kid(D, 'Anna Test', 20, 'w'),
  b = kid(D, 'Bernd Test', 18),
  c = kid(D, 'Clara Test', 15, 'w');
const frac = (id) => D.run(`inheritanceFraction(s,'${id}')`);
saveWill(D, 'gleich', a);
assert.equal(D.run('s.will'), null, 'gleich: kein Haupterbe');
assert.ok(Math.abs(frac(a) - 1 / 3) < 1e-9 && Math.abs(frac(c) - 1 / 3) < 1e-9);
saveWill(D, 'haupt', b);
assert.equal(frac(b), 0.7);
assert.ok(Math.abs(frac(a) - 0.15) < 1e-9);
saveWill(D, 'alles', c);
assert.equal(frac(c), 1, 'Alleinerbe bekommt alles');
assert.equal(frac(a), 0);
assert.equal(frac(b), 0);
// Vorschau „Wer erbt was“ zeigt Beträge
D.run('willModal()');
const est = D.run('estateValue(s)');
assert.match(text(D), /Wer erbt was/);
assert.ok(text(D).includes(D.run(`fmt(${est})`)), 'Alleinerbin mit vollem Nachlass in der Vorschau');
assert.match(text(D), /Clara Test.*Haupterbe/s);
D.run('forceClose()');
// Alleinerbe nur für Kinder: Partner wird zum Haupterben (70 %)
const partner = D.run(
  "const p=person(s,'partner','w',48,'Paula Test',0);s.family.push(p);s.partner=p.id;p.id",
);
saveWill(D, 'alles', partner);
assert.equal(D.run('s.will28.mode'), 'haupt', 'Partner kann nicht Alleinerbe sein');
assert.ok(Math.abs(frac(a) - 0.1) < 1e-9, 'Kinder teilen sich 30 %');
D.run("s.family=s.family.filter(p=>p.role!=='partner');s.partner=null");
// Generationswechsel: Alleinerbin erbt das ganze Vermögen, Geschwister nichts
saveWill(D, 'alles', c);
const before = D.run('estateValue(s)'),
  wealthA = D.run(`s.family.find(p=>p.id==='${a}').wealth`);
D.run('s.alive=false;s.deathAge=s.age');
assert.match(D.run('deathView()'), /Alleinerbe: .*Clara Test/);
D.run(`continueChild('${c}')`);
assert.equal(D.run('s.name'), 'Clara Test');
assert.ok(D.run('s.cash') >= before * 0.99, 'Alleinerbin erhält den Nachlass');
assert.equal(D.run(`s.family.find(p=>p.name==='Anna Test').wealth`), wealthA, 'Geschwister erben nichts');

// --- 2. Titel: Erbrecht im historischen Modus, freie Wahl nur im alternativen Verlauf ---
const hist = (alt) => {
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify({ birth: 1500, estate: 'ruler', terr: 'saxony', house: 'Wettiner', alt: alt ? '1' : '' })};` +
      `s=newLife({name:'Friedrich von Sachsen',country:'DE',city:'X',cash:0,age:50,gender:'m'});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose();` +
      "s.family=s.family.filter(p=>p.role!=='child')",
  );
  return D;
};
D = hist(false);
const son = kid(D, 'Moritz von Sachsen', 20),
  son2 = kid(D, 'Georg von Sachsen', 17);
assert.equal(D.run('s.hist26.role'), 'ruler');
assert.ok(!D.run('s.hist26.alt'));
D.run('willModal()');
assert.match(text(D), /Moritz von Sachsen\s+erbt die Herrschaft nach Erbrecht/);
assert.ok(!D.dialog().includes('will28Title'), 'historisch: keine freie Titelwahl');
D.run('forceClose()');

D = hist(true);
const sonA = kid(D, 'Moritz von Sachsen', 20),
  sonB = kid(D, 'Georg von Sachsen', 17);
assert.ok(D.run('s.hist26.alt'), 'alternativer Verlauf');
D.run('willModal()');
assert.ok(D.dialog().includes('will28Title'), 'alternativ: Titelerbe wählbar');
D.run('forceClose()');
saveWill(D, 'gleich', '', sonB);
D.run('willModal()');
assert.match(text(D), /Georg von Sachsen\s+erbt die Herrschaft laut Testament/);
D.run('forceClose()');
// Weiterspielen als ältester Sohn: der jüngere herrscht laut Testament
D.run(`s.alive=false;s.deathAge=s.age;continueChild('${sonA}')`);
assert.equal(D.run('s.name'), 'Moritz von Sachsen');
assert.equal(D.run('s.hist26.role'), 'child', 'ältester Sohn herrscht nicht');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].r.n'), 'Georg');
assert.match(D.run('s.hist26.chron[0].t'), /Georg von Sachsen erbt die Herrschaft laut Testament/);
// Weiterspielen als Titelerbe
D = hist(true);
const sA = kid(D, 'Moritz von Sachsen', 20),
  sB = kid(D, 'Georg von Sachsen', 19);
saveWill(D, 'gleich', '', sB);
D.run(`s.alive=false;s.deathAge=s.age;continueChild('${sB}')`);
assert.equal(D.run('s.name'), 'Georg von Sachsen');
assert.equal(D.run('s.hist26.role'), 'ruler', 'Titelerbe laut Testament herrscht');
assert.ok(
  !/als ältestes erbberechtigtes Kind/.test(D.run('s.hist26.chron.slice(0,3).map(c=>c.t).join("|")')),
);

// --- 3. Erziehung: Wege nach Epoche, Kosten, Bildung, Lebensweg mit 18 ---
D = dev();
start(D, 1500, 40);
D.run("s.family=s.family.filter(p=>p.role!=='child')");
const page = kid(D, 'Ulrich Test', 10),
  girl = kid(D, 'Agnes Test', 10, 'w');
D.run(`eduModal28('${page}')`);
assert.match(text(D), /Pagen- und Knappendienst/);
assert.match(text(D), /Klosterschule/);
assert.match(text(D), /Lehre beim Meister/);
assert.ok(!/Internat|Nachhilfe/.test(text(D)), '1500: kein Internat, keine Nachhilfe');
D.run(`forceClose();eduModal28('${girl}')`);
assert.ok(!/Knappendienst/.test(text(D)), 'Knappendienst nur für Söhne');
D.run('forceClose()');
// Ohne Geld nicht wählbar und keine Wirkung
D.run(`s.cash=0;eduPick28('${page}','knappe')`);
assert.equal(J(D, `s.family.find(p=>p.id==='${page}').edu28`).id, 'knappe');
D.run(`s.family.find(p=>p.id==='${page}').education23=50`);
year(D);
assert.equal(J(D, `s.family.find(p=>p.id==='${page}').edu28`), null, 'ohne Geld abgebrochen');
// Mit Geld: Kosten jedes Jahr, Bildung steigt
D.run(`s.cash=price(s,2e6);eduPick28('${page}','knappe');eduPick28('${girl}','kloster')`);
D.run(`s.family.find(p=>p.id==='${girl}').education23=50`);
const cost = D.run("eduCost28(s,edu28('knappe'))") + D.run("eduCost28(s,edu28('kloster'))");
assert.ok(D.run("eduCost28(s,edu28('knappe'))") > 0);
D.run('s.cash=price(s,2e6);s.job=null;s.income=0');
const c0 = D.run('s.cash');
D.run('__spent28=[];const sp=spend;spend=function(l,a,r){__spent28.push(r);return sp(l,a,r)}');
year(D);
assert.ok(
  J(D, '__spent28').some((r) => /Knappendienst · Ulrich/.test(r)),
  'Knappendienst kostet',
);
assert.ok(
  J(D, '__spent28').some((r) => /Klosterschule · Agnes/.test(r)),
  'Klosterschule kostet',
);
assert.ok(D.run(`s.family.find(p=>p.id==='${girl}').education23`) >= 53, 'Bildung steigt');
// Mit 18: Ritterschlag
D.run(`s.family.find(p=>p.id==='${page}').age=17`);
year(D);
assert.equal(D.run(`s.family.find(p=>p.id==='${page}').job`), 'Ritter');
assert.ok(D.run(`s.family.find(p=>p.id==='${page}').income`) > 0);
assert.ok(J(D, `s.family.find(p=>p.id==='${page}').edu28`).done);
year(D);
assert.equal(D.run(`s.family.find(p=>p.id==='${page}').job`), 'Ritter', 'bleibt Ritter');
D.run(`selectedContact='${page}'`);
assert.match(D.run('contactPage()'), /Lebensweg[\s\S]*Ritter/);
// Klosterschule: geistlicher Stand oder Studium
D.run(`s.family.find(p=>p.id==='${girl}').age=17`);
year(D);
const g = J(D, `s.family.find(p=>p.id==='${girl}')`);
assert.ok(g.edu28.done, 'Ergebnis mit 18');
assert.ok(g.job === 'Nonne' || g.career23?.job !== 'voc28', 'Nonne oder anderer Weg');

// Lehre in der Gegenwart: gleich ein Beruf ohne Studium
D = dev();
start(D, null, 45, 100000);
D.run("s.family=s.family.filter(p=>p.role!=='child')");
const app = kid(D, 'Lukas Test', 16);
D.run(`eduModal28('${app}')`);
assert.match(text(D), /Ausbildung im Betrieb/);
assert.match(text(D), /Internat/);
assert.match(text(D), /Nachhilfe/);
assert.ok(!/Knappendienst|Klosterschule/.test(text(D)), 'Gegenwart: keine mittelalterlichen Wege');
D.run(`forceClose();eduPick28('${app}','lehre')`);
D.run(`s.family.find(p=>p.id==='${app}').age=17`);
year(D);
const l = J(D, `s.family.find(p=>p.id==='${app}')`);
assert.ok(l.edu28.done);
assert.ok(l.job && !/Studium/.test(l.job) && l.income > 0, 'arbeitet sofort: ' + l.job);
// Internat bei guter Bildung: Studium
const st = kid(D, 'Sophie Test', 16, 'w');
D.run(`eduPick28('${st}','internat');s.family.find(p=>p.id==='${st}').education23=95;s.cash=1e6`);
const random = Math.random;
Math.random = () => 0.1;
try {
  D.run(`s.family.find(p=>p.id==='${st}').age=17`);
  year(D);
} finally {
  Math.random = random;
}
assert.equal(D.run(`s.family.find(p=>p.id==='${st}').job`), 'Studium / Ausbildung', 'Internat → Studium');

// Anzeige in der Familienübersicht
D.run(`kid=person(s,'child','m',8,'Max Test',0);s.family.push(kid)`);
assert.match(D.run('simpleFamily()'), /Erziehung der Kinder[\s\S]*Max Test/);
assert.match(D.run('familyView()'), /Erziehung der Kinder/);
D.run(`selectedContact=kid.id`);
assert.match(D.run('contactPage()'), /Erziehung wählen/);

console.log('Testament und Erziehung: alle Tests bestanden');
