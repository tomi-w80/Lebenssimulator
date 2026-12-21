// Version 28.1: Vereinigung auch mit kleineren Ländern (Königreich Böhmen + Erzherzogtum Österreich), Titel mit dem
// Rang jedes Landes, eigener Reichsname (js/61-reich-benennen.js) und Nachtrag für ältere Spielstände.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
// König von Böhmen (Normalmodus, 1500) mit Bayern und Wernigerode, einem Sohn (Kronprinz) und einer Tochter
const king = () => {
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify({ birth: 1460, estate: 'ruler', terr: 'bohemia', house: 'Jagiellonen' })};` +
      `s=newLife(${JSON.stringify({ name: 'Karl von Warnecke', country: 'DE', city: 'X', cash: 0, age: 40, gender: 'm' })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose();`,
  );
  assert.equal(D.run('s.hist26.terr'), 'bohemia');
  assert.ok(D.run('iRule26(s)'));
  D.run("uniteLands27(s,'bavaria',null,null);uniteLands27(s,'wernigerode',null,null);forceClose()");
  const son = D.run("(()=>{const p=person(s,'child','m',22,'Philipp');s.family.push(p);return p.id})()"),
    dau = D.run("(()=>{const p=person(s,'child','w',20,'Magdalena');s.family.push(p);return p.id})()");
  return { D, son, dau };
};
const austriaBride = (D) =>
  D.run(
    "(()=>{const st=s.hist26.w.t['austria'];const y=eraYear(s);st.r={n:'Maximilian',g:'m',b:y-50,h:'Habsburger',k:[{n:'Margarete',g:'w',b:y-21}]};st.rel=60})()",
  );
const roleOf = (D, id) => D.run(`role(s.family.find(p=>p.id==='${id}'))`);

// --- 1. Heiratsbündnis des Kronprinzen mit Österreich: kleineres Land wird trotzdem vereint ---
{
  const { D, son, dau } = king();
  assert.equal(D.run('myTitle26(s)'), 'König von Böhmen, Herzog von Bayern und Graf von Wernigerode');
  austriaBride(D);
  assert.ok(
    D.run("unionOk27(s,{key:'k:austria',tid:'austria'})"),
    'Erzherzogtum lässt sich mit dem Königreich vereinen',
  );
  D.run("diplomacy26('austria','marriage');forceClose()");
  assert.ok(D.run(`!!s.family.find(p=>p.id==='${son}').married26`), 'Kronprinz ist verheiratet');
  assert.ok(D.run("s.hist26.w.t['austria'].r.me"), 'Österreich gehört jetzt der Familie');
  assert.equal(D.run('s.hist26.terr'), 'bohemia', 'Böhmen bleibt Hauptland');
  assert.equal(
    D.run('myTitle26(s)'),
    'König von Böhmen, Erzherzog von Österreich, Herzog von Bayern und Graf von Wernigerode',
    'jedes Land mit seinem Rang',
  );
  assert.match(roleOf(D, son), /Kronprinz von Böhmen, Österreich, Bayern und Wernigerode/);
  assert.match(roleOf(D, dau), /Prinzessin von Böhmen, Österreich, Bayern und Wernigerode/);
  // mehrere Länder gleichen Rangs stehen zusammen
  D.run("uniteLands27(s,'lothringen',null,null);forceClose()");
  assert.match(
    D.run('myTitle26(s)'),
    /Herzog von (Bayern und Lothringen|Lothringen und Bayern) und Graf von/,
  );

  // Kaiserwahl gewonnen (28.2): Königs- bzw. Kaiserwürde bleibt vor dem Ländertitel
  D.run('s.hist26.w.emp={...(s.hist26.w.emp||{}),tid:s.hist26.terr,crowned:false}');
  assert.ok(D.run('amEmperor26(s)'));
  assert.match(D.run('myTitle26(s)'), /^Römisch-deutscher König, König von Böhmen, Erzherzog von Österreich/);
  D.run('s.hist26.w.emp.crowned=true');
  assert.match(D.run('myTitle26(s)'), /^Römisch-deutscher Kaiser, König von Böhmen/);
  D.run("s.hist26.w.emp.tid='hungary-nicht-da'");

  // --- 2. Reich benennen ---
  D.run('myRealmModal26()');
  assert.match(D.dialog(), /Reich benennen/);
  assert.match(D.dialog(), /König von Böhmen, Erzherzog von Österreich/);
  D.run('realmNameModal28()');
  assert.match(D.dialog(), /Name des Königreichs/);
  assert.match(D.dialog(), /id="realmname28"/);
  const logs = D.run('s.log.length');
  D.run("saveRealmName28(false,'Königreich Osten')");
  assert.equal(D.run('s.hist26.realm28'), 'Osten', 'Art vorne wird entfernt');
  assert.equal(D.run('myTitle26(s)'), 'König von Osten');
  assert.equal(D.run('realmFull28(s)'), 'Königreich Osten');
  assert.match(roleOf(D, son), /Kronprinz von Osten$/);
  assert.match(roleOf(D, dau), /Prinzessin von Osten$/);
  assert.equal(D.run('s.log.length'), logs + 1, 'ein Eintrag im Lebenslauf');
  assert.match(D.run('s.hist26.chron.filter(c=>c.own).map(c=>c.t).join(" ")'), /heißen nun Königreich Osten/);
  // Die Länder bleiben alle erhalten
  assert.ok(J(D, 'myLands26(s)').includes('austria') && J(D, 'myLands26(s)').includes('wernigerode'));
  D.run('myRealmModal26()');
  assert.match(D.dialog(), /Königreich Osten/);
  assert.match(D.dialog(), /Umbenennen/);
  // Ungültige Eingaben
  D.run("saveRealmName28(false,'X1')");
  assert.equal(D.run('s.hist26.realm28'), 'Osten', 'zu kurz');
  D.run(`saveRealmName28(false,'<Nord"land>')`);
  assert.equal(D.run('s.hist26.realm28'), 'Nordland', 'nur Buchstaben');
  D.run(`saveRealmName28(false,'${'A'.repeat(50)}')`);
  assert.equal(D.run('s.hist26.realm28.length'), 30, 'höchstens 30 Zeichen');
  D.run("saveRealmName28(false,'Osten')");
  // Der Name bleibt beim Erben
  D.run(`s.family.find(p=>p.id==='${son}').age=30;s.alive=false;continueChild('${son}')`);
  assert.equal(D.run('s.hist26.realm28'), 'Osten');
  assert.equal(D.run('myTitle26(s)'), 'König von Osten', 'Erbe ist König von Osten');
  // Zurücksetzen
  D.run('saveRealmName28(true)');
  assert.ok(!D.run('s.hist26.realm28'));
  assert.match(D.run('myTitle26(s)'), /^König von Böhmen, Erzherzog von Österreich/);
}

// --- 3. Ohne vereinte Länder kein Reichsname; nur noch ein Land → normaler Titel ---
{
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify({ birth: 1460, estate: 'ruler', terr: 'bohemia', house: 'Jagiellonen' })};` +
      `s=newLife(${JSON.stringify({ name: 'Karl', country: 'DE', city: 'X', cash: 0, age: 40, gender: 'm' })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose();`,
  );
  D.run("saveRealmName28(false,'Osten')");
  assert.ok(!D.run('s.hist26.realm28'), 'nicht ohne vereinte Länder');
  D.run('myRealmModal26()');
  assert.doesNotMatch(D.dialog(), /Reich benennen/);
  D.run("s.hist26.realm28='Osten'");
  assert.equal(D.run('myTitle26(s)'), 'König von Böhmen', 'Name gilt nur mit mehreren Ländern');
}

