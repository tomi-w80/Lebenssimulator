// Etappe 5: weitere Berufe, Bewerbungs- und Beförderungsgespräche, Stammbaum, Familienunternehmen,
// Staatsbürgerschaft und Einbürgerung, Lebensrekorde und neue Erfolge.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const life = (D, cfg = {}) =>
  D.run(
    (cfg.startYear ? `eraSetupStart25=${cfg.startYear};eraStartChoice=${cfg.startYear};` : '') +
      `s=newLife(${JSON.stringify({ name: 'Test', country: 'DE', city: 'Berlin', cash: 0, age: 30, gender: 'w', ...cfg })});` +
      `eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];s.cash=price(s,500000);render();`,
  );
const fixed = (D, value, code) =>
  D.run(`(()=>{const r=Math.random;Math.random=()=>${value};try{return ${code}}finally{Math.random=r}})()`);
const got = (D, id) => D.run(`(checkAchievements(s), s.achievements.includes(${JSON.stringify(id)}))`);
const has = (D, id) => D.run(`JOBS.some((j) => j.id === ${JSON.stringify(id)})`);

// --- Weitere Berufe nur in ihrer Zeit ---
const P = device();
life(P);
assert.ok(has(P, 'photographer25') && has(P, 'gamedev25') && has(P, 'climate25'), 'heute verfügbar');
assert.ok(!has(P, 'printer25'), 'Buchdruck endet 1990');
assert.equal(P.run('JOBS.find((j) => j.id === "gamedev25").sector'), 'Weitere Berufe');
const H = device();
life(H, { startYear: 1600 });
assert.ok(has(H, 'watchmaker25') && has(H, 'printer25') && has(H, 'sailor25'));
assert.ok(!has(H, 'photographer25') && !has(H, 'radio25'), 'Fotografie erst ab 1850');
// Historische Berufe ohne Voraussetzung sind für alle zugänglich (früher: leeres requires-Array)
for (const id of ['watchmaker25', 'printer25', 'smith25', 'farmhand25'])
  assert.ok(H.run(`hasQualification(s, JOBS.find((j) => j.id === ${JSON.stringify(id)}))`), id);
H.run('s.age=40;jobModal("smith25")');
assert.match(H.dialog(), /Bewerbungsgespräch: Schmied/);
fixed(H, 0.5, '(interviewAnswer25(0), interviewAnswer25(0), interviewAnswer25(0))');
assert.equal(H.run('s.job?.id'), 'smith25', '1600 als Schmied/in eingestellt');
H.run('s.job=null;');

// --- Bewerbungsgespräch: drei Fragen, Ergebnis aus Antworten und Erfahrung ---
P.run('s.edu=80;s.rep=60;');
P.run('jobModal("sales")');
assert.match(P.dialog(), /Frage 1 von 3/);
fixed(P, 0.5, '(interviewAnswer25(0), interviewAnswer25(0), interviewAnswer25(0))');
assert.equal(P.run('s.job?.id'), 'sales', 'eingestellt');
assert.equal(P.run('s.job.performance'), 62, 'gutes Gespräch: besserer Start');
assert.equal(P.run('s.interviews25'), 1);
const Q = device();
life(Q);
Q.run('s.edu=0;s.rep=0;s.workYears=0;jobModal("sales")');
fixed(Q, 0.5, '(interviewAnswer25(2), interviewAnswer25(2), interviewAnswer25(2))');
const worst = Q.run('JSON.stringify(interview25)');
assert.equal(worst, 'null');
assert.ok(!Q.run('s.job'), 'Absage');
assert.ok(Q.run('s.log.some((x) => /nicht erfolgreich/.test(x.text))'));
Q.run('jobModal("sales")');
assert.ok(
  Q.toasts.some((t) => /dieses Jahr schon/.test(t)),
  'nur ein Gespräch pro Arbeitgeber und Jahr',
);
// Epochenfragen: 1600 kein „fachlich auf dem Laufenden“, 2026 kein „bürgen“
for (let i = 0; i < 20; i++) {
  assert.ok(!H.run('interviewQuestions25(s).some((q) => /Laufenden/.test(q[0]))'));
  assert.ok(!P.run('interviewQuestions25(s).some((q) => /bürgen/.test(q[0]))'));
}
// Königshaus: keine normalen Bewerbungen
const R = device();
life(R, { royalMode: 'monarch', city: 'Potsdam' });
R.run('jobModal("sales")');
assert.ok(R.toasts.some((t) => /Adelsmodus/.test(t)));

