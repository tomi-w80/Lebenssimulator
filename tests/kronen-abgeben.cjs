// Version 35: Kronen übergeben – Königskrone an ein Kind, Kaiserkrone niederlegen mit Neuwahl
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
// König/in von Bayern im Kaiserwahl-Modus, selbst Kaiser/in, mit zwei Kindern (24 und 9 Jahre)
const setup = (D, gender = 'm') => {
  D.run(
    `s=newLife({name:'Ludwig Wittelsbach',country:'DE',city:'München',cash:0,age:52,gender:'${gender}',royalMode:'monarch',royalLand:'BY',imperialState:'BY'});
     s.event=null;s.eventQueue=[];ensureLife(s);
     const w=s.royal.imperial; w.emperor={state:'BY',name:s.name,gender:s.gender,player:true,since:birthYear(s)-6,until:null}; w.election=null;
     s.royal.address='Eure Kaiserliche Majestät';
     s.family=s.family.filter(p=>p.role!=='child');
     s.family.push({id:'k1',name:'Maximilian Wittelsbach',role:'child',gender:'m',age:24,alive:true,rel:80});
     s.family.push({id:'k2',name:'Sophie Wittelsbach',role:'child',gender:'w',age:9,alive:true,rel:80});
     save();forceClose();`,
  );
  assert.equal(D.run('emperor16(s)'), true, 'Ausgangslage: Kaiser');
  assert.equal(D.run('s.royal.rank'), 0);
};
const dialog = (D) => D.run("document.querySelector('#dialogs').innerHTML");

// --- 1. Eintrag „Kronen übergeben“ ersetzt „Abdanken“ ---
{
  const D = fresh();
  setup(D);
  D.run("view='career';tab=''");
  const h = D.run('renderView()');
  assert.match(h, /crownsModal35\(\)/, 'Eintrag Kronen übergeben');
  assert.doesNotMatch(h, /onclick="abdicationModal19\(\)"/, 'alter Eintrag ersetzt');
  D.run('crownsModal35()');
  assert.match(dialog(D), /Königskrone übergeben[\s\S]*Kaiserkrone niederlegen/);
  // Nicht-Kaiser: nur die Königskrone
  D.run('s.royal.imperial.emperor.player=false');
  D.run('crownsModal35()');
  assert.doesNotMatch(dialog(D), /resignEmperorModal35/, 'ohne Kaiserkrone kein Niederlegen');
  assert.match(dialog(D), /Königskrone übergeben/);
}

// --- 2. Kaiserkrone niederlegen: König bleiben, Neuwahl mit eigener Stimme ---
{
  const D = fresh();
  setup(D);
  const cash0 = D.run('s.cash');
  D.run('resignEmperorModal35()');
  assert.match(dialog(D), /bleibst <b>König von Bayern<\/b>/);
  D.run('resignEmperor35()');
  assert.equal(D.run('emperor16(s)'), false, 'nicht mehr Kaiser');
  assert.equal(D.run('s.royal.rank'), 0, 'bleibt König');
  assert.equal(D.run('region16(s)'), 'BY');
  assert.notEqual(D.run('s.royal.address'), 'Eure Kaiserliche Majestät', 'Anrede zurückgesetzt');
  assert.equal(D.run('s.royal.imperial.election.phase'), 'ballot', 'Neuwahl läuft, eigene Stimme offen');
  assert.ok(
    !D.run("s.royal.imperial.election.candidates.some(c=>c.state==='BY')"),
    'eigenes Land tritt nicht an',
  );
  assert.match(D.run('s.royal.imperial.election.reason'), /Rücktritt des Kaisers/);
  assert.match(dialog(D), /Deine Stimme/, 'Stimmzettel erscheint sofort');
  assert.equal(D.run('s.royal.emperorReigns35.length'), 1, 'Amtszeit festgehalten');
  assert.ok(D.run('s.log.some(e=>/legst die Kaiserkrone nieder/.test(e.text))'));
  // Stimme abgeben → Ergebnis mit allen 16 Stimmen
  D.run('castElection16(0)');
  assert.equal(D.run('s.royal.imperial.election'), null, 'Wahl beendet');
  assert.ok(D.run('!!s.royal.imperial.emperor && !s.royal.imperial.emperor.player'), 'neuer Kaiser gewählt');
  assert.equal(
    D.run("s.royal.imperial.history.at(-1).votes.find(v=>v.state==='BY').vote"),
    0,
    'eigene Stimme gezählt',
  );
  assert.match(dialog(D), /Wahlergebnis[\s\S]*von 16 Stimmen[\s\S]*Stimmen der Königreiche/);
  // Keine Kaiserzuwendung mehr im nächsten Jahr
  D.run('yearAdvance(s)');
  assert.ok(
    !D.run(
      's.log.some(e=>e.age===s.age && /Kaiserliche Jahreszuwendung|erhältst du zusätzlich/.test(e.text))',
    ),
  );
  assert.ok(D.run('s.cash') >= cash0 - 1e12);
  // Ohne Kaiserkrone nicht möglich
  assert.equal(D.run('resignEmperorState35(s,0)'), false);
}

