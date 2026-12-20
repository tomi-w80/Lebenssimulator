// Version 27 · Etappe 4: Spielmomente in beiden Modi (js/49-spielmomente.js) – Turnier, Heiratsverhandlung,
// mündliche Prüfung und Verhör als Szenen über mehrere Runden.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const life = (cfg = {}) => {
  const D = device(),
    year = cfg.startYear;
  D.run(
    (year ? `eraSetupStart25=${year};eraStartChoice=${year};` : '') +
      `s=newLife(${JSON.stringify({ name: 'Mia Moment', country: 'DE', city: 'Berlin', cash: 50000, age: 25, gender: 'w', ...cfg })});` +
      `eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();globalThis.__rnd=Math.random;`,
  );
  return D;
};
// Zufall festlegen: eine feste Zahl oder eine Folge
const luck = (D, v) =>
  D.run(
    v === null
      ? 'Math.random=__rnd'
      : Array.isArray(v)
        ? `{const q=${JSON.stringify(v)};let k=0;Math.random=()=>q[Math.min(k++,q.length-1)]}`
        : `Math.random=()=>${v}`,
  );
const cur = (D) =>
  J(
    D,
    'MOMENT29.cur && {round:MOMENT29.cur.round,done:MOMENT29.cur.done,opts:MOMENT29.cur.opts.map(o=>o.label),result:MOMENT29.cur.result,meter:MOMENT29.cur.meter?.v}',
  );
const pickL = (D, label) => {
  const c = cur(D);
  const i = c.opts.findIndex((o) => o.startsWith(label));
  assert.ok(i >= 0, 'Antwort "' + label + '" in: ' + c.opts.join(' | '));
  D.run(`m29Pick(${i})`);
};
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.02, msg + ': ' + a + ' ≠ ' + b);

// --- 1. Turnier: vor 1600 Tjost, danach Fechten; passende Antworten gewinnen ---
{
  const D = life({ startYear: 1500 });
  assert.equal(D.run('tourneyKind29()'), 'tjost');
  assert.ok(D.run('simpleActivities()').includes('Ritterturnier'), 'in den Aktivitäten');
  const cash0 = D.run('s.cash'),
    fee = D.run('m29Amt(250)'),
    prize = D.run('m29Amt(6000)');
  // Haltung 0 (vorsichtig) richtig gelesen → Helm (Antwort 1) ist die beste Wahl; Zufall 0.1 gewinnt
  luck(D, 0.1);
  D.run('tourney29()');
  assert.ok(D.dialog().includes('Ritterturnier') && D.dialog().includes('Runde 1 von 3'));
  assert.ok(D.dialog().includes('hält den Schild hoch'), 'Haltung wird angezeigt');
  for (let r = 0; r < 3; r++) pickL(D, 'Auf den Helm zielen');
  const c = cur(D);
  assert.ok(c.done && c.result.startsWith('Turniersieg'), c.result);
  near(D.run('s.cash'), cash0 - fee + prize, 'Startgeld und Preisgeld');
  assert.ok(D.run('s.log[0].text').includes('Turniersieg'), 'Chronik');
  D.run('m29Close()');
  assert.equal(D.run('tourneyLock29()'), 'Dieses Jahr schon angetreten', 'einmal pro Jahr');
  D.run('tourney29()');
  assert.equal(D.run('MOMENT29.cur'), null);
  // Falsche Antworten verlieren meist: Zufall 0.6 schlägt nur die beste Wahl (0.78)
  D.run('s.used={}');
  luck(D, [0.6, 0.1]); // Haltung 1 (angriffslustig), richtig gelesen
  D.run('tourney29()');
  D.run('MOMENT29.cur.stance=1');
  luck(D, 0.6);
  pickL(D, 'Auf den Helm zielen');
  assert.ok(D.run('MOMENT29.cur.wins') === 0, 'riskant gegen Angriff verliert bei 0.6');
  D.run('MOMENT29.cur.stance=1');
  pickL(D, 'Ausweichen und kontern');
  assert.ok(D.run('MOMENT29.cur.wins') === 1, 'Konter gegen Angriff gewinnt bei 0.6');
  luck(D, null);
  // Später: Fechtturnier
  const F = life({ startYear: 1800 });
  assert.equal(F.run('tourneyKind29()'), 'fecht');
  assert.ok(F.run('simpleActivities()').includes('Fechtturnier'));
  const P = life({ cash: 0 });
  assert.ok(P.run('tourneyLock29()').startsWith('Startgeld'), 'ohne Geld kein Turnier');
  P.run('tourney29()');
  assert.equal(P.run('MOMENT29.cur'), null);
  const K = life({ age: 12 });
  assert.equal(K.run('tourneyLock29()'), 'Von 16 bis 55 Jahren');
}