// --- 3b. Kaiserwürde wandert mit, wenn durch Heirat ein ranghöheres Land Hauptland wird ---
{
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify({ birth: 1460, estate: 'ruler', terr: 'bavaria', house: 'Wittelsbacher' })};` +
      `s=newLife(${JSON.stringify({ name: 'Karl', country: 'DE', city: 'X', cash: 0, age: 40, gender: 'm' })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose();`,
  );
  D.run("s.hist26.w.emp={...(s.hist26.w.emp||{}),tid:'bavaria',crowned:true}");
  assert.ok(D.run('amEmperor26(s)'));
  D.run("uniteLands27(s,'bohemia',null,null);forceClose()");
  assert.equal(D.run('s.hist26.terr'), 'bohemia');
  assert.equal(D.run('s.hist26.w.emp.tid'), 'bohemia', 'Kaisersitz zieht mit');
  assert.match(D.run('myTitle26(s)'), /^Römisch-deutscher Kaiser, König von Böhmen und Herzog von Bayern$/);
}

// --- 4. Älterer Spielstand: Bündnis mit Österreich ohne Vereinigung wird einmalig nachgetragen ---
{
  const { D, son } = king();
  austriaBride(D);
  D.run(
    `(()=>{const c=s.family.find(p=>p.id==='${son}');c.married26={n:'Margarete von Österreich',tid:'austria',y:eraYear(s)-1};` +
      "s.hist26.w.t['austria'].r.k[0].mar='kid';delete s.hist26.fix281})()",
  );
  assert.ok(!D.run("s.hist26.w.t['austria'].r.me"));
  D.run('ensureLife(s)');
  assert.ok(D.run("s.hist26.w.t['austria'].r.me"), 'Österreich nachträglich vereint');
  assert.match(D.run('myTitle26(s)'), /Erzherzog von Österreich/);
  // nur einmal
  D.run("s.hist26.w.t['austria'].r={n:'X',g:'m',b:1450,h:''};ensureLife(s)");
  assert.ok(!D.run("s.hist26.w.t['austria'].r.me"), 'kein zweites Mal');
}

console.log('PASS: Reich benennen und Vereinigung mit kleineren Ländern (28.1).');