// --- 3. Offene Stimme bleibt erhalten, wenn man den Stimmzettel schließt ---
{
  const D = fresh();
  setup(D, 'w');
  D.run('resignEmperor35(); forceClose();');
  assert.match(D.run('s.royal.imperial.election.reason'), /Rücktritt der Kaiserin/);
  D.run('save()');
  D.run('yearAdvance(s)');
  assert.ok(D.run('!!s.royal.imperial.election'), 'Wahl wartet auf deine Stimme');
  assert.equal(D.run('emperor16(s)'), false);
}

// --- 4. Königskrone an ein Kind: die Kaiserkrone bleibt bei dir ---
for (const heir of ['k1', 'k2']) {
  const D = fresh();
  setup(D);
  const n = D.run('s.royal.imperial.history.length');
  D.node('#abd25heir').value = heir;
  D.node('#abd25why').value = '1';
  D.run('abdicationModal19()');
  assert.match(dialog(D), /Kaiserkrone behältst du/, 'Hinweis im Dialog');
  assert.doesNotMatch(dialog(D), /Kaiserwürde wird neu gewählt/);
  D.run('abdicate25()');
  assert.equal(D.run('s.royal.rank'), 1, heir + ': nicht mehr König');
  assert.equal(D.run("s.family.find(p=>p.id==='" + heir + "').crown19"), 'BY', 'Kind trägt die Königskrone');
  assert.equal(D.run('emperor16(s)'), true, heir + ': bleibt Kaiser');
  assert.equal(D.run('s.royal.address'), 'Eure Kaiserliche Majestät');
  assert.equal(D.run('s.royal.imperial.history.length'), n, 'keine Kaiserwahl');
  assert.equal(D.run('s.royal.imperial.election'), null);
  assert.equal(D.run('royalTitle(s)'), 'Kaiser von Deutschland', 'Titel ohne „Prinz“');
  assert.equal(
    D.run('s.royal.imperial.rulers.BY.name'),
    D.run("s.family.find(p=>p.id==='" + heir + "').name"),
  );
  // Kaiserzuwendung läuft weiter, keine Neuwahl im nächsten Jahr
  D.run('yearAdvance(s)');
  assert.equal(D.run('emperor16(s)'), true, 'nach einem Jahr weiter Kaiser');
  assert.ok(D.run('s.log.some(e=>e.age===s.age && /erhältst du zusätzlich/.test(e.text))'), 'Zuwendung');
  assert.equal(D.run('s.royal.imperial.history.length'), n);
  // Menü: Kaiserkrone kann man weiter niederlegen
  D.run("s.event=null;s.eventQueue=[];forceClose();view='career';tab=''");
  assert.match(D.run('renderView()'), /resignEmperorModal35|crownsModal35/);
  D.run('crownsModal35()');
  assert.match(dialog(D), /Kaiserkrone niederlegen/);
  assert.doesNotMatch(dialog(D), /Königskrone übergeben/, 'keine Königskrone mehr');
  // ... dann wählen die Königreiche sofort (du bist nicht mehr König), Ergebnis wird gezeigt
  D.run('resignEmperor35()');
  assert.equal(D.run('emperor16(s)'), false);
  assert.equal(D.run('s.royal.imperial.election'), null, 'Wahl sofort entschieden');
  assert.equal(D.run('s.royal.imperial.history.length'), n + 1);
  assert.match(dialog(D), /Wahlergebnis/);
  assert.notEqual(D.run('s.royal.address'), 'Eure Kaiserliche Majestät');
}

// --- 5. Revolution: beide Kronen weg (wie bisher) ---
{
  const D = fresh();
  setup(D);
  D.run('transferCrown19(s, true)');
  assert.equal(D.run('emperor16(s)'), false, 'Revolution kostet auch die Kaiserkrone');
}

// --- 6. König ohne Kaiserkrone: Abdankung wie bisher, keine Wahl ---
{
  const D = fresh();
  setup(D);
  D.run(
    's.royal.imperial.emperor={state:"SN",name:"Otto",gender:"m",player:false,since:1,until:birthYear(s)+10}',
  );
  const n = D.run('s.royal.imperial.history.length');
  D.node('#abd25heir').value = 'k1';
  D.node('#abd25why').value = '0';
  D.run('abdicate25()');
  assert.equal(D.run('s.royal.rank'), 1);
  assert.equal(D.run('s.royal.imperial.history.length'), n, 'keine Wahl');
  assert.equal(D.run('s.royal.imperial.emperor.name'), 'Otto');
}

console.log('PASS: Version 35.1 – Kronen übergeben (Kaiserkrone bleibt).');