// --- 2. Heiratsverhandlung: nur verlobt, Gegenangebote, Geduld, Verzicht ---
{
  const D = life({ startYear: 1700 });
  assert.ok(!D.run('simpleActivities()').includes('Heiratsverhandlung'), 'ohne Verlobung kein Eintrag');
  D.run("{const p=person(s,'partner','m',27);p.relation=90;s.family.push(p);s.partner=p.id;s.engaged=true}");
  assert.equal(D.run('weddingTalkLock29()'), '');
  assert.equal(D.run('dowryName29()'), 'Mitgift');
  D.run('weddingTalk29()');
  const offer0 = D.run('MOMENT29.cur.offer');
  // Gegenangebot angenommen (Zufall 0) → +15 %
  luck(D, 0);
  pickL(D, 'Etwas mehr verlangen');
  near(D.run('MOMENT29.cur.offer'), Math.round(offer0 * 1.15 * 100) / 100, '+15 %');
  // Zweimal abgelehnt (Zufall 0.99) bei großem Gegenangebot → Geduld am Ende
  luck(D, 0.99);
  pickL(D, 'Deutlich mehr verlangen');
  const c1 = cur(D);
  assert.ok(!c1.done && c1.meter < 100, 'Geduld sinkt');
  D.run('MOMENT29.cur.patience=10');
  pickL(D, 'Deutlich mehr verlangen');
  const c2 = cur(D);
  assert.ok(c2.done && c2.result.includes('bricht die Verhandlung'), c2.result);
  assert.equal(D.run('weddingTalkLock29()'), 'Bereits verhandelt', 'nur einmal pro Partner');
  luck(D, null);
  // Normal: annehmen bringt das Geld
  const N = life();
  N.run("{const p=person(s,'partner','m',27);p.relation=90;s.family.push(p);s.partner=p.id;s.engaged=true}");
  assert.equal(N.run('dowryName29()'), 'Hochzeitszuschuss');
  const cash = N.run('s.cash');
  N.run('weddingTalk29()');
  const offer = N.run('MOMENT29.cur.offer');
  pickL(N, 'Annehmen');
  near(N.run('s.cash'), cash + offer, 'Zuschuss ausgezahlt');
  // Verzicht: kein Geld, Beziehung +12
  const V = life();
  V.run("{const p=person(s,'partner','w',27);p.relation=80;s.family.push(p);s.partner=p.id;s.engaged=true}");
  const c0 = V.run('s.cash');
  V.run('weddingTalk29()');
  pickL(V, 'Als Geste verzichten');
  assert.equal(V.run('s.cash'), c0);
  assert.equal(V.run('currentPartner().relation'), 92);
  // Die Hochzeitsplanung bietet die Verhandlung an
  const W = life();
  W.run("{const p=person(s,'partner','m',27);p.relation=90;s.family.push(p);s.partner=p.id;s.engaged=true}");
  W.run('weddingModal()');
  assert.ok(W.dialog().includes('Hochzeitszuschuss verhandeln'), 'Knopf in der Hochzeitsplanung');
}

// --- 3. Mündliche Prüfung: Fachfrage, Prüfertyp, Note und Studienleistung ---
{
  const D = life({ age: 21 });
  assert.ok(D.run('examLock29()').startsWith('Nur während'), 'ohne Studium gesperrt');
  D.run(
    "s.study={id:'teacher',kind:'university',progress:0};ensureLife(s);s.study.academic.performance=50;s.edu=60",
  );
  assert.ok(D.run('simpleActivities()').includes('Mündliche Prüfung'));
  // Prüfer 0 (streng), richtig gelesen, Frage 0; dann jede Stilfrage gelingt (Zufall 0)
  luck(D, 0);
  D.run('exam29()');
  assert.ok(D.dialog().includes('Ein Kind versteht die Aufgabe nicht'), 'Fachfrage des Studiengangs');
  pickL(D, 'Die Aufgabe mit einem neuen Beispiel erklären');
  pickL(D, 'Sachlich und knapp');
  pickL(D, 'Sachlich und knapp');
  const c = cur(D);
  assert.ok(c.done && c.result.includes('Note 1,0'), c.result);
  assert.equal(D.run('s.study.academic.performance'), 65, '+15 Studienleistung');
  assert.equal(D.run('examLock29()'), 'Dieses Jahr schon abgelegt');
  // Schlecht: falsch und unpassend → nicht bestanden
  D.run('s.used={};m29Close()');
  luck(D, [0.5, 0.5, 0, 0.99, 0.99]); // zerstreut, richtig gelesen, Frage 0, dann misslingt alles
  D.run('exam29()');
  pickL(D, 'Die Lösung vorsagen');
  pickL(D, 'Sachlich und knapp');
  pickL(D, 'Sachlich und knapp');
  assert.ok(cur(D).result.startsWith('Nicht bestanden'), cur(D).result);
  assert.equal(D.run('s.study.academic.performance'), 57);
  luck(D, null);
  // Vor 1800 heißt es Disputation
  const H = life({ startYear: 1700 });
  assert.equal(H.run('examTitle29()'), 'Disputation vor der Fakultät');
}

