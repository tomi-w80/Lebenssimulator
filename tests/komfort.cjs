// Version 27 · Etappe 5: Komfort im Abenteuermodus (js/50-komfort.js) – Schnellvorlauf, der Alltagsereignisse
// selbst entscheidet und bei Wichtigem anhält, und die geführte Einführung.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const adv = (id = 'hanse', storage) => {
  const D = device(storage);
  D.run(`advStart27('${id}','Jakob','','m');s.event=null;s.eventQueue=[];forceClose();render()`);
  return D;
};
// Jahre nach Plan: jedes Jahr bekommt genau die angegebenen Ereignisse (und optional eine Änderung)
const plan = (D, years) => {
  D.run(`globalThis.__plan=${JSON.stringify(years)};
    {const ya=yearAdvance;yearAdvance=function(l,...a){const r=ya(l,...a);const p=__plan.shift()||{ev:[]};
      l.event=null;l.eventQueue=[];l.pregnancy=null;if(l.adv27.story)l.adv27.story.pend=[];if(p.health!=null)l.health=p.health;if(p.done)l.adv27.done.test=1;
      if(p.dead){l.alive=false}
      if(p.ev.length){l.event=p.ev[0];l.eventQueue=p.ev.slice(1)}return r}}`);
};
const routine = (t = 'Ein Fest') => ({
  title: t,
  text: '…',
  opts: [
    { label: 'Feiern', happy: 3, desc: 'Gefeiert.' },
    { label: 'Ausruhen', health: 4, desc: 'Ausgeruht.' },
  ],
});
const story = {
  kind: 'adv28',
  id28: 'x',
  icon: '🎭',
  title: 'Eine wichtige Geschichte',
  text: '…',
  opts: [
    { label: 'A', fx: 'none' },
    { label: 'B', fx: 'none' },
  ],
};

// --- 1. Welche Ereignisse das Spiel selbst entscheidet ---
{
  const D = adv();
  const c = (e) => D.run(`fastChoice29(s, ${JSON.stringify(e)})`);
  assert.equal(c(routine()), 1, 'Gesundheit wiegt mehr als Glück');
  assert.equal(c({ kind: 'notice', opts: [{ label: 'OK' }] }), 0, 'Mitteilung bestätigen');
  assert.equal(
    c({ kind: 'adv28', opts: [{ label: 'Danke', fx: 'dank' }] }),
    0,
    'Geschichte mit einer Antwort',
  );
  assert.equal(
    c({ kind: 'adv28', opts: [{ label: 'Zahlen', cost: 100, fx: 'x' }] }),
    -1,
    'Kosten → selbst entscheiden',
  );
  assert.equal(c(story), -1, 'echte Geschichte → anhalten');
  assert.equal(
    c({ kind: 'moment29', opts: [{ label: 'Hingehen' }, { label: 'Anwalt' }] }),
    -1,
    'Vorladung → anhalten',
  );
  assert.equal(
    c({ title: 'Schule', opts: [{ label: 'A', sub: 'math', delta: 3 }] }),
    -1,
    'unbekannte Wirkung → anhalten',
  );
  // Zu teure Gebühr wird gemieden
  D.run('s.cash=100');
  assert.equal(
    c({
      opts: [
        { label: 'Teuer', fee: 50, happy: 20 },
        { label: 'Gratis', happy: 2 },
      ],
    }),
    1,
  );
  assert.equal(c({ opts: [{ label: 'Teuer', fee: 50, happy: 20 }] }), -1, 'nichts bezahlbar → anhalten');
}

// --- 2. Normalmodus: kein Schnellvorlauf ---
{
  const D = device();
  D.run(
    "s=newLife({name:'Lea Normal',country:'DE',city:'Berlin',cash:0,age:30,gender:'w'});ensureLife(s);render()",
  );
  assert.equal(D.run('fastLock29()'), 'Nur in einem laufenden Abenteuer');
  const age = D.run('s.age');
  D.run('advFast29()');
  assert.equal(D.run('s.age'), age);
  assert.ok(!D.run('simpleHome()').includes('vorspulen'), 'kein Knopf im Normalmodus');
}

