// Version 26 · Etappe 3: Prinzenerziehung, Heiratsverhandlungen, Erbansprüche und Personalunion,
// Dynastie, Diplomatie, Hofstaat sowie Schlösser und Residenz im historischen Modus.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
// Jeder Aufruf in einem eigenen Block, damit sich const-Namen der Testschritte nicht stören.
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
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();` +
      // Ab 28.1 vereint fast jede Heirat die Länder; hier geht es um die Regeln aus Version 26.
      `if(typeof unionOk27==='function')unionOk27=()=>false;`,
  );
  return D;
};
const years = (D, n) => {
  for (let i = 0; i < n; i++) D.run('s.event=null;s.eventQueue=[];s.health=100;if(s.alive)yearAdvance(s)');
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');
// Eine fremde Erbherrschaft mit Herrscher (Spielfigur) wählen – eine, die sich nicht durch Heirat vereint (27.4+).
const otherLand = (D) =>
  D.run(
    `Object.keys(s.hist26.w.t).find(id=>{const t=terrAt26(id,histYear26(s)),r=s.hist26.w.t[id].r;` +
      `return id!==s.hist26.terr&&t&&r&&!r.me&&!r.fam&&hereditary26(t)&&terrRank26(id,histYear26(s))>=45&&s.hist26.w.emp?.tid!==id&&!(typeof unionOk27==='function'&&unionOk27(s,{key:'k:'+id,tid:id}))})`,
  );

// --- 1. Erziehung eines Thronfolgers: Privatlehrer, Eltern zahlen, Sprachen, Kavalierstour ---
let D = hist(
  { birth: 1640, estate: 'heir', terr: 'saxony', house: 'Wettiner' },
  { age: 0, name: 'Johann von Sachsen' },
);
assert.equal(D.run('s.hist26.role'), 'heir');
assert.ok(!D.run('inEducation26(s)'), 'Babys haben noch keinen Unterricht');
years(D, 7);
assert.ok(D.run('inEducation26(s)'), 'ab 6 Jahren Erziehung am Hof');
assert.match(D.run('realmView26()'), /Hof und Dynastie.*Erziehung am Hof/s);
D.run('eduModal26()');
assert.match(text(D), /Privatlehrer unterrichten dich.*Kosten tragen deine Eltern/s);
assert.match(
  text(D),
  /Sprachen.*Geschichte.*Diplomatie und Staatskunde.*Militärische Ausbildung.*Höfische Ausbildung/s,
);
D.run("eduFocus26('mil')");
assert.notEqual(D.run('s.hist26.eduFocus26'), 'mil', 'Militär erst ab 12');
D.run("eduFocus26('dipl')");
assert.equal(D.run('s.hist26.eduFocus26'), 'dipl');
const dipl0 = D.run('edu26(s).dipl');
years(D, 3);
assert.ok(D.run('edu26(s).dipl') >= dipl0 + 3 * 7, 'Schwerpunkt bringt mehr Fortschritt');
assert.equal(
  D.run(
    "const ps=s.family.filter(p=>['father','mother'].includes(p.role)&&p.alive);ps.forEach(p=>p.wealth=price(s,1e6));" +
      'eduYear26(s);Math.round((ps.length*price(s,1e6)-ps.reduce((n,p)=>n+p.wealth,0))*100)/100',
  ),
  D.run('price(s,6000)'),
  'die Eltern tragen die Kosten',
);
assert.ok(D.run('edu26(s).langs.length') >= 1, 'erste Sprache gelernt');
assert.equal(J(D, 'edu26(s).langs')[0], 'Latein');
D.run('courtVisit26()');
assert.equal(D.run('s.hist26.met26.length'), 1, 'Hofbesuch: andere Familie kennengelernt');
D.run('courtVisit26()');
assert.equal(D.run('s.hist26.met26.length'), 1, 'ein Hofbesuch pro Jahr');
years(D, 6);
assert.ok(D.run('s.age') >= 16 && D.run('histYear26(s)') >= 1600);
const cashTour = D.run('s.cash');
D.run('grandTour26()');
assert.ok(D.run('edu26(s).tour'), 'Kavalierstour gemacht');
assert.equal(D.run('s.cash'), cashTour, 'unter 18 zahlen die Eltern die Kavalierstour');
D.run('grandTour26()');
assert.match(D.run('s.hist26.chron.map(c=>c.t).join("|")'), /Kavalierstour/);

// Bürger haben keine höfische Erziehung und keine Kavalierstour vor 1600.
D = hist({ birth: 1500, estate: 'burgher', terr: null }, { age: 8, name: 'Hans Müller' });
assert.ok(!D.run('inEducation26(s)'), 'Bürgerkinder: keine Prinzenerziehung');
assert.doesNotMatch(D.run('realmView26()'), /Erziehung am Hof/);
D = hist({ birth: 1500, estate: 'gentry', terr: null }, { age: 16, name: 'Konrad von Stein' });
D.run('eduModal26()');
assert.doesNotMatch(text(D), /Kavalierstour/, 'Kavalierstour erst ab 1600');

// --- 2. Heiratsverhandlungen mit Prüfungen ---
D = hist({ birth: 1470, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 24 });
D.run('s.cash=price(s,5e6)');
let land = otherLand(D);
// Erbfolge über Töchter festlegen, damit die Prüfung den Erbanspruch zeigen kann
D.run(
  `const t=terrAt26('${land}',histYear26(s));if(lawOf26(s,t)==='salic')(HIST_DEF26['${land}'].o||={}).law='semi';`,
);
D.run(
  `const st=s.hist26.w.t['${land}'];st.r.h='Testhaus';st.r.k=[{n:'Anna',g:'w',b:eraYear(s)-22},{n:'Otto',g:'m',b:eraYear(s)-26}];st.rel=30;`,
);
assert.ok(D.run('canMarry26(s)'));
D.run('marriageModal26()');
assert.match(text(D), /Heiratsverhandlungen/);
assert.match(text(D), /Anna von/);
let key = D.run(`matchList26(s).find(c=>c.tid==='${land}'&&c.n==='Anna').key`);
assert.ok(key, 'Tochter eines Herrschers ist Kandidatin');
assert.ok(!D.run(`matchList26(s).some(c=>c.n==='Otto'&&c.tid==='${land}')`), 'nur das andere Geschlecht');
D.run(`matchModal26('${key}')`);
assert.match(
  text(D),
  /Rang:.*Herkunft:.*Verwandtschaft:.*Beziehung der Häuser:.*Erbansprüche:.*Einverständnis:/s,
);
assert.match(text(D), /Aussicht auf Zustimmung/);
// Verwandtschaft: gleiches Haus ist ausgeschlossen
D.run(`s.hist26.w.t['${land}'].r.h='Wettiner'`);
assert.ok(D.run(`matchCheck26(s,matchByKey26(s,'${key}')).blocked`), 'gleiches Haus: zu nah verwandt');
// Kandidatin vorher merken: Mit schlechter Beziehung rutscht sie in der Liste (nur neun Plätze) nach hinten.
D.run(
  `s.hist26.w.t['${land}'].r.h='Testhaus';globalThis.cand26=matchByKey26(s,'${key}');s.hist26.w.t['${land}'].rel=-40`,
);
assert.ok(D.run(`matchCheck26(s,cand26).blocked`), 'verfeindete Häuser');
D.run(`s.hist26.w.t['${land}'].rel=30`);
assert.ok(!D.run(`matchCheck26(s,matchByKey26(s,'${key}')).blocked`));
// Ablehnung
D.run(`proposeMatch26('${key}',false)`);
assert.ok(!D.run('s.married'));
assert.equal(D.run(`s.hist26.w.t['${land}'].rel`), 26, 'Ablehnung belastet die Beziehung');
D.run(`proposeMatch26('${key}',true)`);
assert.ok(!D.run('s.married'), 'nur ein Antrag je Person und Jahr');
years(D, 1);
const cashWed = D.run('s.cash');
D.run(`s.hist26.w.t['${land}'].r.k=[{n:'Anna',g:'w',b:eraYear(s)-23}]`);
key = D.run(`matchList26(s).find(c=>c.tid==='${land}'&&c.n==='Anna').key`);
const heirClaim = D.run(`matchCheck26(s,matchByKey26(s,'${key}')).heir`);
assert.ok(
  heirClaim,
  'einzige Tochter einer Herrschaft mit Erbfolge über Töchter oder Erbin → Prüfung zeigt Anspruch',
);
D.run(`proposeMatch26('${key}',true)`);
assert.ok(D.run('s.married'), 'Hochzeit');
assert.ok(D.run('s.cash') < cashWed, 'Hochzeit kostet');
const partner = J(D, 'currentPartner(s)');
assert.match(partner.name, /^Anna von /);
assert.equal(partner.house26, 'Testhaus');
assert.ok(D.run(`s.hist26.allies26.includes('${land}')`), 'Familienbündnis');
assert.ok(D.run(`s.hist26.w.t['${land}'].rel`) >= 50, 'Beziehung verbessert');
assert.equal(D.run(`s.hist26.w.t['${land}'].r.k[0].mar`), 'me');
assert.ok(D.run(`!!s.hist26.claims26['${land}']`), 'Erbanspruch notiert');
assert.match(D.run('s.hist26.chron[0].t'), /Hochzeit:.*Familienbündnis.*Erbanspruch/);
assert.ok(!D.run('canMarry26(s)'), 'keine zweite Ehe');
// Erbfall: Der Vater der Braut stirbt ohne Sohn → Erbin ist die Ehefrau; Länder bleiben getrennt.
D.run(
  `const id='${land}',st=s.hist26.w.t[id],t=terrAt26(id,histYear26(s));if(lawOf26(s,t)==='salic')HIST_DEF26[id].o.law='semi';` +
    `successor26(s,id,t,eraYear(s));`,
);
const law = D.run(`lawOf26(s,terrAt26('${land}',histYear26(s)))`);
assert.equal(law, 'semi');
{
  assert.equal(D.run(`s.hist26.w.t['${land}'].r.fam`), partner.id, 'Ehefrau erbt das Land');
  assert.ok(D.run(`s.hist26.w.t['${land}']!==s.hist26.w.t['saxony']`), 'eigene Staatskasse');
  assert.equal(D.run(`rulerOf26(s,'${land}').name`), partner.name);
  assert.equal(D.run(`rulerOf26(s,'${land}').house`), 'Testhaus');
  assert.ok(!D.run(`s.hist26.claims26['${land}']`), 'Anspruch eingelöst');
  assert.match(D.run('s.hist26.chron[0].t'), /Länder bleiben getrennt/);
}

// --- 3. Gemahlstitel einer Herrscherin bzw. eines Herrschers ---
D = hist({ birth: 1700, estate: 'gentry', terr: null }, { age: 22, gender: 'w', name: 'Sophie von Stein' });
D.run('s.cash=price(s,5e6)');
land = D.run(
  `Object.keys(s.hist26.w.t).find(id=>{const t=terrAt26(id,histYear26(s)),r=s.hist26.w.t[id].r;` +
    `return t&&r&&!r.me&&!r.fam&&hereditary26(t)&&terrRank26(id,histYear26(s))===45})`,
);
D.run(
  `const st=s.hist26.w.t['${land}'];st.r.g='m';delete st.r.sp;st.r.k=[];st.r.b=eraYear(s)-30;st.rel=100;`,
);
key = D.run(`matchList26(s).find(c=>c.tid==='${land}'&&c.key.startsWith('r:'))?.key`);
assert.ok(key, 'unverheirateter Herrscher als Kandidat');
D.run(`proposeMatch26('${key}',true)`);
assert.ok(D.run('s.married'));
const pid = D.run('s.partner');
assert.equal(D.run(`s.hist26.w.t['${land}'].r.fam`), pid, 'Ehemann regiert sein Land weiter');
const tname = D.run(`rulerTitle26(terrAt26('${land}',histYear26(s)),'w',histYear26(s))`);
assert.equal(D.run('myTitle26(s)'), tname, 'Gemahlstitel der Ehefrau');
// Tod des Ehemanns: der älteste Sohn erbt, minderjährig mit Regentschaft
D.run(
  `s.family.push(person(s,'child','m',4,'Testkarl von Stein',0));` +
    `s.family.push(person(s,'child','w',6,'Testmarie von Stein',0));` +
    `s.family.find(p=>p.id===s.partner).alive=false;famLandsYear26(s);`,
);
const son = D.run("s.family.find(p=>p.name==='Testkarl von Stein').id");
assert.equal(D.run(`s.hist26.w.t['${land}'].r.fam`), son, 'Sohn folgt dem Vater');
assert.ok(D.run(`!!s.hist26.w.t['${land}'].rg`), 'Regentschaft für das Kind');
assert.match(D.run("s.family.find(p=>p.name==='Testkarl von Stein').job"), /von /);

// --- 4. Personalunion: Das Land der Mutter fällt an den Spieler, ohne zu verschmelzen ---
D = hist({ birth: 1500, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 35 });
land = otherLand(D);
D.run(
  `s.family=s.family.filter(p=>p.role!=='sibling');const m=s.family.find(p=>p.role==='mother')||(s.family.push(person(s,'mother','w',60,'Margarethe',0)),s.family.at(-1));` +
    `m.alive=true;s.hist26.w.t['${land}'].r={fam:m.id,snap:{n:'Margarethe',g:'w',b:eraYear(s)-60,h:'Wettiner'}};`,
);
const tr0 = J(D, `[s.hist26.w.t['saxony'].tr,s.hist26.w.t['${land}'].tr]`);
D.run(`s.family.find(p=>s.hist26.w.t['${land}'].r.fam===p.id).alive=false;famLandsYear26(s)`);
assert.ok(D.run(`s.hist26.w.t['${land}'].r.me`), 'Spieler erbt das zweite Land');
assert.deepEqual(J(D, 's.hist26.unions26'), [land], 'Personalunion');
assert.deepEqual(J(D, 'myLands26(s)'), ['saxony', land]);
assert.deepEqual(J(D, `[s.hist26.w.t['saxony'].tr,s.hist26.w.t['${land}'].tr]`), tr0, 'getrennte Kassen');
assert.match(D.run('myTitle26(s)'), /Kurfürst von Sachsen und .* von /);
assert.match(D.run('s.hist26.chron[0].t'), /Personalunion: Die Länder bleiben getrennt/);
const cashU = D.run('s.cash');
years(D, 1);
assert.ok(D.run(`s.hist26.w.t['${land}'].r.me`), 'Personalunion bleibt bestehen');
assert.ok(D.run('s.cash') !== cashU, 'Zivilliste aus beiden Ländern, Kosten für Hof und Schloss');
D.run('dynastyModal26()');
assert.match(text(D), /Personalunion, eigene Kasse/);
assert.match(text(D), /Herrscher der Familie.*Friedrich von Sachsen/s);
// Generationswechsel: der älteste Sohn erbt beide Länder nach dem jeweiligen Erbrecht.
D.run(
  `s.family.push(person(s,'child','m',12,'Testmoritz von Sachsen',0));s.family.push(person(s,'child','w',14,'Testagnes von Sachsen',0));` +
    `s.alive=false;s.deathAge=s.age;continueChild(s.family.find(p=>p.name==='Testmoritz von Sachsen').id);`,
);
assert.equal(D.run('s.name'), 'Testmoritz von Sachsen');
assert.equal(D.run('s.hist26.role'), 'ruler');
assert.ok(D.run(`s.hist26.w.t['${land}'].r.me`), 'Sohn erbt auch das zweite Land');
assert.deepEqual(J(D, 's.hist26.unions26'), [land]);
assert.ok(D.run('!!s.hist26.regent'), 'minderjährig: Regentschaft');
const lineage = J(D, 's.hist26.rulers26.map(e=>e.n+"|"+(e.y1??""))');
assert.ok(
  lineage.some((e) => /^Friedrich von Sachsen\|\d+/.test(e)),
  'Vorfahr in der Herrscherliste, mit Ende',
);
assert.ok(
  lineage.some((e) => /^Testmoritz von Sachsen\|$/.test(e)),
  'neuer Herrscher in der Liste',
);

// --- 5. Diplomatie ---
D = hist({ birth: 1470, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
D.run('s.cash=price(s,5e6);s.hist26.w.t.saxony.tr=1e7');
land = otherLand(D);
D.run(`s.hist26.w.t['${land}'].rel=30`);
D.run(`terrModal26('${land}')`);
assert.match(
  text(D),
  /Diplomatie.*Staatsbesuch.*Einladung zum Bankett.*Handelsabkommen.*Kultureller Austausch.*Vermittlung eines Konflikts.*Heiratsbündnis.*Unterstützung bei Wahlen.*Gemeinsames Projekt/s,
);
const cashD = D.run('s.cash');
D.run(`diplomacy26('${land}','visit')`);
assert.ok(D.run('s.cash') < cashD, 'Staatsbesuch kostet Privatvermögen');
assert.ok(D.run(`s.hist26.w.t['${land}'].rel`) >= 38);
D.run(`diplomacy26('${land}','banquet')`);
assert.equal(D.run('s.used.dip26'), 1, 'je Hof nur eine Aktion pro Jahr');
const others = J(
  D,
  `Object.keys(s.hist26.w.t).filter(id=>id!=='saxony'&&id!=='${land}'&&s.hist26.w.t[id].r&&!s.hist26.w.t[id].r.fam).slice(0,3)`,
);
for (const id of others) D.run(`s.hist26.w.t['${id}'].rel=40`);
D.run(`diplomacy26('${others[0]}','trade')`);
assert.ok(D.run(`s.hist26.w.t['${others[0]}'].trade26`), 'Handelsabkommen');
D.run(`diplomacy26('${others[1]}','culture')`);
D.run(`diplomacy26('${others[2]}','visit')`);
assert.equal(D.run('s.used.dip26'), 3, 'höchstens drei Aktionen pro Jahr');
assert.match(D.run(`diploState26(s,'${others[2]}',DIPLO26[0])`), /drei/);
years(D, 1);
assert.equal(D.run('s.used.dip26 || 0'), 0, 'neues Jahr, neue Aktionen');
// Wahlzusage unter Kurfürsten wirkt in der Königswahl
const elector = D.run(
  `electorsAt26(histYear26(s)).find(id=>id!=='saxony'&&s.hist26.w.t[id]?.r&&!s.hist26.w.t[id].r.fam)`,
);
D.run(`s.hist26.w.t['${elector}'].rel=40`);
D.run('startElection26(s,eraYear(s),"Test");electionCandidacy26(true)');
const me = J(D, 's.hist26.w.el.cands.find(c=>c.me)');
const sc0 = D.run(`electionScore26(s,s.hist26.w.el,'${elector}',s.hist26.w.el.cands.find(c=>c.me))`);
D.run(`diplomacy26('${elector}','vote')`);
assert.ok(D.run(`s.hist26.pacts26['${elector}']`), 'Wahlzusage');
assert.ok(
  D.run(`electionScore26(s,s.hist26.w.el,'${elector}',s.hist26.w.el.cands.find(c=>c.me))`) >= sc0 + 15,
  'Wahlzusage erhöht die Chancen',
);
assert.ok(me);
// Heiratsbündnis für ein erwachsenes Kind
years(D, 1);
D.run(
  `s.family.push(person(s,'child','m',20,'Testgeorg von Sachsen',0));` +
    `s.hist26.w.t['${land}'].r.k=[{n:'Elisabeth',g:'w',b:eraYear(s)-19}];s.hist26.w.t['${land}'].rel=30;`,
);
D.run(`diplomacy26('${land}','marriage')`);
assert.match(J(D, "s.family.find(p=>p.name==='Testgeorg von Sachsen').married26").n, /^Elisabeth von /);
assert.ok(D.run(`s.hist26.allies26.includes('${land}')`));
// Regentschaft: keine Diplomatie
D = hist({ birth: 1470, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 12 });
D.run("s.hist26.regent={n:'Onkel',until:eraYear(s)+6}");
land = otherLand(D);
assert.match(D.run(`diploState26(s,'${land}',DIPLO26[0])`), /Regentschaft/);
D.run(`terrModal26('${land}')`);
assert.doesNotMatch(text(D), /Staatsbesuch/);
// Untertanen: keine Diplomatie-Knöpfe
D = hist({ birth: 1700, estate: 'burgher', terr: null }, { age: 30, name: 'Hans Müller' });
D.run(`terrModal26('${otherLand(D)}')`);
assert.doesNotMatch(text(D), /Staatsbesuch/);
D.run('diplomacyModal26("rivals")');
assert.match(text(D), /führen nur regierende Herrscher/);

// --- 6. Hofstaat ---
D = hist({ birth: 1700, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
D.run('s.cash=price(s,2e6)');
D.run('courtModal26()');
assert.match(
  text(D),
  /Hofmarschall.*Schatzmeister.*Privatlehrer.*Geheimer Rat.*Mundkoch.*Hofgärtner.*Stallmeister.*Kammerdiener.*Schlossverwalter/s,
);
D.run("courtModal26('treasurer')");
assert.match(text(D), /Kompetenz \d+, Loyalität \d+/);
D.run("courtHire26('treasurer',0)");
D.run("courtModal26('adviser');courtHire26('adviser',0)");
D.run("courtModal26('cook');courtHire26('cook',0)");
assert.equal(D.run('Object.keys(court26(s)).length'), 3);
const skill0 = D.run('diplSkill26(s)');
assert.ok(skill0 >= 7, 'Berater verbessert das diplomatische Geschick');
const pay = D.run('price(s,Object.values(court26(s)).reduce((n,p)=>n+p.pay,0))');
const tr = D.run('s.hist26.w.t.saxony.tr');
D.run('s.cash=' + pay + '+price(s,1e6);castlesOf26(s).length=0;s.hist26.res26=null');
const cashC = D.run('s.cash');
D.run('courtYear26(s)');
assert.ok(Math.abs(cashC - pay - D.run('s.cash')) < 1, 'Gehälter aus dem Privatvermögen');
assert.ok(D.run('s.hist26.w.t.saxony.tr') !== tr, 'Schatzmeister wirkt auf die Staatskasse');
D.run("courtFire26('cook')");
assert.equal(D.run('Object.keys(court26(s)).length'), 2);
// Unbezahlte Bedienstete werden illoyal und gehen.
D.run('s.cash=0;Object.values(court26(s)).forEach(p=>p.l=25);courtYear26(s)');
assert.equal(D.run('Object.keys(court26(s)).length'), 0, 'unbezahlt und illoyal: Kündigung');
assert.match(D.run('s.hist26.chron[0].t'), /verlässt den Hof/);
// Mittelalterliche Ämter
D = hist({ birth: 1200, estate: 'ruler', terr: 'saxony', house: 'Askanier' }, { age: 30 });
D.run('courtModal26()');
assert.match(text(D), /Marschall.*Kämmerer.*Hofkaplan als Lehrer.*Rat.*Küchenmeister.*Burgvogt/s);

// --- 7. Schlösser und Residenz ---
D = hist({ birth: 1700, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
assert.equal(D.run('castlesOf26(s).length'), 1, 'Herrscher besitzen eine Residenz');
assert.match(D.run('residence26(s).n'), /^Residenz /);
assert.equal(D.run('castleType26(residence26(s).k).n'), 'Barockschloss', 'Bauform der Epoche');
D.run('s.cash=price(s,5e7)');
D.run("castlesModal26('buy')");
assert.match(text(D), /Zum Kauf.*Kaufen für/s);
D.run('castleBuy26(0)');
assert.equal(D.run('castlesOf26(s).length'), 2);
const second = D.run('castlesOf26(s)[1].id');
D.run(`castleResidence26('${second}')`);
assert.equal(D.run('s.hist26.res26'), second, 'Residenz gewechselt');
const pres = D.run('castlePres26(residence26(s))');
D.run(`castleBuild26('${second}','orangery')`);
D.run(`castleBuild26('${second}','garden')`);
assert.ok(D.run('castlePres26(residence26(s))') > pres, 'Anlagen erhöhen das Prestige');
assert.match(D.run(`CASTLE_BUILD26[0].n(histYear26(s))`), /Barockgarten/);
D.run(`findCastle26('${second}').cond=40;castleRenovate26('${second}')`);
assert.equal(D.run(`findCastle26('${second}').cond`), 100, 'renoviert');
const first = D.run('castlesOf26(s)[0].id');
const cashS = D.run('s.cash');
D.run(`castleSell26('${first}')`);
assert.ok(D.run('s.cash') > cashS && D.run('castlesOf26(s).length') === 1, 'verkauft');
D.run(`castleSell26('${second}')`);
assert.equal(D.run('castlesOf26(s).length'), 1, 'Residenz kann nicht verkauft werden');
// Verfall, Unterhalt, verwilderter Garten ohne Gärtner
const cashY = D.run('s.cash');
D.run('for(let i=0;i<60;i++)castleYear26(s)');
assert.ok(D.run('residence26(s).cond') < 100, 'Schlösser verfallen');
assert.ok(D.run('s.cash') < cashY, 'Unterhalt');
assert.ok(
  !D.run("residence26(s).b.includes('garden')"),
  'ohne Hofgärtner verwildert der Garten (nach 60 Jahren praktisch sicher)',
);
// Orangerie und Theater erst ab 1650
D = hist({ birth: 1500, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
D.run('castlesModal26()');
assert.doesNotMatch(text(D), /Orangerie|Schlosstheater/);
assert.match(text(D), /Renaissanceschloss/);
// Landadel besitzt ein Gut, Thronfolger leben bei den Eltern.
D = hist({ birth: 1700, estate: 'gentry', terr: null }, { age: 30, name: 'Konrad von Stein' });
assert.match(D.run('residence26(s).n'), /^Gut /);
D = hist({ birth: 1700, estate: 'heir', terr: 'saxony', house: 'Wettiner' }, { age: 8 });
D.run('castlesModal26()');
assert.match(text(D), /Residenz deiner Eltern/);

// --- 8. Oberfläche und Spielstände ---
D = hist({ birth: 1700, estate: 'ruler', terr: 'saxony', house: 'Wettiner' }, { age: 30 });
const view = D.run('realmView26()');
assert.match(
  view,
  /Hof und Dynastie.*Heiratsverhandlungen.*Dynastie.*Diplomatie.*Hofstaat.*Schlösser und Residenz.*Staatenwelt/s,
);
for (const f of [
  'dynastyModal26()',
  'diplomacyModal26()',
  'diplomacyModal26("allies")',
  'courtModal26()',
  'castlesModal26()',
  'marriageModal26()',
])
  D.run(f);
years(D, 3);
// Spielstand speichern und laden
const saved = D.run('JSON.stringify(s)');
D.run(`s=JSON.parse(${JSON.stringify(saved)});ensureLife(s);render();realmView26();`);
assert.equal(D.run('castlesOf26(s).length'), 1);
// Alter Spielstand aus Etappe 2 ohne die neuen Felder
D.run(
  'for(const k of ["castles26","res26","court26","rulers26","edu26","unions26","allies26","claims26","marr26","dip26","pacts26"])delete s.hist26[k];' +
    'ensureLife(s);render();realmView26();',
);
assert.equal(D.run('castlesOf26(s).length'), 1, 'alte Spielstände bekommen eine Residenz');
years(D, 2);
assert.ok(D.run('s.hist26.rulers26.length') >= 1);
// Normales Leben unberührt
const N = dev();
N.run(
  "s=newLife({name:'Lea Neu',country:'DE',city:'Berlin',cash:1000,age:20,gender:'w'});ensureLife(s);render();",
);
assert.ok(!N.run('isHist26(s)'));
N.run('s.event=null;yearAdvance(s);render()');
assert.equal(N.run('prestige26(s)'), 0);

console.log('Dynastie, Hof und Diplomatie: alle Prüfungen bestanden');