// --- 4. Verhör: Vorladung als Ereignis, Beistand, drei Fragen, Urteil ---
{
  const D = life();
  // Ereignis kommt höchstens alle 10 Jahre
  luck(D, 0);
  D.run('s.event=null;s.eventQueue=[];yearAdvance(s)');
  const all = J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)');
  assert.ok(all.includes('moment29'), 'Vorladung: ' + all);
  D.run('s.event=null;s.eventQueue=[];yearAdvance(s)');
  assert.ok(
    !J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)').includes('moment29'),
    'nicht im Folgejahr',
  );
  luck(D, null);
  // Mit Anwalt: kostet, startet bei Verdacht 35; Zeugen und ruhige Antworten → Freispruch
  D.run("{const p=person(s,'friend','m',30);s.family.push(p)}");
  D.run('s.event=summons29(s);s.eventQueue=[];eventModal()');
  assert.ok(D.dialog().includes('Vorladung zur Polizei') && D.dialog().includes('Mit Anwalt erscheinen'));
  const cash = D.run('s.cash'),
    fee = D.run('m29Amt(1500)');
  luck(D, 0.5);
  D.run('resolveEvent(1)');
  near(D.run('s.cash'), cash - fee, 'Anwalt bezahlt');
  assert.equal(cur(D).meter, 35, 'Verdacht beginnt niedriger');
  pickL(D, 'Bei Freunden');
  pickL(D, 'Ruhig erklären');
  pickL(D, 'Um Nachsicht bitten');
  assert.ok(cur(D).done && cur(D).result.startsWith('Freispruch'), cur(D).result);
  D.run('m29Close()');
  // Ohne Zeugen und trotzig → harte Strafe
  const H = life({ startYear: 1700 });
  H.run('s.family=s.family.filter(p=>p.role!=="friend");s.partner=null');
  H.run('s.event=summons29(s);s.eventQueue=[]');
  assert.equal(H.run('s.event.title'), 'Vorladung bei Hof');
  luck(H, 0.99);
  H.run('resolveEvent(0)');
  const h0 = H.run('s.health');
  pickL(H, 'Bei Freunden'); // niemand bestätigt: +15
  pickL(H, 'Den Zeugen als Lügner'); // ohne Beweise: +15
  pickL(H, 'Schweigen');
  const hc = cur(H);
  assert.ok(hc.done && hc.result.includes('Kerker'), hc.result);
  assert.equal(H.run('s.health'), h0 - 12);
  // Nicht erscheinen: Strafe ohne Szene
  const N = life();
  N.run('s.event=summons29(s);s.eventQueue=[]');
  const c0 = N.run('s.cash'),
    fine = N.run('m29Amt(4000)');
  N.run('resolveEvent(2)');
  near(N.run('s.cash'), c0 - fine, 'Strafe');
  assert.equal(N.run('MOMENT29.cur'), null);
}

// --- 5. Abenteuermodus: Ansehen und Rivale ---
{
  const D = device();
  D.run("advStart27('bauer','Jakob','','m');s.event=null;s.eventQueue=[];forceClose();advCastInit28(s)");
  D.run('s.age=20;s.health=90;s.cash=advMoney27(s,50000)');
  const rep = D.run('s.adv27.rep || 0');
  D.run('Math.random=()=>0.1;tourney29()');
  for (let r = 0; r < 3; r++) pickL(D, 'Auf den Helm zielen');
  assert.equal(D.run('s.adv27.rep'), rep + 6, 'Turniersieg bringt Ansehen');
  // Der Rivale zeigt dich an; ein Freispruch bringt Beweise gegen ihn
  const e = J(D, 'summons29(s)');
  const rival = J(D, "s.adv27.story.cast.find(c=>c.k==='rival')");
  assert.ok(e.text.startsWith(rival.name), 'Ankläger ist der Rivale');
  D.run('s.event=summons29(s);s.eventQueue=[];m29Close()');
  D.run("s.adv27.story.cast.find(c=>c.k==='rival').proof=60");
  D.run('Math.random=()=>0.5;resolveEvent(0)');
  pickL(D, 'Zu Hause');
  pickL(D, 'Den Zeugen als Lügner');
  pickL(D, 'Um Nachsicht bitten');
  assert.ok(cur(D).result.startsWith('Freispruch'), cur(D).result);
  assert.equal(D.run("s.adv27.story.cast.find(c=>c.k==='rival').proof"), 75);
}

// --- 6. Ohne Ereignisse (Testläufe) keine Vorladung; Normalmodus-Jahre bleiben stabil ---
{
  const D = life();
  D.run('Math.random=()=>0');
  D.run('s.event=null;s.eventQueue=[];yearAdvance(s,{events:false})');
  assert.ok(!J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)').includes('moment29'));
}

console.log('Spielmomente: alle Prüfungen bestanden');