// --- Beförderungsgespräch mit Konkurrenz ---
P.run('s.job.performance=90;s.job.years=3;s.used={};workAction("promote")');
assert.match(P.dialog(), /Beförderungsgespräch/);
assert.equal(P.run('s.job.level'), 0, 'noch nicht befördert');
fixed(P, 0, 'promotionAnswer25(3,"Kim Rival")');
assert.equal(P.run('s.job.level'), 1, 'befördert');
P.run('s.job.performance=80;s.job.years=9;s.used={};workAction("promote")');
fixed(P, 0.99, 'promotionAnswer25(-2,"Kim Rival")');
assert.equal(P.run('s.job.level'), 1, 'Konkurrenz gewinnt');
assert.ok(P.run('s.used.promote && s.log.some((x) => /geht an Kim Rival/.test(x.text))'));
// Ohne Voraussetzungen bleibt die bisherige Meldung
P.run('s.used={};s.job.performance=20;workAction("promote")');
assert.ok(P.toasts.some((t) => /Leistung von mindestens 80/.test(t)));

// --- Stammbaum ---
P.run(
  's.generation=2;s.dynasty=[{name:"Ahn Alt",generation:1,age:77,estate:1000,company:"Alt & Söhne",year:1950}];',
);
P.run('s.family.push({id:"c1",name:"Kai Test",role:"child",age:20,alive:true,gender:"m"});');
P.run('go("family","tree");render();');
const tree = P.node('#gameContent').innerHTML;
assert.match(tree, /Stammbaum/);
assert.match(tree, /Stammlinie/);
assert.match(tree, /Ahn Alt/);
assert.match(tree, /1873–1950/, 'Lebensdaten des Vorfahren');
assert.match(tree, /🏢 Alt &amp; Söhne/);
assert.match(tree, /Opa|Oma|Großvater|Großmutter/);
assert.match(tree, /Oma|Großmutter/, 'auch eingeheiratete Großmütter mit Bezeichnung');
assert.match(tree, /tree293-card me/);
assert.match(tree, /personModal\(&quot;c1&quot;\)/, 'Kinder sind anklickbar');

// --- Familienunternehmen ---
const C = device();
life(C);
C.run(
  's.company={id:"c1",name:"Testfirma",industry:"restaurant",cash:price(s,5000000),sites:2,employees:20,wage:salary(s,30000),ceoPay:salary(s,40000),share:10000,morale:70,performance:60,demand:70,products:[newBusinessProduct(s,BUSINESS_INDUSTRIES[0],"A","A")],investors:[],reports:[],years:4,lastFundAge:-1,offerAge:-1,offers:[],teamAge:-1,bonusAge:-1,advisorAge:-1};',
);
C.run(
  's.family.push({id:"k1",name:"Lia Test",role:"child",age:22,alive:true,gender:"w"},{id:"k2",name:"Max Test",role:"child",age:19,alive:true,gender:"m"});',
);
C.run('go("career","company");render();');
assert.match(C.node('#gameContent').innerHTML, /Zum Familienunternehmen machen/);
C.run('familyBusinessStart25()');
assert.equal(C.run('s.company.family25.generation'), 1);
C.run('familyStaffToggle25("k2")');
assert.deepEqual(C.run('s.company.family25.members'), ['k2']);
assert.match(C.run('s.family.find((p) => p.id === "k2").job'), /Familienunternehmen Testfirma/);
const cash0 = C.run('s.company.cash'),
  morale0 = C.run('s.company.morale');
C.run('familyBusinessYear25(s)');
assert.ok(C.run('s.company.cash') < cash0, 'Gehalt aus der Firmenkasse');
assert.ok(C.run('s.company.morale') > morale0);
C.run('setSuccessor25("k2")');
C.run('go("career","company");render();');
assert.match(C.node('#gameContent').innerHTML, /Max Test übernimmt alle Anteile/);
// Nachfolger erbt alle Anteile, obwohl das Testament die Schwester bevorzugt
C.run('s.will="k1";');
assert.equal(C.run('nextCompanyShare(s,"k2",1)'), 10000);
assert.equal(
  C.run('nextCompanyShare(s,"k1",1e15)'),
  7000,
  'andere Kinder: normaler Erbanteil (Testament 70 %)',
);
C.run('s.country="US";s.citizen25.list=["DE"];s.alive=false;continueChild("k2")');
assert.equal(C.run('s.name'), 'Max Test');
assert.equal(C.run('s.company.share'), 10000);
assert.equal(C.run('s.company.family25.generation'), 2);
assert.ok(C.run('s.log.some((x) => /2. Generation/.test(x.text))'));
assert.deepEqual(C.run('s.citizen25.list'), ['DE', 'US'], 'in den USA geboren: Geburtsortprinzip');
assert.ok(got(C, 'familyfirm25'));

