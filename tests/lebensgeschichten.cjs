// Lebensgeschichten (js/37-lebensgeschichten.js): Rückblick, Laufbahn, Arbeitslosigkeit, Beförderung,
// Liebe, Auswanderung, Tod, Anzeige, Chronik-Grenze, Epochen und alte Spielstände.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const life = (D, cfg = {}) =>
  D.run(
    (cfg.startYear ? `eraSetupStart25=${cfg.startYear};eraStartChoice=${cfg.startYear};` : '') +
      `s=newLife(${JSON.stringify({ name: 'Test', country: 'DE', city: 'Berlin', cash: 0, age: 25, gender: 'w', ...cfg })});` +
      `eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
const json = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const years = (D, n) =>
  D.run(`for(let i=0;i<${n};i++){s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});}render();`);
// Math.random für einen Aufruf festlegen.
const fixed = (D, value, code) =>
  D.run(`(()=>{const r=Math.random;Math.random=()=>${value};try{return ${code}}finally{Math.random=r}})()`);

// --- Gegenwart: jede Figur hat einen Rückblick ---
const P = device();
life(P);
const fam = json(
  P,
  's.family.map(p=>({role:p.role,age:p.age,ev:p.story25.ev.length,first:p.story25.ev[0].t,c:p.career25,edu:p.story25.edu}))',
);
assert.ok(fam.length >= 6);
for (const p of fam) {
  assert.match(p.first, /wird geboren/, p.role + ': Geburt im Rückblick');
  if (p.age >= 18) assert.ok(p.c && p.edu, p.role + ': Laufbahn und Bildung');
}
assert.ok(
  P.run(
    '(()=>{const m=s.family.find(p=>p.role==="mother");return story25(m).spouse.name===s.family.find(p=>p.role==="father").name})()',
  ),
  'Eltern sind verheiratet',
);
assert.ok(P.run('story25(s.family.find(p=>p.role==="mother")).kids>=1'), 'Eltern haben Kinder');

// Anzeige: Profilseite, ganze Geschichte, Übersicht in der Familie
P.run('personModal(s.family.find(p=>p.role==="mother").id);render();');
const profile = P.node('#gameContent').innerHTML;
assert.match(profile, /Lebensgeschichte/);
assert.match(profile, /story-facts/);
assert.match(profile, /Familienstand/);
assert.match(profile, /Verheiratet mit/);
P.run('storyModal25(s.family.find(p=>p.role==="mother").id)');
assert.match(P.dialog(), /wird geboren/);
P.run('closeModal();go("family");render();');
assert.match(P.node('#gameContent').innerHTML, /Lebensgeschichten/);
P.run('storyOverviewModal25()');
assert.match(P.dialog(), /Lebensgeschichten/);
P.run('closeModal()');

// --- Arbeitslosigkeit, neue Stelle, Beförderung (Zufall festgelegt) ---
P.run(
  'globalThis.sib=s.family.find(p=>p.role==="father");sib.career25.out=0;sib.career25.retired=0;sib.age=40;',
);
fixed(P, 0.01, 'storyCareerYear25(s,sib)');
assert.equal(P.run('sib.job'), 'Arbeitssuchend');
assert.match(P.run('sib.story25.ev.at(-1).t'), /verliert/);
P.run('sib.career25.out=1');
fixed(P, 0.99, 'storyCareerYear25(s,sib)');
assert.match(P.run('sib.story25.ev.at(-1).t'), /findet eine neue Stelle/);
assert.notEqual(P.run('sib.job'), 'Arbeitssuchend');
assert.ok(P.run('sib.income') > 0);
P.run('sib.career25.level=0;sib.career25.since=storyYear25(s)-3;');
const levels = P.run('jobLevels25(JOBS.find(j=>j.id===sib.career25.job)).length');
if (levels > 1) {
  fixed(P, 0.05, 'storyCareerYear25(s,sib)');
  assert.equal(P.run('sib.career25.level'), 1, 'Beförderung');
  assert.match(P.run('sib.story25.ev.at(-1).t'), /befördert/);
}

// --- Liebe und Ehe einer Freundin ---
P.run(
  'globalThis.fr=person(s,"friend","w",24,null,0,{relation:80});s.family.push(fr);initStories25(s);delete story25(fr).spouse;',
);
fixed(P, 0.01, 'storyLoveYear25(s,fr)');
assert.ok(P.run('!!story25(fr).dating'), 'verliebt');
fixed(P, 0.01, 'storyLoveYear25(s,fr)');
assert.match(P.run('story25(fr).spouse.name'), /\S+ \S+/, 'geheiratet');
assert.match(P.run('fr.story25.ev.at(-1).t'), /heiratet/);

// --- Chronik bleibt übersichtlich: höchstens drei Meldungen pro Jahr plus Hinweis ---
P.run(
  'storyLogged25=0;s.log=[];for(let i=0;i<6;i++)storyAdd25(s,s.family.find(p=>p.role==="mother"),"✨","test "+i,true);',
);
const logs = json(P, 's.log.map(x=>x.text)');
assert.equal(logs.filter((t) => /test \d/.test(t)).length, 3);
assert.equal(logs.filter((t) => /Weitere Neuigkeiten/.test(t)).length, 1);
P.run('story25(s.family.find(p=>p.role==="mother")).ev.length=3');

// --- Lebensgeschichte begrenzt, Rückblick bleibt ---
P.run('globalThis.mo=s.family.find(p=>p.role==="mother");for(let i=0;i<80;i++)storyAdd25(s,mo,"✨","x"+i);');
assert.equal(P.run('mo.story25.ev.length'), 30);
assert.match(P.run('mo.story25.ev[0].t'), /wird geboren/);
assert.equal(P.run('mo.story25.ev.at(-1).t'), 'x79');

// --- Tod und Verwitwung; Geschichte bei Verstorbenen sichtbar ---
P.run('globalThis.fa=s.family.find(p=>p.role==="father");inherit(s,fa);');
assert.match(P.run('fa.story25.ev.at(-1).t'), /stirbt mit/);
P.run('storyLoveYear25(s,mo)');
assert.equal(P.run('story25(mo).spouse.gone'), 'verwitwet');
P.run('personModal(fa.id)');
assert.match(P.dialog(), /Lebensgeschichte/);
assert.match(P.dialog(), /stirbt mit/);
P.run('closeModal()');

// --- 40 Jahre ohne Fehler; Ereignisse landen in den Geschichten ---
years(P, 40);
assert.ok(P.run('s.family.some(p=>p.role!=="mother"&&p.story25.ev.some(e=>e.y>2026))'), 'neue Ereignisse');
assert.ok(P.run('s.family.every(p=>p.story25.ev.length<=30)'));

// --- Reload behält alles ---
const R = device(new Map(P.storage));
assert.equal(R.run('s.family.find(p=>p.role==="mother").story25.ev.length'), P.run('mo.story25.ev.length'));

// --- Alter Spielstand ohne Lebensgeschichten (Version 24) ---
const old = JSON.parse(P.storage.get('lebenswege-v3'));
for (const p of old.family) {
  delete p.story25;
  delete p.career25;
  p.lifeEvents19 = [{ year: 2050, text: 'spart für die Zukunft.' }];
}
const cash = old.cash;
const O = device(new Map([['lebenswege-v3', JSON.stringify(old)]]));
assert.equal(O.run('s.cash'), cash, 'Geld unverändert');
assert.ok(
  O.run('s.family.every(p=>p.story25&&p.story25.ev[0].t.startsWith("wird geboren"))'),
  'Rückblick nachgetragen',
);
assert.ok(
  O.run('s.family.some(p=>p.story25.ev.some(e=>e.t==="spart für die Zukunft."))'),
  'alte Ereignisse übernommen',
);
years(O, 2);

// --- Epochen: Berufe und Bildung passen zur Zeit ---
for (let i = 0; i < 6; i++) {
  const H = device();
  life(H, { startYear: 1800 });
  const people = json(
    H,
    's.family.filter(p=>p.career25&&p.career25.job).map(p=>({g:p.gender,job:p.career25.job,from:JOB_FROM[p.career25.job]??JOBS.find(j=>j.id===p.career25.job).from25??0,edu:p.story25.edu||""}))',
  );
  for (const p of people) {
    assert.ok(p.from <= 1800, 'Beruf existiert 1800: ' + p.job);
    if (p.g === 'w') assert.ok(!/^Studium/.test(p.edu), 'Frauen studieren vor 1900 nicht');
  }
  assert.ok(
    !H.run('s.family.some(p=>p.story25.ev.some(e=>/Informatik|Pilot|Software/.test(e.t)))'),
    'nichts Modernes',
  );
  years(H, 15);
}

// --- Auswanderung nach Amerika um 1850 ---
const A = device();
life(A, { startYear: 1850 });
A.run(
  'globalThis.adv=person(s,"friend","m",30,null,0,{relation:80,trait19:"Abenteuerlustig"});s.family.push(adv);initStories25(s);',
);
fixed(A, 0.001, 'storyLifeYear25(s,adv)');
assert.equal(A.run('adv.home19'), 'US');
assert.ok(A.run('adv.story25.ev.some(e=>/wandert nach Amerika aus/.test(e.t))'));
assert.match(A.run('storyFacts25(adv)'), /Vereinigte Staaten|USA|Amerika/);

console.log(
  'PASS: Lebensgeschichten – Rückblick, Laufbahn, Arbeitslosigkeit, Beförderung, Liebe, Chronik-Grenze, Tod, Anzeige, Reload, alte Spielstände, Epochen, Auswanderung.',
);
