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

// --- 4. Königskrone an volljähriges Kind: es kandidiert und kann Kaiser werden ---
{
  let won = 0,
    lost = 0;
  for (let i = 0; i < 12; i++) {
    const D = fresh();
    setup(D);
    D.node('#abd25heir').value = 'k1';
    D.node('#abd25why').value = '1';
    D.node('#abd35emp').value = 'run';
    D.run('abdicate25()');
    assert.equal(D.run('s.royal.rank'), 1, 'nicht mehr König');
    assert.equal(D.run('emperor16(s)'), false);
    const rec = D.run('JSON.stringify(s.royal.imperial.history.at(-1))');
    const r = JSON.parse(rec);
    assert.ok(
      r.candidates.some((c) => c.state === 'BY' && c.name === 'Maximilian Wittelsbach'),
      'Kind kandidiert',
    );
    assert.equal(r.votes.length, 16);
    assert.match(dialog(D), /Wahlergebnis/, 'Ergebnis wird gezeigt');
    if (r.candidates[r.winner].state === 'BY') {
      won++;
      assert.equal(D.run('s.royal.imperial.emperor.heirId35'), 'k1', 'Kaiserkrone beim Kind');
      assert.equal(D.run('s.royal.imperial.emperor.until'), null);
      assert.ok(D.run('s.log.some(e=>/bleibt in der Familie/.test(e.text))'));
      // Weiterspielen als das Kind → selbst Kaiser
      D.run("s.alive=false; continueChild('k1')");
      assert.equal(D.run('s.name'), 'Maximilian Wittelsbach');
      assert.equal(D.run('emperor16(s)'), true, 'als Kind weiter: Kaiser');
      assert.equal(D.run('s.royal.address'), 'Eure Kaiserliche Majestät');
    } else {
      lost++;
      assert.ok(D.run('!s.royal.imperial.emperor.heirId35'));
    }
  }
  assert.ok(won > 0 && lost > 0, 'beide Ausgänge kommen vor: ' + won + '/' + lost);
}

// --- 5. Ohne Kandidatur oder mit minderjährigem Kind: normale Neuwahl ---
for (const [heir, mode] of [
  ['k1', 'no'],
  ['k2', 'run'],
]) {
  const D = fresh();
  setup(D);
  D.node('#abd25heir').value = '' + heir + '';
  D.node('#abd25why').value = '0';
  D.node('#abd35emp').value = '' + mode + '';
  D.run('abdicate25()');
  const r = JSON.parse(D.run('JSON.stringify(s.royal.imperial.history.at(-1))'));
  assert.ok(!r.candidates.some((c) => c.state === 'BY'), heir + '/' + mode + ': eigenes Land tritt nicht an');
  assert.ok(!D.run('s.royal.imperial.emperor.heirId35'));
  assert.equal(D.run("s.family.find(p=>p.id==='" + heir + "').crown19"), 'BY', 'Krone beim gewählten Kind');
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

console.log('PASS: Version 35 – Kronen übergeben.');
