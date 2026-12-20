// Version 26 · Etappe 1: historischer Modus – Staatenwelt, Stände, Kurfürsten, Thronfolge, Regentschaft,
// Epochenwechsel (1806, 1918), Kaiserwürde, Staats- und Privatvermögen, alternativer Verlauf, alte Spielstände.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const hist = (cfg, life = {}) => {
  const D = device();
  D.run(
    `histCreating26=${JSON.stringify(cfg)};` +
      `s=newLife(${JSON.stringify({ name: 'Test von Land', country: 'DE', city: 'X', cash: 0, age: 0, gender: 'm', ...life })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
  return D;
};
const years = (D, n) => {
  for (let i = 0; i < n; i++) D.run('s.event=null;s.eventQueue=[];s.health=100;if(s.alive)yearAdvance(s)');
};
const fixed = (D, value, code) =>
  D.run(`(()=>{const r=Math.random;Math.random=()=>${value};try{return ${code}}finally{Math.random=r}})()`);

// --- Daten: Kurfürsten nach der Goldenen Bulle und ihre Änderungen ---
const D0 = device();
assert.deepEqual(
  J(D0, 'electorsAt26(1356)').sort(),
  ['bohemia', 'brandenburg', 'koeln', 'mainz', 'pfalz', 'saxony', 'trier'].sort(),
);
assert.ok(
  J(D0, 'electorsAt26(1630)').includes('bavaria') && !J(D0, 'electorsAt26(1630)').includes('pfalz'),
  '1623: Kurwürde an Bayern',
);
assert.equal(J(D0, 'electorsAt26(1650)').length, 8, '1648: achte Kur für die Pfalz');
assert.equal(J(D0, 'electorsAt26(1700)').length, 9, '1692: Hannover');
assert.deepEqual(J(D0, 'electorsAt26(1810)'), [], 'nach 1806 keine Kurfürsten');
assert.ok(J(D0, 'activeTerrs26(1500)').length >= 60, 'viele Herrschaften um 1500');
assert.ok(J(D0, 'Object.keys(HIST_DEF26).length') >= 90);
assert.equal(J(D0, 'HIST_BUNDESRAT26.brandenburg'), 17, 'Bundesrat 1871: Preußen 17 von 58 Stimmen');
// Gleiche Jahreszahlen ergeben gleiche Namen: Brandenburg wird Preußen
assert.equal(J(D0, 'terrAt26("brandenburg",1500).n'), 'Kurfürstentum Brandenburg');
assert.match(J(D0, 'terrAt26("brandenburg",1800).n'), /Preußen/);
assert.equal(J(D0, 'terrAt26("mainz",1810)'), null, 'Kurmainz 1803 aufgelöst');

// --- Herrscher 1356: König von Böhmen trägt die Kaiserwürde ---
let D = hist({ birth: 1330, estate: 'ruler', terr: 'bohemia', house: 'Luxemburger' }, { age: 26 });
assert.equal(D.run('myTitle26(s)'), 'Römisch-deutscher Kaiser, König von Böhmen');
assert.ok(D.run('amEmperor26(s)'));
assert.equal(D.run('eraWorld(s).currency'), 'Pfennig');
// Herrscherin von Böhmen: keine Kaiserin – die Kurfürsten wählen einen anderen
D = hist({ birth: 1330, estate: 'ruler', terr: 'bohemia', house: 'Luxemburger' }, { age: 26, gender: 'w' });
assert.equal(D.run('myTitle26(s)'), 'Königin von Böhmen');
assert.ok(!D.run('amEmperor26(s)'));
assert.notEqual(D.run('s.hist26.w.emp.tid'), 'bohemia');
assert.ok(D.run('!!s.hist26.w.el'), 'Die Kurfürsten wählen neu – die Königin ist Kurfürstin');
// In vielen Welten gibt es nie eine regierende Kaiserin
for (let k = 0; k < 12; k++) {
  const W = hist({
    birth: [1340, 1480, 1700, 1740][k % 4],
    estate: 'burgher',
    terr: 'saxony',
    house: 'Krämer',
  });
  for (let i = 0; i < 40; i++) {
    years(W, 1);
    const g = W.run(
      '(()=>{const e=s.hist26.w.emp;if(!e)return "";return e.tid?rulerOf26(s,e.tid).g:e.p.g})()',
    );
    assert.notEqual(g, 'w', 'Kaiserin im Jahr ' + W.run('eraYear(s)'));
  }
}

// --- Erzherzog 1500 ---
D = hist({ birth: 1480, estate: 'ruler', terr: 'austria', house: 'Habsburger' }, { age: 20 });
assert.equal(D.run('myTitle26(s)'), 'Römisch-deutscher Kaiser, Erzherzog von Österreich');

// --- Epochenwechsel 1806: Ende des Reiches, Bayern wird Königreich ---
D = hist({ birth: 1770, estate: 'ruler', terr: 'bavaria', house: 'Wittelsbacher' }, { age: 30 });
assert.equal(D.run('myTitle26(s)'), 'Kurfürst von Pfalz-Bayern');
years(D, 7);
assert.equal(D.run('eraYear(s)'), 1807);
assert.equal(D.run('myTitle26(s)'), 'König von Bayern');
assert.equal(J(D, 's.hist26.w.emp'), null);
assert.ok(J(D, 's.hist26.chron.some(e=>/Heilige Römische Reich endet/.test(e.t))'));
assert.ok(!J(D, 'Object.keys(s.hist26.w.t)').includes('nuernberg'), 'Nürnberg fällt 1806 an Bayern');

// --- 1918: Ende der Monarchie, Privatvermögen bleibt ---
D = hist({ birth: 1870, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 45 });
D.run('s.cash=price(s,1000000)');
const before = D.run('s.cash');
years(D, 5);
assert.equal(D.run('myTitle26(s)'), 'ehemals König von Sachsen');
assert.equal(D.run('s.hist26.role'), 'subject');
assert.ok(D.run('s.cash') >= before * 0.5, 'Privatvermögen bleibt nach 1918');

// --- Personalunion 1777: Kurpfalz geht in Pfalz-Bayern auf ---
D = hist({ birth: 1740, estate: 'ruler', terr: 'pfalz', house: 'Wittelsbacher' }, { age: 30 });
years(D, 8);
assert.equal(D.run('s.hist26.terr'), 'bavaria');
assert.equal(D.run('myTitle26(s)'), 'Kurfürst von Pfalz-Bayern');

// --- Kaiserreich 1871: Kronprinz von Preußen, Kaiser aus Preußen ---
D = hist({ birth: 1871, estate: 'heir', terr: 'brandenburg', house: 'Hohenzollern' });
assert.equal(D.run('myTitle26(s)'), 'Kronprinz von Preußen');
assert.equal(D.run('s.hist26.w.emp.tid'), 'brandenburg');
assert.equal(D.run('s.family.find(p=>p.role==="father").job'), 'König von Preußen');

// --- Thronfolge: Vater stirbt, der volljährige Erbe regiert ---
D = hist({ birth: 1500, estate: 'heir', terr: 'saxony', house: 'Wettiner' });
D.run('s.age=25;s.birthYear25&&0;');
years(D, 1);
D.run('const f=s.family.find(p=>p.role==="father");f.alive=false;f.deathAge=f.age;');
years(D, 1);
assert.equal(D.run('s.hist26.role'), 'ruler');
assert.match(D.run('myTitle26(s)'), /von Sachsen$/);
assert.ok(
  J(D, 's.hist26.chron.some(e=>e.own&&/gestorben/.test(e.t))'),
  'Tod des Herrschers in der Hofchronik',
);

// --- Regentschaft: minderjähriger Erbe ---
D = hist({ birth: 1600, estate: 'heir', terr: 'wuerttemberg', house: 'Württemberger' });
years(D, 3);
D.run('const f=s.family.find(p=>p.role==="father");f.alive=false;f.deathAge=f.age;');
years(D, 1);
assert.equal(D.run('s.hist26.role'), 'ruler');
assert.ok(D.run('!!s.hist26.regent'), 'Regentschaft bis zur Volljährigkeit');
assert.ok(
  !D.run('(histTax26(2), s.hist26.w.t[s.hist26.terr].tax===2)'),
  'Regent entscheidet, nicht das Kind',
);
D.run('s.age=17;');
years(D, Math.max(1, J(D, 's.hist26.regent.until') - D.run('eraYear(s)')));
assert.ok(!D.run('!!s.hist26.regent'), 'Regentschaft endet mit 18');

// --- Salisches Recht: Tochter erbt nicht ---
D = hist({ birth: 1700, estate: 'heir', terr: 'brandenburg', house: 'Hohenzollern' }, { gender: 'w' });
assert.equal(D.run('s.hist26.role'), 'child');

// --- Staatskasse und Privatvermögen sind getrennt ---
D = hist({ birth: 1700, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
const st = () => J(D, 's.hist26.w.t[s.hist26.terr]');
D.run('s.cash=price(s,5e6)');
const cash0 = D.run('s.cash'),
  tr0 = st().tr;
D.run('histDebt26(1)');
assert.ok(st().tr > tr0 && st().debt > 0, 'Kredit landet in der Staatskasse');
assert.equal(D.run('s.cash'), cash0, 'Privatvermögen unberührt');
D.run('histDonate26()');
assert.ok(D.run('s.cash') < cash0, 'Schenkung kostet Privatvermögen');
D.run('s.hist26.w.t[s.hist26.terr].tr=1e9;histProgram26("schools")');
assert.ok(D.run('!!s.used.p26schools'));
const tr1 = st().tr;
D.run('histProgram26("schools")');
assert.equal(st().tr, tr1, 'Programm nur einmal im Jahr');

// --- Alternativer Verlauf: Reich besteht über 1806 hinaus, deutlich als fiktiv gekennzeichnet ---
D = hist({ birth: 1780, estate: 'ruler', terr: 'saxony', house: 'Wettiner', alt: true }, { age: 20 });
years(D, 12);
assert.ok(J(D, '!!s.hist26.w.emp'), 'Kaiserwürde bleibt im alternativen Verlauf');
assert.equal(D.run('eraWorld(s).state'), 'Heiliges Römisches Reich');
D.run('go("realm")');
assert.match(D.run('realmView26()'), /Alternativ|alternativ/);

// --- Seiten rendern ohne Fehler ---
D = hist({ birth: 1500, estate: 'burgher', terr: 'nuernberg', house: 'Krämer' }, { age: 20 });
for (const code of [
  'realmView26()',
  'terrModal26("saxony")',
  'worldModal26()',
  'worldModal26("city")',
  'empireModal26()',
  'chronicleModal26(true)',
  'chronicleModal26(false)',
])
  D.run(code);
assert.match(D.dialog(), /Chronik|Reich/);
assert.equal(D.run('myTitle26(s)'), 'Bürger');
// Mittelalter: keine modernen Berufe
D = hist({ birth: 1000, estate: 'peasant', terr: 'saxony', house: 'Müller' });
years(D, 18);
const jobs = J(D, 'JOBS.map(j=>j.id)');
for (const id of ['doctor', 'teacher', 'developer', 'architect', 'surgeon'])
  assert.ok(!jobs.includes(id), id + ' im Jahr 1018');
assert.ok(jobs.includes('smith25') && jobs.includes('farmer25'));

// --- Spielstand: speichern, laden, alte Spielstände ohne hist26 ---
D = hist({ birth: 1356, estate: 'heir', terr: 'bohemia', house: 'Luxemburger' });
D.run('save();s=JSON.parse(localStorage.getItem("lebenswege-v3"));ensureLife(s);render();');
assert.equal(D.run('myTitle26(s)'), 'Kronprinz von Böhmen');
const N = device();
N.run(
  's=newLife({name:"Heute",country:"DE",city:"Berlin",cash:0,age:20,gender:"w"});ensureLife(s);render();',
);
assert.ok(!N.run('isHist26(s)'));
years(N, 3);
assert.ok(!N.run('NAV.some(n=>n[0]==="realm")'), 'kein Reich im normalen Leben');

console.log(
  'PASS: Historisches Reich – Kurfürsten 1356–1806, Kaiserwürde (nur Männer), Erzherzog, Ende des Reiches 1806, Ende der Monarchie 1918, Pfalz-Bayern, Kaiserreich 1871, Thronfolge, Regentschaft, salisches Recht, Staatskasse vs. Privatvermögen, alternativer Verlauf, Seiten, mittelalterliche Berufe, Spielstände.',
);
