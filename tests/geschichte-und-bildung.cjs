// Version 26 · Etappe 4: Historische Ereignisse, Bekenntnisse, alternativer Verlauf (fiktiv gekennzeichnet),
// Bildung nach Epoche (Schulen, Universitäten nach Gründungsjahr, Lehre), Abdankung und Chroniken.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const hist = (cfg, life = {}) => {
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify(cfg)};` +
      `s=newLife(${JSON.stringify({ name: 'Friedrich von Sachsen', country: 'DE', city: 'X', cash: 0, age: 30, gender: 'm', ...life })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
  return D;
};
const years = (D, n) => {
  for (let i = 0; i < n; i++) D.run('s.event=null;s.eventQueue=[];s.health=100;if(s.alive)yearAdvance(s)');
  D.run('s.event=null;s.eventQueue=[];forceClose&&forceClose()');
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');
const chron = (D) => D.run('s.hist26.chron.map(c=>c.t).join("|")');

// --- 1. Pest 1348–1350 ---
let D = hist({ birth: 1320, estate: 'burgher', terr: null }, { age: 27, name: 'Hans Krämer' });
years(D, 4);
assert.match(chron(D), /Pest .*Schwarzer Tod/, 'Pest in der Hofchronik');
assert.match(chron(D), /Die Pestwelle ist vorüber/);
assert.match(D.run('s.log.map(x=>x.text).join("|")'), /Pest/, 'Pest im eigenen Lebenslauf');
// Folgen auf Staatenwelt und Gesundheit
const eco0 = D.run('s.hist26.w.t.saxony.eco'),
  h0 = D.run('s.health');
D.run('applyEvent26(s,HIST_EVENTS26.find(e=>e.k==="plague"),1349)');
assert.equal(D.run('s.hist26.w.t.saxony.eco'), Math.max(0, eco0 - 4));
assert.equal(D.run('s.health'), Math.max(0, h0 - 8));
// Ereignisse mit Gebietsbezug treffen nur diese Gebiete
const lueb = D.run('s.hist26.w.t.luebeck?.eco'),
  sax = D.run('s.hist26.w.t.saxony.eco');
D.run('applyEvent26(s,HIST_EVENTS26.find(e=>e.y===1241),1241)');
if (lueb != null) assert.equal(D.run('s.hist26.w.t.luebeck.eco'), Math.min(100, lueb + 5));
assert.equal(D.run('s.hist26.w.t.saxony.eco'), sax, 'Sachsen nicht betroffen');

// --- 2. Reformation, Bekenntnisse, Augsburger Religionsfrieden ---
D = hist({ birth: 1490, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 25 });
assert.equal(D.run('confOf26(s,"saxony")'), null, 'vor 1517 keine Bekenntnisse');
assert.equal(D.run('confOf26(s,"bavaria")'), null, 'vor 1517 auch Bayern ohne Angabe');
assert.equal(D.run('confOf26(s,"mainz")'), null, 'vor 1517 auch geistliche Herrschaften ohne Angabe');
assert.doesNotMatch(D.run('realmView26()'), /Glaube und Geschichte/);
years(D, 3);
assert.match(chron(D), /95 Thesen/);
assert.equal(D.run('confOf26(s,"bavaria")'), 'kath');
assert.equal(D.run('confOf26(s,"mainz")'), 'kath', 'geistliche Herrschaften katholisch');
assert.equal(D.run('confOf26(s,"saxony")'), null, 'Albertinisches Sachsen erst 1539 lutherisch');
D.run('s.age+=22');
assert.equal(D.run('confOf26(s,"saxony")'), 'luth');
assert.equal(D.run('confOf26(s,"magdeburg")'), null, 'gemischt: keine Angabe');
assert.match(D.run('realmView26()'), /Glaube und Geschichte.*Bekenntnis.*Lutherisch/s);
D.run('confModal26()');
assert.match(text(D), /Ab 1555 entscheidet der Landesherr/);
D.run('setConf26("kath")');
assert.equal(D.run('myConf26(s)'), 'luth', 'vor 1555 kein Wechsel');
D.run('s.age+=17');
assert.ok(D.run('histYear26(s)') >= 1555);
const sat0 = D.run('s.hist26.w.t.saxony.sat'),
  relB = D.run('s.hist26.w.t.brandenburg.rel'),
  relBav = D.run('s.hist26.w.t.bavaria.rel');
D.run('setConf26("kath")');
assert.equal(D.run('myConf26(s)'), 'kath');
assert.equal(D.run('s.hist26.w.t.saxony.sat'), Math.max(0, sat0 - 10), 'Wechsel belastet die Zufriedenheit');
assert.equal(D.run('s.hist26.w.t.brandenburg.rel'), Math.max(-100, relB - 6), 'lutherische Häuser verärgert');
assert.equal(D.run('s.hist26.w.t.bavaria.rel'), Math.min(100, relBav + 4), 'katholische Häuser erfreut');
assert.match(chron(D), /Bekenntniswechsel/);
// Bekenntnis in Heiratsprüfung und Profil
D.run(
  's.cash=price(s,5e6);s.hist26.w.t.brandenburg.r.k=[{n:"Testanna",g:"w",b:eraYear(s)-22}];s.hist26.w.t.brandenburg.rel=50',
);
const m = J(
  D,
  'matchCheck26(s,matchList26(s).find(c=>c.n==="Testanna")||{tid:"brandenburg",n:"Testanna",g:"w",b:eraYear(s)-22,h:"X",rank:80,key:"k:brandenburg:0"})',
);
assert.ok(
  m.checks.some(([k, v]) => k === 'Bekenntnis' && /anderes Bekenntnis/.test(v)),
  'Bekenntnis geprüft',
);
D.run('terrModal26("bavaria")');
assert.match(text(D), /Bekenntnis \(vereinfacht\): Katholisch/);

// --- 3. Dreißigjähriger Krieg: wiederkehrende Folgen und Ende ---
D = hist({ birth: 1600, estate: 'burgher', terr: null }, { age: 16, name: 'Hans Krämer' });
D.run('s.cash=price(s,1e5)');
years(D, 3);
assert.match(chron(D), /Prager Fenstersturz/);
D.run('s.age+=28');
years(D, 1);
assert.match(chron(D), /Der Krieg ist zu Ende \(1648\)/);
assert.match(chron(D), /Westfälischer Friede/);
assert.ok(D.run('s.hist26.ev26.includes("1618:⚔️:end")'));
// Plünderung trifft Bürger, nicht regierende Herrscher
D.run(
  'Math.__r=Math.random;Math.random=()=>0;applyEvent26(s,HIST_EVENTS26.find(e=>e.y===1618),1620);Math.random=Math.__r',
);
assert.match(D.run('s.log.map(x=>x.text).join("|")'), /plündern/);

// --- 4. Alternativer Verlauf: nur fiktive, gekennzeichnete Ereignisse ---
D = hist({ birth: 1760, estate: 'ruler', terr: 'saxony', house: 'Wettiner', alt: true }, { age: 30 });
years(D, 25);
const c4 = chron(D);
assert.match(c4, /Fiktiv: Das Heilige Römische Reich besteht über 1806 hinaus fort/);
assert.doesNotMatch(c4, /Völkerschlacht|Zollverein/, 'reale Ereignisse nach dem Start bleiben aus');
for (const e of J(D, 's.hist26.chron.filter(c=>c.i==="🎭").map(c=>c.t)'))
  assert.match(e, /^(Fiktiv: |Alternativer Geschichtsverlauf)/);
assert.match(D.run('realmView26()'), /Alternativer Verlauf.*fiktive Abweichungen/s);
D.run('altModal26()');
assert.match(text(D), /ab 1790 fiktiv.*Abweichungen von der Geschichte/s);
// Kaiser im alternativen Verlauf: neue Institutionen
D.run(
  'const w=s.hist26.w;w.emp={h:"Wettiner",tid:"saxony",since:eraYear(s),who:personKey26(s,"saxony"),crowned:true,fin:1e12,sup:50,inf:50,rep:50,off:{}};',
);
assert.ok(D.run('amEmperor26(s)'));
D.run('kaiserhofModal26()');
assert.match(text(D), /Neue Institutionen \(fiktiv\).*Reichsbank/s);
const sup0 = D.run('s.hist26.w.emp.sup');
D.run('altInstitution26("parliament")');
assert.ok(D.run('s.hist26.inst26.includes("parliament")'));
assert.equal(D.run('s.hist26.w.emp.sup'), Math.min(100, sup0 + 10));
D.run('altInstitution26("bank")');
assert.equal(D.run('s.hist26.inst26.length'), 1, 'eine Gründung pro Jahr');
assert.match(chron(D), /Fiktiv: Gründung: Reichsparlament/);
D.run('reichsChronikModal26()');
assert.match(text(D), /Fiktiv: Reichsparlament/);
// Im historischen Modus gibt es keine Institutionen-Knöpfe
D = hist({ birth: 1470, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
D.run(
  'const w=s.hist26.w;w.emp={h:"Wettiner",tid:"saxony",since:eraYear(s),who:personKey26(s,"saxony"),crowned:true,fin:1e9,sup:50,inf:50,rep:50,off:{}};kaiserhofModal26()',
);
assert.doesNotMatch(text(D), /Neue Institutionen/);

assert.equal(D.run('inTerr26("Herzogtum Bayern")'), 'im Herzogtum Bayern');
assert.equal(D.run('inTerr26("Freie Reichsstadt Lübeck")'), 'in der Freien Reichsstadt Lübeck');
assert.equal(D.run('inTerr26("Grafschaft Mansfeld")'), 'in der Grafschaft Mansfeld');

// --- 5. Bildung nach Epoche ---
D = hist({ birth: 1290, estate: 'burgher', terr: null }, { age: 10, name: 'Hans Krämer' });
assert.equal(
  D.run('eraText(s,"Grundschule und Gymnasium")'),
  'Pfarr- oder Klosterschule und Dom- oder Stiftsschule',
);
assert.deepEqual(J(D, 'unisAt26(1300)'), ['Bologna (Ausland)', 'Paris (Ausland)', 'Padua (Ausland)']);
const u1400 = J(D, 'unisAt26(1400)');
for (const n of ['Prag', 'Wien', 'Heidelberg', 'Köln', 'Erfurt']) assert.ok(u1400.includes(n), n);
assert.ok(!u1400.includes('Leipzig'), 'Leipzig erst 1409');
const u1800 = J(D, 'unisAt26(1800)');
assert.ok(
  !u1800.includes('Köln') && u1800.includes('Landshut') && !u1800.includes('Ingolstadt'),
  'Schließungen',
);
assert.ok(J(D, 'unisAt26(1810)').includes('Berlin'));
// Frauenstudium erst ab 1900
D = hist({ birth: 1830, estate: 'burgher', terr: null }, { age: 20, gender: 'w', name: 'Marie Krämer' });
D.run('s.school.finished=true;s.edu=95');
assert.ok(!D.run('universityReady()'), 'Frauen 1850 nicht zugelassen');
assert.match(D.run('universityPage()'), /Frauen werden erst ab 1900/);
D = hist({ birth: 1880, estate: 'burgher', terr: null }, { age: 22, gender: 'w', name: 'Marie Krämer' });
D.run('s.school.finished=true;s.edu=95;s.job=null;s.study=null');
assert.ok(D.run('universityReady()'), 'ab 1900 zugelassen');
// Studienort und Studiengänge der Epoche
D = hist({ birth: 1780, estate: 'burgher', terr: null }, { age: 20, name: 'Hans Krämer' });
D.run('s.school.finished=true;s.edu=95;s.job=null;s.study=null;syncEraCatalogs(s)');
const studies = J(D, 'STUDIES.map(x=>x.id)');
assert.ok(studies.includes('medicine') && studies.includes('law'));
for (const id of ['economy', 'cs', 'teacher', 'music'])
  assert.ok(!studies.includes(id), id + ' gibt es 1800 noch nicht');
assert.match(D.run('universityPage()'), /Universitäten im Jahr 1800.*Göttingen/s);
D.run('pickUni26("Göttingen");studyModal("medicine","study");startStudy("medicine","study")');
assert.equal(D.run('s.study?.universityCity'), 'Göttingen');
assert.match(text(D), /Universität Göttingen/);
D.run('studyModal("law","study")');
assert.doesNotMatch(text(D), /Öffentliche Universität/, 'kein Hinweis auf heutige Hochschulen');
D.run('forceClose()');
assert.equal(D.run('s.study?.institution'), 'Universität Göttingen');
// Lehre bei Zunftmeistern vor der Gewerbefreiheit
assert.equal(D.run('eraText(s,"Ausbildungsplätze")'), 'Lehrstellen bei Zunftmeistern');
D = hist({ birth: 1860, estate: 'burgher', terr: null }, { age: 20, name: 'Hans Krämer' });
assert.equal(D.run('eraText(s,"Ausbildungsplätze")'), 'Ausbildungsplätze', 'nach 1869 unverändert');

// --- 6. Abdankung und Generationswechsel ---
D = hist({ birth: 1650, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 55 });
assert.ok(!D.run('abdicationHeir26(s)'), 'ohne volljährigen Erben keine Abdankung');
D.run(
  "s.family.push(person(s,'child','m',28,'Testsohn von Sachsen',0));s.family.push(person(s,'child','w',30,'Testtochter von Sachsen',0))",
);
const son = D.run("s.family.find(p=>p.name==='Testsohn von Sachsen').id");
assert.equal(D.run('abdicationHeir26(s).id'), son, 'salisch: der Sohn, nicht die ältere Tochter');
D.run('myRealmModal26()');
assert.match(text(D), /Abdanken/);
D.run('abdicateModal26()');
assert.match(text(D), /Testsohn von Sachsen wird Kurfürst von Sachsen/);
D.run('abdicate26()');
assert.equal(D.run('s.hist26.role'), 'subject');
assert.equal(D.run('s.hist26.w.t.saxony.r.fam'), son);
assert.equal(D.run('myTitle26(s)'), 'ehemals Kurfürst von Sachsen');
assert.match(chron(D), /Abdankung: Friedrich von Sachsen legt die Herrschaft nieder/);
years(D, 1);
assert.equal(D.run('s.hist26.w.t.saxony.r.fam'), son, 'Sohn regiert weiter');
// Stirbt der Sohn, erben seine Kinder (Enkel des Spielers)
const D2 = hist({ birth: 1650, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 70 });
D2.run("s.family.push(person(s,'child','m',45,'Testsohn von Sachsen',0));");
const son2 = D2.run("s.family.find(p=>p.name==='Testsohn von Sachsen').id");
D2.run(
  `s.family.push(person(s,'grandchild','m',20,'Testenkel von Sachsen',0,{parent:'${son2}'}));abdicate26()`,
);
D2.run(`s.family.find(p=>p.id==='${son2}').alive=false;famLandsYear26(s)`);
assert.equal(
  D2.run('s.hist26.w.t.saxony.r.fam'),
  D2.run("s.family.find(p=>p.name==='Testenkel von Sachsen').id"),
  'Enkel erbt',
);
// Generationswechsel auf den regierenden Sohn
D.run(`s.alive=false;s.deathAge=s.age;continueChild('${son}')`);
assert.equal(D.run('s.name'), 'Testsohn von Sachsen');
assert.equal(D.run('s.hist26.role'), 'ruler');
assert.ok(D.run('s.hist26.w.t.saxony.r.me'));
assert.equal(D.run('myTitle26(s)'), 'Kurfürst von Sachsen');

// --- 7. Chroniken: Firmengründung, Herrscher der Familie ---
D = hist({ birth: 1860, estate: 'burgher', terr: null }, { age: 30, name: 'Hans Krämer' });
D.run('s.company={name:"Testwerk Krämer"};chronicleYear26(s)');
assert.match(chron(D), /Gründung eines Unternehmens: Testwerk Krämer/);
D.run('chronicleModal26(true)');
assert.match(text(D), /Testwerk Krämer/);

// --- 8. Spielstände und normales Leben ---
D = hist({ birth: 1600, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
years(D, 2);
const saved = D.run('JSON.stringify(s)');
D.run(`s=JSON.parse(${JSON.stringify(saved)});ensureLife(s);render();realmView26();`);
D.run('delete s.hist26.ev26;delete s.hist26.alt26;ensureLife(s);render()');
years(D, 1);
const N = dev();
N.run(
  "s=newLife({name:'Lea Neu',country:'DE',city:'Berlin',cash:1000,age:20,gender:'w'});ensureLife(s);render();",
);
assert.equal(N.run('eraText(s,"Ausbildungsplätze")'), 'Ausbildungsplätze');
assert.ok(N.run('universityReady()') !== undefined);
N.run('s.event=null;yearAdvance(s);render()');

console.log('Geschichte und Bildung: alle Prüfungen bestanden');
