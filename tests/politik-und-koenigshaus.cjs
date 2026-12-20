// Etappe 4: Koalitionsverhandlungen, Opposition, Regierungskrisen, Staatsbesuche, Hofämter,
// Regentschaft, Abdankung und Thronverzicht.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const life = (D, cfg = {}) =>
  D.run(
    `s=newLife(${JSON.stringify({ name: 'Test', country: 'DE', city: 'Berlin', cash: 0, age: 40, gender: 'w', ...cfg })});` +
      `ensureLife(s);s.event=null;s.eventQueue=[];s.cash=5e6;render();`,
  );
const years = (D, n) =>
  D.run(
    `for(let i=0;i<${n};i++){s.event=null;s.eventQueue=[];s.used={};yearAdvance(s,{events:false});}render();`,
  );
const fixed = (D, value, code) =>
  D.run(`(()=>{const r=Math.random;Math.random=()=>${value};try{return ${code}}finally{Math.random=r}})()`);
// Politikerin mit festen Sitzen: BU 40, SB 25, ZG 15, FM 12, FP 8.
const politician = (D, rank) =>
  D.run(
    `Object.assign(s.politics,{party:'bu',rank:${rank},paid:true,years:8,support:50,term:4});s.rep=70;` +
      `s.gov.seats={bu:40,sb:25,zg:15,fm:12,fp:8};s.gov.seatParty='bu';s.gov.seatRank=${rank};` +
      `s.gov.coalition=[];s.gov.govt25=null;s.gov.stability=70;ensureSeats();`,
  );

// --- Koalitionsverhandlungen ---
const K = device();
life(K);
politician(K, 4);
assert.ok(K.run('s.gov.govt25.forming'), 'stärkste Partei mit Parteivorsitz verhandelt selbst');
K.run('go("politics","govern");render();');
assert.match(K.node('#gameContent').innerHTML, /Regierungsbildung läuft/);
K.run('coalitionModal()');
assert.match(K.dialog(), /Bereitschaft/);
K.node('#coal-zg').checked = true;
K.run('startTalks25()');
assert.ok(K.run('s.gov.talks25'), '40 + 15 = 55 Sitze: Verhandlung startet');
K.run('cancelTalks25()');
assert.ok(!K.run('s.gov.talks25'), 'abgebrochen');
K.node('#coal-zg').checked = false;
K.node('#coal-fp').checked = true;
K.run('coalitionModal();startTalks25()');
assert.ok(!K.run('s.gov.talks25'), '48 Sitze reichen nicht');
assert.ok(K.toasts.some((t) => /Mehrheit/.test(t)));
K.node('#coal-fp').checked = false;
K.node('#coal-fm').checked = true;
K.run('coalitionModal();startTalks25()');
assert.equal(K.run('s.gov.talks25.partners.length'), 1);
assert.match(K.dialog(), /fordert/);
assert.ok(K.run('concludeTalks25()===undefined && !s.used.coalition'), 'erst alle Forderungen beantworten');
K.run('talkAnswer25(0,true)');
assert.match(K.dialog(), /Zugesagt/);
K.run('concludeTalks25()');
assert.deepEqual(K.run('s.gov.coalition'), ['bu', 'fm']);
assert.ok(K.run('s.gov.govt25.player && !s.gov.govt25.forming'));
assert.equal(K.run('s.gov.contract25.promises[0].law'), 2, 'FM fordert Digitalisierung');
assert.equal(K.run('s.gov.contract25.ministries.Wirtschaft'), 'fm');
// Zusage einlösen stabilisiert, gebrochene Zusagen kosten Stabilität
K.run('s.gov.stability=60;');
fixed(K, 0.99, 'voteGameLaw(2)');
assert.ok(K.run('s.gov.laws[0].passed'));
assert.ok(K.run('s.gov.contract25.promises[0].done'));
assert.ok(K.run('s.gov.stability') > 60);
// Abgelehnte Forderung → Partner springt ab
const K2 = device();
life(K2);
politician(K2, 4);
K2.node('#coal-sb').checked = true;
K2.run(
  'coalitionModal();startTalks25();s.gov.talks25.partners[0].will=40;talkAnswer25(0,false);concludeTalks25()',
);
assert.deepEqual(K2.run('s.gov.coalition'), [], 'Verhandlungen gescheitert');
assert.ok(K2.run('s.log.some(x=>/gescheitert/.test(x.text))'));