// --- 3. Fünf ruhige Jahre am Stück ---
{
  const D = adv();
  plan(D, [
    {
      ev: [
        routine(),
        {
          kind: 'notice',
          category: 'Info',
          icon: 'ℹ️',
          title: 'Hinweis',
          text: '…',
          details: [],
          opts: [{ label: 'Weiter' }],
        },
      ],
    },
    { ev: [] },
    { ev: [routine()] },
    { ev: [] },
    { ev: [] },
  ]);
  const age = D.run('s.age');
  D.run('advFast29()');
  const f = J(D, 's.fast29');
  assert.equal(f.years, 5, 'fünf Jahre');
  assert.equal(f.auto, 3, 'drei Alltagsentscheidungen');
  assert.equal(f.stop, '');
  assert.equal(D.run('s.age'), age + 5);
  assert.ok(D.run('s.log.some(x=>x.text==="Ausgeruht.")'), 'Entscheidung steht in der Chronik');
  assert.ok(D.toasts.at(-1).includes('5 Jahre vorgespult'), D.toasts.at(-1));
}

// --- 4. Anhalten bei Wichtigem ---
{
  // Geschichte im dritten Jahr: anhalten und das Fenster öffnen
  const D = adv();
  plan(D, [{ ev: [routine()] }, { ev: [] }, { ev: [routine(), story] }]);
  D.run('advFast29()');
  const f = J(D, 's.fast29');
  assert.equal(f.years, 3);
  assert.equal(f.stop, 'Eine wichtige Geschichte');
  assert.ok(D.dialog().includes('Eine wichtige Geschichte'), 'Geschichte wird gezeigt');
  // Mit offener Entscheidung geht es nicht weiter
  assert.equal(D.run('fastLock29()'), 'Erst die offene Entscheidung treffen');
  const age = D.run('s.age');
  D.run('advFast29()');
  assert.equal(D.run('s.age'), age);
  // Fortschritt bei den Zielen
  const P = adv();
  plan(P, [{ ev: [] }, { ev: [], done: true }, { ev: [] }]);
  P.run('advFast29()');
  assert.deepEqual(J(P, '[s.fast29.years, s.fast29.stop]'), [2, 'Fortschritt im Abenteuer']);
  // Schlechte Gesundheit
  const H = adv();
  plan(H, [{ ev: [], health: 20 }, { ev: [] }]);
  H.run('advFast29()');
  assert.deepEqual(J(H, '[s.fast29.years, s.fast29.stop]'), [1, 'Deine Gesundheit ist angeschlagen']);
  // Lebensende
  const T = adv();
  plan(T, [{ ev: [] }, { ev: [], dead: true }]);
  T.run('advFast29()');
  assert.equal(T.run('s.fast29.stop'), 'Lebensende');
}

// --- 5. Abenteuer-Karte: Knöpfe nur im laufenden Abenteuer ---
{
  const D = adv();
  const card = D.run('advCard27(s)');
  assert.ok(card.includes('Bis zu 5 Jahre vorspulen') && card.includes('Einführung'));
  D.run('s.event={title:"x",opts:[{label:"a"}]}');
  assert.ok(/<button[^>]*disabled[^>]*>⏩/.test(D.run('advCard27(s)')), 'gesperrt bei offener Entscheidung');
  D.run("s.event=null;s.adv27.end={stars:1,why:'win'}");
  assert.ok(!D.run('advCard27(s)').includes('vorspulen'), 'nach dem Ende kein Vorlauf');
}

// --- 6. Einführung: geführte Seiten, beim zweiten Abenteuer kurz ---
{
  const store = new Map(),
    D = adv('bauer', store);
  D.run('advIntro27()');
  let d = D.dialog();
  assert.ok(d.includes('Deine Ziele') && d.includes('Weiter') && d.includes('Überspringen'), 'erste Seite');
  D.run('advIntroPage29(1)');
  assert.ok(D.dialog().includes('Ständeleiter'), 'Tipps zum Szenario');
  D.run('advIntroPage29(2)');
  assert.ok(D.dialog().includes('Rivale'), 'Geschichten');
  D.run('advIntroPage29(3)');
  d = D.dialog();
  assert.ok(d.includes('Schnellvorlauf') && d.includes("Los geht's") && d.includes('Zurück'), 'letzte Seite');
  D.run('introDone29()');
  assert.equal(D.dialog(), '', 'geschlossen');
  // Zweites Abenteuer auf demselben Gerät: kurze Fassung mit der Möglichkeit, die Einführung zu sehen
  const E = adv('krieg', store);
  E.run('advIntro27()');
  d = E.dialog();
  assert.ok(d.includes("Los geht's") && d.includes('Einführung ansehen') && !d.includes('Überspringen'));
  // Jedes Szenario hat Tipps
  assert.ok(E.run('ADV27.every(x=>INTRO_TIPS29[x.id]?.length>=2)'), 'Tipps für alle Szenarien');
}

console.log('Komfort: alle Prüfungen bestanden');