// --- Auswandern, Staatsbürgerschaft, Einbürgerung ---
const E = device();
life(E);
assert.deepEqual(E.run('s.citizen25.list'), ['DE']);
E.node('#movecountry').value = 'US';
E.node('#movecity').value = 'Boston';
E.run('moveCountry()');
assert.equal(E.run('s.country'), 'US');
assert.ok(E.run('!isCitizen25(s)'), 'Ausländer/in');
assert.ok(E.run('s.log.some((x) => /Ausländer\\/in/.test(x.text))'));
E.run('s.politics.party="bu";s.politics.years=5;s.politics.rank=0;');
assert.match(E.run('campaignEligible(s,1)'), /Staatsbürgerschaft/, 'ohne Pass keine Kandidatur');
E.run('citizenshipModal25()');
assert.match(E.dialog(), /disabled/, 'Einbürgerung erst nach 5 Jahren');
E.run('naturalize25(true)');
assert.ok(E.run('!isCitizen25(s)'));
E.run('s.citizen25.residence.since-=5;citizenshipModal25()');
assert.match(E.dialog(), /Einbürgerung beantragen/);
E.run('naturalizeModal25()');
assert.match(E.dialog(), /Welche Staatsform/);
const fee = E.run('price(s,1200)'),
  c0 = E.run('s.cash');
E.run('naturalize25(false)');
assert.ok(
  E.run('!isCitizen25(s)') && E.run('s.cash') === c0 - fee,
  'falsche Antwort: abgelehnt, Gebühr fällig',
);
E.run('naturalize25(true)');
assert.deepEqual(E.run('s.citizen25.list'), ['DE', 'US'], 'Doppelpass erlaubt');
assert.equal(E.run('campaignEligible(s,1)'), '');
assert.ok(got(E, 'citizen25'));
assert.ok(
  !E.run('dualAllowed25("DE",2010)') &&
    E.run('dualAllowed25("DE",2024)') &&
    !E.run('dualAllowed25("JP",2026)'),
);
// Japan: alte Staatsbürgerschaft wird abgegeben
E.node('#movecountry').value = 'JP';
E.node('#movecity').value = 'Tokio';
E.run('moveCountry();s.citizen25.residence.since-=6;naturalize25(true)');
assert.deepEqual(E.run('s.citizen25.list'), ['JP']);
assert.equal(E.run('s.citizen25.countries.length'), 3);
assert.ok(got(E, 'travel25'));
E.run('go("family");render();');
assert.match(E.node('#gameContent').innerHTML, /Staatsbürgerschaft/);

// --- Lebensrekorde (geräteweit, heutige Kaufkraft) ---
const store = new Map();
const A = device(store);
life(A);
A.run('s.cash=price(s,100000);recordsYear25(s)');
assert.ok(A.run('s.records25.wealth.v') > 0);
const first = JSON.parse(store.get('lebensmanager-rekorde-v25'));
assert.equal(first.wealth.name, 'Test');
const B = device(store);
life(B, { name: 'Neu Reich', startYear: 1850 });
B.run('s.cash=price(s,50000000);s.bank=0;');
const broken = B.run('recordsYear25(s).map((b) => b[1])');
assert.ok(broken.includes('Höchstes Vermögen'), 'neuer Bestwert');
assert.ok(B.run('s.log.some((x) => /Neuer Bestwert/.test(x.text))'));
const best = JSON.parse(store.get('lebensmanager-rekorde-v25')).wealth;
assert.equal(best.name, 'Neu Reich');
assert.ok(
  Math.abs(best.v - B.run('Math.round(netWorth(s) / eraRate(s))')) <= 1,
  '1850 in heutige Kaufkraft umgerechnet',
);
B.run('recordsModal25()');
assert.match(B.dialog(), /heutige Kaufkraft/);
assert.match(B.dialog(), /Neu Reich/);
assert.deepEqual(B.run('recordsYear25(s)'), [], 'eigener Rekord zählt nicht doppelt');
B.run('s.alive=false;go("life");render();');

// --- Neue Erfolge und Gruppe ---
assert.ok(P.run('ACHIEVEMENT_GROUPS.includes("Epochen & Welt")'));
assert.ok(got(H, 'early25'), 'Leben vor 1800');
P.run('achievementsModal()');
assert.match(P.dialog(), /Zeitreise/);

// --- Alte Spielstände ---
const O = device();
life(O);
O.run('delete s.citizen25;delete s.records25;const j=JSON.stringify(s);s=JSON.parse(j);ensureLife(s);');
assert.deepEqual(O.run('s.citizen25.list'), ['DE'], 'Pass des Wohnlands für alte Spielstände');
O.run('for(let i=0;i<5;i++){s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});}render();');
assert.ok(O.run('!!s.records25'));

console.log(
  'PASS: Familie, Beruf & Rekorde – neue Berufe je Epoche, Bewerbungs- und Beförderungsgespräche, Stammbaum, Familienunternehmen mit Nachfolge, Auswanderung, Einbürgerung, Doppelpass, Geburtsortprinzip, Lebensrekorde, Erfolge, alte Spielstände.',
);
