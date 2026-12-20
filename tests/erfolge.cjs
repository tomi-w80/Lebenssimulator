// Erfolge (js/34-erfolge.js): Freischalten, Einblendung, geräteweite Speicherung,
// Landeswährung, alte und kaputte Spielstände, Übersicht und Lebensende.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const ids = (d) => d.run('JSON.stringify(s.achievements)');
const global = (d) => JSON.parse(d.storage.get('lebensmanager-erfolge-v1') || '{"unlocked":{}}').unlocked;
const toastHTML = (d) => d.node('#achievementToast').innerHTML;

// --- Katalog ist in sich stimmig ---
{
  const D = device();
  const info = JSON.parse(
    D.run(`JSON.stringify({
      n: ACHIEVEMENTS.length,
      unique: new Set(ACHIEVEMENTS.map((a) => a.id)).size,
      badGroup: ACHIEVEMENTS.filter((a) => !ACHIEVEMENT_GROUPS.includes(a.group)).map((a) => a.id),
      noTest: ACHIEVEMENTS.filter((a) => typeof a.test !== 'function' || !a.title || !a.desc).map((a) => a.id),
    })`),
  );
  assert.ok(info.n >= 25, 'genug Erfolge');
  assert.equal(info.unique, info.n, 'IDs eindeutig');
  assert.deepEqual(info.badGroup, [], 'jede Gruppe bekannt');
  assert.deepEqual(info.noTest, [], 'jeder Erfolg vollständig');
}

// --- Neues Leben: erst nichts, dann „Volljährig“ mit Einblendung und geräteweiter Speicherung ---
const A = device();
A.run(
  `s=newLife({name:'Ella Erfolg',country:'DE',city:'Köln',cash:0,age:0,gender:'w'});ensureLife(s);render();`,
);
assert.equal(ids(A), '[]', 'Baby hat noch keine Erfolge');
assert.equal(toastHTML(A), '', 'keine Einblendung ohne Erfolg');
A.run('s.age=18;render();');
assert.deepEqual(JSON.parse(ids(A)), ['adult'], '„Volljährig“ freigeschaltet');
assert.match(toastHTML(A), /Erfolg freigeschaltet/);
assert.match(toastHTML(A), /Volljährig/);
assert.equal(global(A).adult.name, 'Ella Erfolg', 'geräteweit mit Namen gespeichert');
assert.equal(global(A).adult.age, 18);
assert.match(global(A).adult.date, /^\d{4}-\d{2}-\d{2}$/);
assert.ok(
  JSON.parse(A.storage.get('lebenswege-v3')).achievements.includes('adult'),
  'im Spielstand gespeichert',
);
assert.match(A.node('#gameHeader').innerHTML, /achievementsModal\(\)/, 'Erfolge-Knopf in der Kopfzeile');
assert.match(A.node('#gameHeader').innerHTML, /Erfolge: 1 von/, 'Kopfzeile zählt mit');

// Ein zweites render() schaltet nichts doppelt frei und blendet nichts erneut ein.
A.flushTimers();
A.node('#achievementToast').innerHTML = '';
A.run('render();');
assert.deepEqual(JSON.parse(ids(A)), ['adult']);
assert.equal(toastHTML(A), '', 'keine doppelte Einblendung');

// --- Mehr als drei auf einmal: eine Sammel-Einblendung ---
A.run(
  `s.job={id:JOBS[0].id,level:2,salary:1,performance:70,years:3};s.married=true;s.retired=true;render();`,
);
const many = JSON.parse(ids(A));
for (const id of ['job', 'promoted', 'top', 'married', 'retired']) assert.ok(many.includes(id), id);
assert.match(toastHTML(A), /Erfolge freigeschaltet/, 'Sammel-Einblendung');
A.flushTimers();

