// Version 26 · Etappe 2: Königswahl (neun Schritte, Mehrheit, Niederlage und erneute Kandidatur), Krönung,
// Kaiserhof, Reichstag mit drei Kollegien und Reichschronik, Kaiserreich 1871 (Kanzler, Bundesrat, Laufbahn).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const hist = (cfg, life = {}) => {
  const D = device();
  D.run(
    `histCreating26=${JSON.stringify(cfg)};` +
      `s=newLife(${JSON.stringify({ name: 'Friedrich von Sachsen', country: 'DE', city: 'X', cash: 0, age: 30, gender: 'm', ...life })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
  return D;
};
const years = (D, n) => {
  for (let i = 0; i < n; i++) D.run('s.event=null;s.eventQueue=[];s.health=100;if(s.alive)yearAdvance(s)');
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');

// --- Wahl mit sieben Kurfürsten: vier Stimmen für die Mehrheit ---
let D = hist({ birth: 1470, estate: 'ruler', terr: 'saxony', house: 'Wettiner' });
D.run('s.cash=price(s,5e6);s.rep=90;startElection26(s,eraYear(s),"Der Kaiser ist gestorben.")');
assert.equal(D.run('s.hist26.w.el.need'), 4);
assert.equal(D.run('s.hist26.w.el.voters.length'), 7);
assert.ok(D.run('s.hist26.w.emp.vac') && !D.run('amEmperor26(s)'), 'Thron vakant');
D.run('render();');
assert.match(D.run('realmView26()'), /Königswahl 1500 läuft/);
D.run('electionModal26()');
assert.match(
  text(D),
  /Thron frei.*Nachricht.*Kandidatur.*Gespräche.*Bewertung.*Abstimmung.*Ergebnis.*Titel.*Krönung/s,
);
assert.match(text(D), /4 von 7 Stimmen/);
D.run('electionCandidacy26(true)');
assert.equal(D.run('s.hist26.w.el.phase'), 'campaign');
// Gespräche: je Kurfürst einmal; Gesandtschaft kostet Privatvermögen
const voters = J(D, 's.hist26.w.el.voters.filter(v=>v!=="saxony")');
const cash0 = D.run('s.cash');
D.run(`electionTalk26('${voters[0]}','envoy')`);
assert.ok(D.run('s.cash') < cash0, 'Gesandtschaft kostet');
D.run(`electionTalk26('${voters[0]}','promise')`);
assert.equal(D.run(`s.hist26.w.el.talks['${voters[0]}']`), 'envoy', 'nur ein Gespräch je Kurfürst');
for (const v of voters.slice(1)) D.run(`electionTalk26('${v}','promise')`);
assert.equal(D.run('s.hist26.w.el.prom'), voters.length - 1, 'Zusagen = Wahlkapitulation');
D.run('electionReform26();electionToVote26();electionHold26()');
const tally = J(D, 's.hist26.lastElection.tally');
assert.equal(
  Object.values(tally).reduce((a, b) => a + b, 0),
  7,
  'alle sieben Stimmen gezählt',
);
assert.match(text(D), /Stimmen/);
const won = D.run('myCrown26(s)');
if (won) {
  assert.ok(Math.max(...Object.values(tally)) >= 4 || D.run('s.hist26.lastElection.round') === 2);
  assert.equal(
    D.run('myTitle26(s)'),
    'Römisch-deutscher König, Kurfürst von Sachsen',
    'König bis zur Krönung',
  );
  D.run('coronation26(true)');
  assert.equal(D.run('myTitle26(s)'), 'Römisch-deutscher Kaiser, Kurfürst von Sachsen');
  assert.ok(J(D, 's.hist26.chron.some(e=>/Krönung im Dom zu Aachen/.test(e.t))'));
  assert.ok(D.run('s.hist26.w.emp.inf') < 60, 'Wahlkapitulation schränkt den Einfluss ein');
}

// --- Erzwungener Sieg und erzwungene Niederlage ---
const forced = (win) => {
  const E = hist({ birth: 1470, estate: 'ruler', terr: 'saxony', house: 'Wettiner' });
  E.run('s.cash=price(s,5e6);startElection26(s,eraYear(s),"Test")');
  E.run('electionCandidacy26(true);electionToVote26()');
  E.run(`electionScore26=(l,el,v,c)=>c.me?${win ? 100 : -100}:0;electionHold26()`);
  return E;
};
D = forced(true);
assert.ok(D.run('myCrown26(s)') && D.run('amEmperor26(s)'));
assert.equal(D.run('s.hist26.lastElection.tally["csaxony"]'), 7);
assert.equal(D.run('s.hist26.w.emp.crowned'), false);
// Kaiserhof
D.run('coronation26(true);kaiserhofModal26()');
assert.match(text(D), /Reichsfinanzen.*Politischer Einfluss.*Ansehen.*Unterstützung der Stände.*Dynastie/s);
assert.match(text(D), /Der Kaiser regiert nicht allein/);
D.run('kaiserOfficesModal26();kaiserAppoint26("vk",0)');
assert.ok(D.run('!!s.hist26.w.emp.off.vk'));
const county = D.run(
  'Object.keys(s.hist26.w.t).find(id=>typeOf26(terrAt26(id,histYear26(s))).group==="county"&&!s.hist26.w.t[id].r.me)',
);
D.run(`kaiserElevate26('${county}')`);
assert.match(
  D.run(`rulerTitle26(terrAt26('${county}',histYear26(s)),'m',histYear26(s))`),
  /^Gefürsteter Graf/,
);
D.run(
  `kaiserElevate26(Object.keys(s.hist26.w.t).filter(id=>id!=='${county}'&&typeOf26(terrAt26(id,histYear26(s))).group==="county")[0])`,
);
assert.equal(J(D, 'Object.values(s.hist26.w.t).filter(t=>t.fu).length'), 1, 'eine Rangerhöhung pro Jahr');
D.run('kaiserGuests26()');
assert.ok(J(D, 's.hist26.chron.some(e=>/Gesandtschaft aus dem/.test(e.t))'));
// Reichstag: drei Kollegien, Kosten, Vor- und Nachteile, Reichschronik
D.run('reichstagModal26()');
assert.match(text(D), /Kurfürstenrat 7.*Fürstenrat.*Städtekollegium.*beratend/s);
assert.match(text(D), /Reichsfinanzen.*Verhältnis Kaiser–Stände.*Erwartete Zustimmung/s);
D.run('s.hist26.w.emp.fin=1e12;rtPropose26("roads")');
assert.match(text(D), /Kurfürstenrat: \d+ dafür, \d+ dagegen/);
assert.equal(J(D, 's.hist26.rt.length'), 1);
const fin = D.run('s.hist26.w.emp.fin');
D.run('rtPropose26("uni")');
assert.equal(J(D, 's.hist26.rt.length'), 1, 'eine Vorlage pro Jahr');
D.run('reichsChronikModal26()');
assert.match(text(D), /Reichstage und Beschlüsse/);
// Beschluss wirkt auf alle Herrschaften
D = forced(true);
D.run('coronation26(true);s.hist26.w.emp.fin=1e12;');
const eco0 = J(D, 'Object.values(s.hist26.w.t).map(t=>t.eco)');
D.run('billLean26=()=>50;rtPropose26("trade")');
assert.ok(D.run('s.hist26.rt[0].ok'));
const eco1 = J(D, 'Object.values(s.hist26.w.t).map(t=>t.eco)');
assert.ok(
  eco1.every((v, i) => v >= eco0[i]),
  'Handel: Wirtschaftskraft steigt',
);

D = forced(false);
assert.ok(!D.run('myCrown26(s)'));
assert.ok(J(D, 's.hist26.chron.some(e=>/erneut antreten/.test(e.t))'), 'verlieren und erneut antreten');
assert.ok(!D.run('!!s.hist26.w.el'));
// Erneute Kandidatur bei der nächsten Wahl
D.run('startElection26(s,eraYear(s),"Test 2")');
assert.ok(D.run('!!s.hist26.w.el') && D.run('canRun26(s)'));

// --- Erbe des Kaisers wird gewählt, nicht automatisch Kaiser ---
D = hist(
  { birth: 1500, estate: 'heir', terr: 'austria', house: 'Habsburger' },
  { name: 'Karl von Österreich', age: 0 },
);
D.run('s.age=25;');
years(D, 1);
D.run('const f=s.family.find(p=>p.role==="father");f.alive=false;f.deathAge=f.age;');
years(D, 1);
assert.equal(D.run('s.hist26.role'), 'ruler');
assert.ok(D.run('!!s.hist26.w.el'), 'Tod des Kaisers → Königswahl');
assert.ok(!D.run('amEmperor26(s)'));
years(D, 1);
assert.ok(!D.run('!!s.hist26.w.el'), 'Wahl spätestens zum Jahreswechsel');

// --- Kurfürst stimmt ab, ohne zu kandidieren ---
D = hist({ birth: 1470, estate: 'ruler', terr: 'brandenburg', house: 'Hohenzollern' });
D.run('startElection26(s,eraYear(s),"Test");electionCandidacy26(false);electionToVote26()');
const pickId = D.run('s.hist26.w.el.cands.filter(c=>!c.me)[0].id');
D.run(`electionMyVote26('${pickId}');electionHold26()`);
assert.equal(D.run('s.hist26.lastElection.votes.brandenburg'), pickId, 'eigene Stimme gezählt');

// --- Reichstag ohne Spielerkrone: Stimme als Reichsstand ---
D = hist({ birth: 1600, estate: 'ruler', terr: 'wuerttemberg', house: 'Württemberger' });
D.run('s.hist26.w.rt={k:"peace",y:eraYear(s)};reichstagModal26()');
assert.match(text(D), /Deine Stimme/);
D.run('rtMyVote26(false)');
assert.equal(D.run('s.hist26.rt[0].mine'), false);
assert.ok(!D.run('!!s.hist26.w.rt'));

// --- Nach 1806 keine Wahl, 1871 erbliche Kaiserwürde mit Preußen ---
D = hist({ birth: 1840, estate: 'ruler', terr: 'brandenburg', house: 'Hohenzollern' }, { age: 31 });
assert.equal(D.run('myTitle26(s)'), 'Deutscher Kaiser, König von Preußen');
D.run('startElection26(s,eraYear(s),"Test")');
assert.ok(!D.run('!!s.hist26.w.el'), 'keine Wahl im Kaiserreich');
D.run('kaiserreichModal26()');
assert.match(text(D), /Reichskanzler.*Otto von Bismarck/s);
assert.match(text(D), /58 Stimmen/);
D.run('krChancellorModal26();krAppointChancellor26(0)');
assert.ok(D.run('!!s.hist26.w.chan'));
D.run('kaiserhofModal26()');
assert.match(text(D), /Kaiserreich/);

// --- Laufbahn im Kaiserreich: Reichstagswahl, Diäten erst ab 1906 ---
D = hist(
  { birth: 1850, estate: 'burgher', terr: 'saxony', house: 'Krämer' },
  { name: 'Paul Krämer', age: 30 },
);
D.run('s.cash=price(s,1e6);s.rep=90;s.edu=90;krCandidate26()');
assert.equal(D.run('s.hist26.kr.cand'), 1881);
const realRandom = Math.random; // Math ist im Testgerät mit Node geteilt
Math.random = () => 0.01;
years(D, 2);
Math.random = realRandom;
assert.ok(D.run('s.hist26.kr.mdr'), 'gewählt');
assert.equal(D.run('myTitle26(s)'), 'Bürger, Mitglied des Reichstags');
const c0 = D.run('s.cash');
years(D, 1);
assert.ok(D.run('s.cash') - c0 < 3000, 'vor 1906 keine Diäten');
D.run('kaiserreichModal26()');
assert.match(text(D), /keine Diäten/);
// Frau: kein Wahlrecht im Kaiserreich
const F = hist(
  { birth: 1850, estate: 'burgher', terr: 'saxony', house: 'Krämer' },
  { name: 'Anna Krämer', gender: 'w' },
);
F.run('kaiserreichModal26()');
assert.doesNotMatch(text(F), /Für den Reichstag kandidieren/);

// --- Viele Jahre im Reich: Wahlen und Hoftage ohne Fehler ---
D = hist(
  { birth: 1356, estate: 'burgher', terr: 'nuernberg', house: 'Krämer' },
  { name: 'Hans Krämer', age: 0 },
);
years(D, 60);
assert.ok(J(D, 's.hist26.chron.some(e=>/Königswahl/.test(e.t))'), 'Königswahlen im Verlauf');
assert.ok(J(D, '(s.hist26.rt||[]).length') > 0, 'Hoftage im Verlauf');
assert.ok(
  !J(
    D,
    's.hist26.chron.some(e=>/wird zum König gewählt/.test(e.t)&&/Margarethe|Anna|Elisabeth|Katharina/.test(e.t))',
  ),
);

console.log(
  'PASS: Kaiserwahl & Reichstag – neun Schritte, 4 von 7 Stimmen, Gespräche und Wahlkapitulation, Sieg, Niederlage und erneute Kandidatur, Krönung, Kaiserhof, Ämter, Rangerhöhung, Reichstag mit drei Kollegien, Reichschronik, Erbe wird gewählt, Kaiserreich 1871, Reichstagslaufbahn.',
);