// --- Regierungskrise → Koalitionsbruch → Minderheitsregierung → Neuwahl ---
K.run('s.gov.stability=30;delete s.gov.crisis25;');
K.run('politicsYear25(s)');
assert.ok(K.run('s.gov.crisis25'), 'Krise beginnt unter 35 %');
K.run('go("politics","govern");render();');
assert.match(K.node('#gameContent').innerHTML, /Regierungskrise/);
assert.match(K.node('#gameContent').innerHTML, /Vertrauensfrage/);
K.run('s.gov.crisis25.year-=1;s.gov.stability=10;politicsYear25(s)');
assert.deepEqual(K.run('s.gov.coalition'), ['bu'], 'FM verlässt die Koalition');
assert.ok(K.run('s.gov.minority25'), '40 Sitze: Minderheitsregierung');
assert.ok(!K.run('s.gov.contract25.promises.length'), 'Zusagen an FM entfallen');
K.run('s.gov.stability=10;startCrisis25(s);s.gov.crisis25.year-=1;politicsYear25(s)');
assert.ok(K.run('(s.gov.elections25||[]).length===1'), 'Neuwahl');
assert.ok(
  K.run('!s.gov.crisis25 && !s.gov.minority25'),
  'nach der Neuwahl keine Krise und keine Minderheitsregierung',
);
assert.equal(K.run('Object.values(s.gov.seats).reduce((a,b)=>a+b,0)'), 100);
// Vertrauensfrage gewinnen / verlieren
const V = device();
life(V);
politician(V, 5);
V.node('#coal-sb').checked = true;
V.run('coalitionModal();startTalks25();talkAnswer25(0,true);concludeTalks25();s.used={};');
// Neue Sitzverteilung (z. B. Wechsel ins Kanzleramt): alte Krise und Minderheit verfallen
V.run('s.gov.crisis25={kind:"x"};s.gov.minority25=true;s.gov.seatRank=4;ensureSeats();');
assert.ok(V.run('!s.gov.crisis25 && !s.gov.minority25 && s.gov.govt25.forming'));
V.run('s.gov.seats={bu:40,sb:25,zg:15,fm:12,fp:8};s.gov.seatRank=5;s.gov.govt25=null;');
V.node('#coal-sb').checked = true;
V.run('coalitionModal();startTalks25();talkAnswer25(0,true);concludeTalks25();s.used={};');
assert.deepEqual(V.run('s.gov.coalition'), ['bu', 'sb']);
V.run('s.gov.stability=40;startCrisis25(s);confidenceVote25()');
assert.ok(V.run('!s.gov.crisis25 && s.gov.stability>=60'), 'Vertrauensfrage gewonnen');
V.run('s.used={};s.gov.seats={bu:30,sb:22,zg:20,fm:18,fp:10};s.gov.stability=0;confidenceVote25()');
assert.ok(V.run('s.log.some(x=>/verlierst die Vertrauensfrage/.test(x.text))'));
assert.ok(V.run('s.gov.elections25.length===1'));
// Minister entlassen in der Krise
const M = device();
life(M);
politician(M, 4);
M.node('#coal-sb').checked = true;
M.run('coalitionModal();startTalks25();talkAnswer25(0,true);concludeTalks25();');
M.run(
  'cabinet23(s).Finanzen={name:"A",skill:90};cabinet23(s).Bildung={name:"B",skill:41};startCrisis25(s);s.gov.stability=40;dismissMinister25()',
);
assert.ok(M.run('!cabinet23(s).Bildung && cabinet23(s).Finanzen'), 'schwächstes Mitglied geht');
assert.equal(M.run('s.gov.stability'), 48);

