// Epochen-Modus (js/35-epochen-daten.js, js/36-epochen.js): Startjahr, Währung, Kataloge,
// Weltgeschehen, Währungsreform, Erfindungen, Wahlrecht, Generationen und alte Spielstände.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const life = (D, cfg, setup = false) =>
  D.run(
    (setup ? `eraSetupStart25=${cfg.startYear || null};eraStartChoice=${cfg.startYear || null};` : '') +
      `s=newLife(${JSON.stringify({ name: 'Test', country: 'DE', city: 'Berlin', cash: 0, age: 30, gender: 'w', ...cfg })});` +
      `eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
const json = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const years = (D, n) =>
  D.run(`for(let i=0;i<${n};i++){s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});}render();`);
const logText = (D) => D.run('s.log.map(x=>x.text).join("\\n")');

// --- Gegenwart und alte Spielstände bleiben unverändert ---
const P = device();
const allJobs = P.run('JOBS.length');
life(P, { cash: 1234 });
assert.equal(P.run('birthYear(s)'), 2026);
assert.equal(P.run('eraRate(s)'), 1);
assert.equal(P.run('eraCurrency(s)'), null);
assert.equal(P.run('money(s,1234)').replace(/\s/g, ' '), '1.234 €', 'heutiges Format');
assert.equal(P.run('price(s,10)'), 10);
// Gegenwart: alle heutigen Berufe plus die weiteren Berufe aus Etappe 5 und Version 30 (Pfarrer/in), die es heute gibt.
assert.equal(
  P.run('JOBS.length'),
  allJobs +
    P.run('NEW_JOBS25.filter((j) => j[6] <= 2024 && j[7] > 2024).length') +
    P.run('JOBS30.filter((j) => j[6] <= 2024 && j[7] > 2024).length'),
  'Gegenwart: alle heutigen Berufe',
);
assert.ok(!P.run('JOBS.some(j=>j.id==="smith25")'), 'keine historischen Berufe in der Gegenwart');
assert.equal(P.run('VEHICLES[0].name'), 'Gebrauchter Kleinwagen');
assert.ok(!/Zeitgeschehen/.test(P.node('#gameContent').innerHTML), 'keine Zeitkarte in der Gegenwart');
const old = JSON.parse(P.storage.get('lebenswege-v3'));
delete old.era25;
const O = device(new Map([['lebenswege-v3', JSON.stringify(old)]]));
assert.equal(O.run('birthYear(s)'), 2026, 'alter Spielstand lädt');
assert.equal(O.run('s.era25.cur'), 'modern');
assert.equal(O.run('s.cash'), 1234, 'Geld unverändert');

// --- Renaissance: Deutschland 1500 ---
const R = device();
life(R, { startYear: 1500, cash: 10000 }, true);
assert.equal(R.run('birthYear(s)'), 1500);
assert.equal(R.run('s.cash'), 5, 'Startkapital in heutiger Kaufkraft → 5 Gulden');
assert.match(R.run('money(s,1234)'), /^1\.234\sfl$/);
assert.match(R.run('money(s,2.5)'), /^2,50\sfl$/, 'kleine Beträge mit Nachkommastellen');
assert.ok(R.run('price(s,10)') > 0, 'kleine Preise werden nicht kostenlos');
assert.ok(R.run('JOBS.some(j=>j.id==="smith25")'), 'Schmied verfügbar');
assert.ok(!R.run('JOBS.some(j=>j.id==="developer"||j.id==="airlinepilot")'), 'keine modernen Berufe');
assert.ok(R.run('JOBS.find(j=>j.id==="developer")'), 'Nachschlagen findet trotzdem alle Berufe');
assert.ok(!R.run('STUDIES.some(x=>x.id==="cs")'), 'kein Informatikstudium');
assert.equal(R.run('VEHICLES[0].name'), 'Reitpferd');
assert.equal(R.run('PROPERTIES[3].name'), 'Bauernhof');
assert.equal(R.run('GOODS.find(g=>g.orig25&&g.orig25[1]==="Smartphone")[1]'), 'Taschenuhr');
assert.equal(R.run('OUTINGS[0][1]'), 'Theater');
const home = R.node('#gameContent').innerHTML;
assert.match(home, /Zeitgeschehen/);
assert.match(home, /Heiliges Römisches Reich/);
assert.match(home, /Haus Habsburg \(Kaiser\) <i>\(historisch\)<\/i>/);
assert.match(home, /Gulden/);
assert.match(home, /Pferd und Fuhrwerk/);
assert.ok(!R.run('campaignEligible()'), 'keine Wahlen');
assert.match(R.run('politicsView()'), /keine freien Wahlen/);
assert.match(R.run('exchangePage()'), /1602/, 'noch keine Börse');
assert.match(R.run('socialPage()'), /Noch nicht erfunden/);
R.run('eraTimelineModal()');
assert.match(R.dialog(), /Eisenbahn/);
assert.match(
  R.run('eraText(s,"Du gehst aufs Gymnasium und machst den Führerschein.")'),
  /Lateinschule.*Reitunterricht/,
);
assert.ok(R.run('mortality(80,50)') > P.run('mortality(80,50)'), 'früher höhere Sterblichkeit');

// Speichern und neu laden: Jahr und Kataloge bleiben.
const R2 = device(new Map(R.storage));
assert.equal(R2.run('birthYear(s)'), 1500);
assert.equal(R2.run('VEHICLES[0].name'), 'Reitpferd');
assert.ok(R2.run('JOBS.some(j=>j.id==="smith25")'));

// Fiktive gegenüber historischer Monarchie.
const K = device();
life(K, { startYear: 1700, age: 24, cash: 1e6, royalMode: 'monarch' }, true);
const royal = K.run('royalPageV12()');
assert.ok(/Fiktives Königshaus/.test(royal), 'fiktives Haus gekennzeichnet');
assert.ok(/Historisch regiert/.test(royal), 'historische Monarchie genannt');
assert.ok(/Tlr/.test(royal), 'Hofbudget in Talern');

// --- Erfindung: Eisenbahn 1835 ---
const E = device();
life(E, { startYear: 1800, age: 18 }, true);
E.run('s.baseYear=1834;s.startAge=s.age;s.era25.year=1834;render();');
years(E, 1);
assert.equal(E.run('birthYear(s)'), 1835);
assert.match(logText(E), /Neue Erfindung: Eisenbahn/);

// --- Währungsreform 1948: Reichsmark → D-Mark (Ersparnisse 10:1) ---
const W = device();
life(W, { startYear: 1950, age: 30 }, true);
// Ohne Familie: ein zufälliges Erbe würde die Ersparnisse nach der Reform wieder auffüllen.
W.run(`s.baseYear=1946;s.startAge=s.age;s.era25.cur='rm';s.era25.year=1946;s.cash=10000;s.bank=0;s.loan=0;s.invest=0;s.family=[];s.partner=null;
  s.job={id:JOBS[0].id,level:0,salary:3000,performance:60,years:1};render();`);
assert.equal(W.run('eraCurrency(s).name'), 'Reichsmark');
years(W, 1);
assert.equal(W.run('eraCurrency(s).name'), 'Reichsmark');
assert.ok(W.run('s.job.salary') > 3000, 'Löhne steigen mit der Teuerung');
const cashBefore = W.run('s.cash');
years(W, 1);
assert.equal(W.run('eraCurrency(s).name'), 'D-Mark');
assert.match(logText(W), /Währungsreform: Ab jetzt zahlst du in D-Mark/);
assert.ok(W.run('s.cash') < cashBefore * 0.2, 'Ersparnisse schrumpfen bei der Reform');
assert.match(W.run('money(s,100)'), /DM$/);

// --- Wahlrecht: Frauen in der Schweiz erst ab 1971 ---
const C = device();
life(C, { startYear: 1950, country: 'CH', city: 'Bern', age: 40 }, true);
C.run('s.baseYear=1970;s.startAge=s.age;s.era25.year=1970;s.era25.cur=currencyId(s);render();');
assert.match(C.run('politicsView()'), /erst ab 1971/);
years(C, 1);
assert.ok(!/erst ab 1971/.test(C.run('politicsView()')), 'ab 1971 frei');
assert.match(logText(C), /Frauenwahlrecht/);

// --- Länder erst ab ihrer Gründung; Auswandern dorthin vorher gesperrt ---
const A = device();
life(A, { startYear: 1700, age: 30, cash: 1e7 }, true);
A.node('#movecountry').value = 'US';
A.run('moveCountry()');
assert.equal(A.run('s.country'), 'DE');
assert.ok(A.toasts.some((t) => /gibt es im Jahr 1700 noch nicht/.test(t)));

// --- Generationen: Erbe lebt im selben Jahr weiter ---
const G = device();
life(G, { startYear: 1800, age: 60 }, true);
G.run(`const kid=person(s,'child','m',30,'Karl Test',0);s.family.push(kid);years=0;s.alive=false;
  continueChild(kid.id);render();`);
assert.equal(G.run('s.name'), 'Karl Test');
assert.equal(G.run('birthYear(s)'), 1800, 'Erbe im selben Jahr');
assert.equal(G.run('eraCurrency(s).name'), 'Taler');
assert.equal(G.run('VEHICLES[0].name'), 'Reitpferd');

// --- Schulnamen der Epoche ---
const S = device();
life(S, { startYear: 1700, age: 5 }, true);
years(S, 1);
assert.equal(S.run('s.school.type'), 'Grundschule', 'gespeicherter Wert bleibt');
S.run("go('school')");
const schoolHTML = S.node('#gameContent').innerHTML;
assert.ok(/Dorfschule/.test(schoolHTML) && !/Grundschule/.test(schoolHTML), 'Anzeige: Dorfschule');

console.log(
  'PASS: Epochen – Gegenwart unverändert, Renaissance, Währungen, Kataloge, Welt, Monarchien, Erfindungen, Währungsreform, Wahlrecht, Gründungsjahre, Generationen, Schulnamen.',
);