// --- Neues Leben auf demselben Gerät: Leben beginnt leer, Gerät behält alles ---
A.run(
  `s=newLife({name:'Bruno Neu',country:'DE',city:'Bonn',cash:0,age:5,gender:'m'});ensureLife(s);render();`,
);
assert.equal(ids(A), '[]', 'neues Leben ohne Erfolge');
assert.ok(global(A).married, 'Gerät merkt sich frühere Erfolge');
A.run('achievementsModal()');
const overview = A.dialog();
assert.match(overview, /6 von \d+ Erfolgen freigeschaltet/);
assert.match(overview, /Ella Erfolg mit 18 Jahren/, 'zeigt, wer den Erfolg geholt hat');
assert.ok(!/dieses Leben/.test(overview), 'Markierung nur für Erfolge des aktuellen Lebens');
assert.match(overview, /🔒/, 'offene Erfolge sind gesperrt dargestellt');
A.run('s.age=18;render();achievementsModal()');
assert.match(A.dialog(), /dieses Leben/);
assert.equal(global(A).adult.name, 'Ella Erfolg', 'erstes Erreichen bleibt eingetragen');

// --- Geldgrenzen in Landeswährung (Japan: 1 € ≈ 125 ¥) ---
const J = device();
J.run(`s=newLife({name:'Yui Yen',country:'JP',city:'Tokio',cash:0,age:30,gender:'w'});ensureLife(s);
  s.cash=2000000;render();`);
assert.ok(!JSON.parse(ids(J)).includes('saver'), '2 Mio. ¥ sind noch kein „Sparfuchs“');
J.run('s.cash=salary(s,1000000)+s.loan;render();');
assert.ok(JSON.parse(ids(J)).includes('saver') && JSON.parse(ids(J)).includes('million'), 'Million in ¥');
assert.ok(!JSON.parse(ids(J)).includes('tenmillion'));

// --- Königshaus ---
const R = device();
R.run(`s=newLife({name:'Kira Krone',country:'DE',city:'Potsdam',cash:1e6,age:24,gender:'w',royalMode:'monarch'});
  ensureLife(s);render();`);
const royal = JSON.parse(ids(R));
assert.ok(royal.includes('noble') && royal.includes('crown'), 'Adel und Krone');
assert.ok(!royal.includes('emperor'), 'Kaiserkrone erst nach Wahl');

// --- Alter Spielstand ohne/mit kaputtem Feld und kaputter Gerätespeicher ---
const old = JSON.parse(A.storage.get('lebenswege-v3'));
old.achievements = 'kaputt';
const store = new Map([
  ['lebenswege-v3', JSON.stringify(old)],
  ['lebensmanager-erfolge-v1', '{nicht json'],
]);
const O = device(store);
assert.deepEqual(JSON.parse(ids(O)), ['adult'], 'altes Feld repariert und neu geprüft');
assert.equal(global(O).adult.name, 'Bruno Neu', 'kaputter Gerätespeicher wird neu angelegt');
delete old.achievements;
const O2 = device(new Map([['lebenswege-v3', JSON.stringify(old)]]));
assert.deepEqual(JSON.parse(ids(O2)), ['adult'], 'Spielstand ganz ohne Feld');

// Ein Erfolg, dessen Prüfung abstürzt, bricht das Spiel nicht.
O2.run(
  `ACHIEVEMENTS.push({id:'boom',group:'Leben',icon:'x',title:'x',desc:'x',test(){throw new Error('x')}});render();`,
);
assert.ok(!JSON.parse(ids(O2)).includes('boom'));

// --- Lebensende zeigt die Erfolge dieses Lebens ---
A.run('s.alive=false;render();');
assert.match(A.node('#gameContent').innerHTML, /Erfolge in diesem Leben/);
assert.match(A.node('#gameContent').innerHTML, /Volljährig/);

console.log(
  'PASS: Erfolge – Freischalten, Einblendung, Gerätespeicher, neues Leben, Landeswährung, Königshaus, alte und kaputte Daten, Übersicht, Lebensende.',
);