// --- Opposition ---
const O = device();
life(O);
politician(O, 3);
O.run('s.politics.party="fp";s.gov.seatParty="fp";s.gov.govt25=null;ensureSeats();');
assert.ok(O.run('opposition25(s)'), 'FP regiert nicht mit');
assert.deepEqual(O.run('s.gov.govt25.parties'), ['bu', 'fm'], 'BU sucht den nächsten Partner');
O.run('go("politics","govern");render();');
assert.match(O.node('#gameContent').innerHTML, /Große Anfrage/);
O.run('s.gov.stability=60;');
O.run("oppAction25('a')");
assert.equal(O.run('s.gov.stability'), 54);
O.run("oppAction25('a')");
assert.equal(O.run('s.gov.stability'), 54, 'nur einmal pro Jahr');
O.run('noConfidence25()');
assert.ok(!O.run('s.used.opp25c'), 'Misstrauensvotum erst unter 50 %');
O.run('s.gov.stability=5;');
fixed(O, 0.99, 'noConfidence25()');
assert.ok(O.run('s.gov.elections25?.length===1'), 'Regierung gestürzt, Neuwahl');
assert.match(O.dialog(), /Misstrauensvotum/);
// Mandat verlieren bei schwacher Neuwahl
O.run('s.politics.support=0;snapElection25(s,"Test")');
assert.ok(O.run('s.politics.rank===0||s.gov.seats.fp>=15'));
// Kaiserzeit: Wahlrecht blockiert → keine Regierungsjahre
const H = device();
H.run(
  `eraSetupStart25=1600;eraStartChoice=1600;s=newLife({name:'Alt',country:'DE',city:'Berlin',cash:0,age:40,gender:'m'});eraSetupStart25=null;eraStartChoice=null;ensureLife(s);`,
);
politician(H, 4);
H.run('s.gov.stability=10;politicsYear25(s)');
assert.ok(!H.run('s.gov.crisis25'), 'ohne Wahlrecht keine Regierungskrise');

// --- Staatsbesuche ---
V.run('s.used={};s.politics.rank=5;s.politics.paid=true;');
assert.ok(V.run('canVisit25(s)'));
V.run('go("politics");render();');
assert.match(V.node('#gameContent').innerHTML, /Staatsbesuche/);
V.run('visitsModal25()');
assert.match(V.dialog(), /reale Staaten/, 'Gegenwart: reale, nicht historische Staaten');
assert.doesNotMatch(V.dialog(), /Deutschland/, 'eigenes Land nicht in der Liste');
const cash0 = V.run('s.cash');
fixed(V, 0.99, 'stateVisit25("FR",0)');
assert.ok(V.run('s.visits25.rel.FR') === 60, 'Bankett: Beziehung +10');
assert.ok(V.run('s.cash') < cash0);
fixed(V, 0.99, 'stateVisit25("IT",0)');
assert.ok(!V.run('s.visits25.rel.IT'), 'nur ein Staatsbesuch pro Jahr');
V.run('s.used={};');
fixed(V, 0, 'stateVisit25("GB",1)');
assert.equal(V.run('s.visits25.rel.GB'), 44, 'Fauxpas');
// Gegenbesuch
V.run('s.visits25.incoming={k:"FR",year:eraYear(s)};receiveVisit25(2)');
assert.ok(V.run('s.visits25.rel.FR===68 && !s.visits25.incoming'));
V.run('s.visits25.incoming={k:"GB",year:eraYear(s)-1};visitsYear25(s)');
assert.ok(V.run('s.visits25.rel.GB===40'), 'nicht empfangen: −4');
// Historische Länder: 1600 gibt es die USA noch nicht, Frankreich heißt Königreich
const HV = device();
HV.run(
  `eraSetupStart25=1600;eraStartChoice=1600;s=newLife({name:'Kron',country:'DE',city:'Berlin',cash:1e6,age:30,gender:'w',royalMode:'monarch'});eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.cash=1e7;`,
);
assert.ok(HV.run('canVisit25(s)'));
assert.ok(!HV.run('foreignStates25(s).includes("US")'));
HV.run('visitsModal25()');
assert.match(HV.dialog(), /historische Staaten des Jahres 1600/);
assert.match(HV.dialog(), /Monarchie: .*\(historisch\)/);
assert.doesNotMatch(HV.dialog(), /Wirtschaftsforum/);
HV.run('visitModal25("FR")');
assert.doesNotMatch(HV.dialog(), /Wirtschaftsforum/, 'Wirtschaftsforum erst ab 1950');
assert.match(HV.dialog(), /Handelsdelegation/);

// --- Hofämter ---
const R = device();
life(R, { name: 'Kira Krone', city: 'Potsdam', cash: 1e6, age: 30, royalMode: 'monarch' });
R.run('s.cash=1e7;s.health=50;s.happy=50;');
R.run('go("career","royal");render();');
const royalHtml = R.node('#gameContent').innerHTML;
assert.match(royalHtml, /Hofämter/);
assert.match(royalHtml, /Staatsbesuche/);
assert.match(royalHtml, /Fiktives Königshaus/);
R.run('courtModal25()');
assert.doesNotMatch(R.dialog(), /Hofnarr/, 'Hofnarr gibt es heute nicht mehr');
assert.match(R.dialog(), /Pressesprecher/);
R.run(
  'courtHire25("physician");courtCandidates25[0].skill=100;courtCandidates25[0].loyalty=80;courtAppoint25("physician",0)',
);
R.run('courtHire25("guard");courtCandidates25[1].loyalty=90;courtAppoint25("guard",1)');
assert.ok(R.run('s.royal.court25.physician.skill===100 && s.royal.court25.guard'));
const pay = R.run('s.royal.court25.physician.pay+s.royal.court25.guard.pay'),
  before = R.run('s.cash');
R.run('courtYear25(s)');
assert.equal(R.run('s.health'), 53, 'Leibarzt: Gesundheit +3');
assert.equal(R.run('Math.round(s.cash)'), Math.round(before - pay), 'Gehälter gezahlt');
// Illoyales Personal: Skandal
R.run('s.royal.court25.physician.loyalty=10;delete s.royal.court25.guard;');
const press = R.run('s.royal.public16.press');
fixed(R, 0, 'courtYear25(s)');
assert.ok(!R.run('s.royal.court25.physician'), 'verlässt den Dienst');
assert.ok(R.run('s.royal.public16.press') < press, 'Medienbild sinkt');
assert.ok(R.run('s.log.some(x=>/Boulevardpresse/.test(x.text))'));
// Kein Geld → Personal geht
R.run('courtHire25("chef");courtAppoint25("chef",0);s.cash=0;courtYear25(s)');
assert.ok(!R.run('s.royal.court25.chef'));
// 1600: Hofnarr ja, Pressesprecher nein
HV.run('courtModal25()');
assert.match(HV.dialog(), /Hofnarr/);
assert.doesNotMatch(HV.dialog(), /Pressesprecher/);

// --- Abdankung zugunsten eines gewählten Kindes ---
R.run(
  `s.family.push({id:'k1',name:'Anna Krone',role:'child',age:20,alive:true,gender:'w'},{id:'k2',name:'Ben Krone',role:'child',age:9,alive:true,gender:'m'});`,
);
R.run('abdicationModal19()');
assert.match(R.dialog(), /mit Regentschaft/);
R.node('#abd25heir').value = 'k2';
R.node('#abd25why').value = '1';
R.run('abdicate25()');
assert.equal(R.run('s.royal.rank'), 1);
assert.equal(R.run('s.royal.abdication25.heir'), 'Ben Krone', 'jüngeres Kind gewählt');
assert.equal(R.run('s.royal.abdication25.reason'), 'Platz für die nächste Generation');
assert.equal(R.run('s.family.find(p=>p.id==="k2").royalRank'), 0);
assert.equal(R.run('s.family.find(p=>p.id==="k2").job'), 'Königliche Regentschaft');
assert.equal(R.run('abdicationHeir25'), null);
assert.equal(R.run('royalHeir(s).id'), 'k1', 'danach wieder normale Thronfolge');

// --- Regentschaft für minderjährige Monarchen ---
const G = device();
life(G, { name: 'Leo Krone', city: 'Potsdam', cash: 1e6, age: 12, gender: 'm', royalMode: 'monarch' });
// Ein Monarchie-Start beginnt mit 18; minderjährig wird man über die Thronfolge (continueChild).
G.run('s.age=12;s.family.forEach(p=>{if(p.role==="mother")p.alive=true});ensureLife(s);');
assert.equal(G.run('s.royal.rank'), 0);
assert.ok(G.run('s.royal.regency25'), 'Regentschaft beginnt');
assert.ok(G.run('s.log.some(x=>/regiert/.test(x.text))'));
G.run('go("career","royal");render();');
assert.match(G.node('#gameContent').innerHTML, /Regentschaft/);
G.run('s.royal.regency25.loyalty=50;regentTalk25()');
assert.equal(G.run('s.royal.regency25.loyalty'), 58);
G.run('s.royal.regency25.id="x";s.royal.respect=40;s.used={};regentReplace25()');
assert.equal(G.run('s.royal.regency25.id'), 'x', 'ab 14 und mit Ansehen');
G.run('s.age=14;s.royal.respect=70;regentReplace25()');
assert.equal(G.run('s.royal.regency25.name'), 'Regentschaftsrat');
// Untreuer Regent zweigt Geld ab
G.run('s.royal.regency25.loyalty=0;s.royal.regency25.skill=55;');
const budget = G.run('s.royal.crownBudget');
fixed(G, 0, 'regencyYear25(s)');
assert.ok(G.run('s.royal.crownBudget') < budget);
// Mit 18 endet die Regentschaft
G.run('s.age=17;');
years(G, 1);
assert.ok(!G.run('s.royal.regency25'));
assert.equal(G.run('s.royal.regencies25.length'), 1);
assert.ok(G.run('s.log.some(x=>/Du regierst jetzt selbst/.test(x.text))'));

// --- Thronverzicht ---
const T = device();
life(T, { name: 'Tom Krone', city: 'Potsdam', cash: 1e6, age: 25, gender: 'm', royalMode: 'monarch' });
T.run('s.royal.rank=1;s.royal.succession=true;s.royal.parentId="p";go("career","royal");render();');
assert.match(T.node('#gameContent').innerHTML, /Thronverzicht/);
T.run('renounce25()');
assert.ok(T.run('!s.royal.succession && s.royal.renounced25'));

// --- Alte Spielstände und Jahreswechsel ---
const A = device();
life(A);
A.run(
  's.politics.party="bu";s.politics.rank=4;s.politics.paid=true;s.gov.coalition=["bu","sb"];s.gov.seats={bu:30,sb:25,zg:20,fm:15,fp:10};s.gov.seatParty="bu";s.gov.seatRank=4;delete s.gov.govt25;',
);
A.run('ensureSeats()');
assert.ok(
  A.run('s.gov.govt25.player && s.gov.govt25.parties.join()==="bu,sb"'),
  'alte Koalition bleibt Regierung',
);
A.run('s.age=30;'); // unter 50 kein Sterberisiko
years(A, 8);
assert.ok(A.run('s.alive && Object.values(s.gov.seats).reduce((a,b)=>a+b,0)===100'));
const json = A.run('JSON.stringify(s)');
const B = device();
B.run(
  's=JSON.parse(' +
    JSON.stringify(json) +
    ');ensureLife(s);s.politics.rank=4;s.politics.paid=true;go("politics","govern");render();',
);
assert.match(B.node('#gameContent').innerHTML, /Sitzverteilung/);

console.log(
  'PASS: Politik & Königshaus – Koalitionsverhandlungen, Vertrag, Krisen, Koalitionsbruch, Neuwahl, Vertrauensfrage, Opposition, Misstrauensvotum, Staatsbesuche, Hofämter, Abdankung, Regentschaft, Thronverzicht, alte Spielstände.',
);
