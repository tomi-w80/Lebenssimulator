// Version 28 · Etappe 5: Erbfolgestreit nach einer Vereinigung, Brautwerbung als Spielmoment, Residenzstadt ausbauen.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const withRandom = (v, fn) => {
  const r = Math.random;
  Math.random = () => v;
  try {
    return fn();
  } finally {
    Math.random = r;
  }
};
const year = (D) =>
  D.run(
    's.event=null;s.eventQueue=[];s.health=100;yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[];s.used={}',
  );
// Graf mit eigener Grafschaft (Abenteuer „Vom Bauernsohn zum Reichsgrafen“)
const count = () => {
  const D = dev();
  assert.ok(D.run(`advStart27('bauer','Jakob','','m')`));
  D.run('render();s.event=null;s.eventQueue=[];forceClose()');
  D.run('s.age=30;s.adv27.rep=100;s.cash=advMoney27(s,1e7)');
  for (const k of ['buerger', 'adel', 'gut', 'frei', 'graf']) D.run(`advClimb27('${k}')`);
  D.run(`advBuyCounty27(advCounties27(s)[0].t.id);forceClose()`);
  assert.ok(D.run('iRule26(s)'));
  return D;
};
const bride = (D, tid) =>
  D.run(
    `(()=>{const st=s.hist26.w.t['${tid}'];const y=eraYear(s);st.r={n:'Karl',g:'m',b:y-57,h:'Testhaus',k:[]};st.rel=40;delete st.r.me;delete st.r.fam;st.r.k.push({n:'Agnes',g:'w',b:y-29});return 'k:${tid}:0'})()`,
  );
const findDuchy = (D) =>
  D.run(
    `(()=>{const y=histYear26(s);return Object.keys(s.hist26.w.t).find(id=>{const t=terrAt26(id,y);return t&&t.t==='duchy'&&id!==s.hist26.terr&&hereditary26(t)&&!isElector26(id,y)})})()`,
  );
// Vereinigung durch Heirat mit einer Herzogstochter; Zufall 0 → Antrag angenommen, Erbstreit angekündigt (in 1 Jahr)
const united = () => {
  const D = count(),
    home = D.run('s.hist26.terr'),
    duchy = findDuchy(D),
    key = bride(D, duchy);
  withRandom(0, () => D.run(`proposeMatch26('${key}',true)`));
  assert.ok(D.run('s.married'));
  assert.equal(D.run('s.hist26.terr'), duchy, 'Herzogtum ist Hauptland');
  D.run('forceClose();s.hist26.w.t[s.hist26.terr].tr=1e9');
  return { D, home, duchy };
};

// --- 1. Erbfolgestreit ---
{
  const { D, duchy } = united();
  const d = J(D, 's.hist26.dispute28');
  assert.equal(d.tid, duchy, 'Anspruch auf das erheiratete Land');
  assert.equal(d.y, D.run('eraYear(s)') + 1, 'Streit im nächsten Jahr');
  assert.ok(d.n, 'Anspruchsteller mit Namen');
  assert.match(D.run('dynHofItems26()'), /Erbfolgestreit droht/);
  // Im nächsten Jahr kommt die Entscheidung
  D.run('s.event=null;s.eventQueue=[];s.health=100;yearAdvance(s);s.alive=true');
  const kinds = J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)');
  assert.ok(kinds.includes('dispute28'), 'Erbfolgestreit als Entscheidung');
  // Fenster
  D.run("s.event=[s.event,...s.eventQueue].find(e=>e.kind==='dispute28');s.eventQueue=[];eventModal()");
  const html = D.dialog();
  assert.match(html, /Erbfolgestreit um/);
  assert.match(html, /Abfinden/);
  assert.match(html, /Reichskammergericht|Hofgericht/);
  // Abfinden: aus der Staatskasse, Streit beendet, Land bleibt
  const tr = D.run('s.hist26.w.t[s.hist26.terr].tr'),
    pay = D.run('s.event.opts[0].state'),
    sat = D.run('s.hist26.w.t[s.hist26.terr].sat');
  assert.ok(pay > 0);
  D.run('resolveEvent(0)');
  assert.equal(
    D.run('s.hist26.w.t[s.hist26.terr].sat'),
    Math.max(0, sat - 2),
    'Abfindung kostet etwas Stimmung',
  );
  assert.ok(!D.run('!!s.hist26.dispute28'), 'Streit beendet');
  assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), tr - pay, 'Abfindung aus der Staatskasse');
  assert.ok(J(D, 'myLands26(s)').includes(duchy), 'Land bleibt');
  assert.equal(
    D.run('s.log.filter(x=>/Erbfolgestreit|Abfindung an/.test(x.text)).length'),
    1,
    'nur ein Eintrag im Lebenslauf',
  );
  assert.match(D.run('s.hist26.chron.filter(c=>c.own).map(c=>c.t).join(" ")'), /Erbfolgestreit/);
}
// Staatskasse reicht nicht → nichts passiert
{
  const { D } = united();
  D.run('s.event=disputeEvent28(s);s.eventQueue=[];s.hist26.w.t[s.hist26.terr].tr=0');
  D.run('resolveEvent(0)');
  assert.ok(D.run('!!s.hist26.dispute28'), 'ohne Geld kein Abfinden');
  D.run('applyEvent(s,2)');
  assert.ok(D.run('!!s.hist26.dispute28'), 'auch nicht über applyEvent');
}
// Gericht: gewonnen (Zufall 0) und verloren (Zufall 0,99 → Entschädigung)
{
  const { D, duchy } = united();
  D.run('s.event=disputeEvent28(s);s.eventQueue=[]');
  const tr = D.run('s.hist26.w.t[s.hist26.terr].tr'),
    c = D.run('s.event.opts[1].state');
  withRandom(0, () => D.run('resolveEvent(1)'));
  assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), tr - c, 'nur Gerichtskosten');
  assert.ok(J(D, 'myLands26(s)').includes(duchy));
  const E = united().D;
  E.run('s.event=disputeEvent28(s);s.eventQueue=[]');
  const tr2 = E.run('s.hist26.w.t[s.hist26.terr].tr'),
    c2 = E.run('s.event.opts[1].state'),
    comp = E.run('disputeCosts28(s,s.hist26.dispute28).inc');
  withRandom(0.99, () => E.run('resolveEvent(1)'));
  assert.equal(
    E.run('s.hist26.w.t[s.hist26.terr].tr'),
    tr2 - c2 - comp,
    'Entschädigung nach verlorenem Prozess',
  );
  assert.ok(!E.run('!!s.hist26.dispute28'));
}
// Waffengang: verloren → das Land fällt an den Anspruchsteller, die Grafschaft wird wieder Hauptland
{
  const { D, duchy, home } = united();
  const name = D.run('s.hist26.dispute28.n');
  D.run('s.event=disputeEvent28(s);s.eventQueue=[]');
  withRandom(0.99, () => D.run('resolveEvent(2)'));
  assert.ok(!J(D, 'myLands26(s)').includes(duchy), 'Herzogtum verloren');
  assert.equal(D.run('s.hist26.terr'), home, 'Grafschaft wieder Hauptland');
  assert.ok(!J(D, 's.hist26.united27').includes(duchy));
  assert.equal(D.run(`s.hist26.w.t['${duchy}'].r.n`), name, 'Anspruchsteller regiert');
  assert.match(D.run('myTitle26(s)'), /^Graf von /);
  // gewonnen → Land bleibt
  const E = united();
  E.D.run('s.event=disputeEvent28(s);s.eventQueue=[]');
  withRandom(0, () => E.D.run('resolveEvent(2)'));
  assert.ok(J(E.D, 'myLands26(s)').includes(E.duchy), 'Sieg: Land bleibt');
}
// Ohne Anspruch (Zufall hoch) kein Streit; Streit entfällt, wenn das Land nicht mehr regiert wird
{
  const D = count(),
    duchy = findDuchy(D),
    key = bride(D, duchy);
  withRandom(0.7, () => D.run(`proposeMatch26('${key}',true)`));
  if (D.run('s.married')) assert.ok(!D.run('!!s.hist26.dispute28'), 'kein Streit bei hohem Zufallswert');
  const E = united().D;
  E.run('s.hist26.w.t[s.hist26.dispute28.tid].r={n:"X",g:"m",b:1400,h:""}');
  year(E);
  assert.ok(!E.run('!!s.hist26.dispute28'), 'Streit entfällt ohne Herrschaft');
}

// --- 2. Brautwerbung ---
{
  const D = count(),
    duchy = findDuchy(D),
    key = bride(D, duchy);
  assert.match(D.run('dynHofItems26()'), /Brautwerbung/);
  D.run('wooModal28()');
  assert.ok(D.dialog().includes(D.run('wooList28(s)[0].n')), 'Liste im Fenster');
  assert.ok(D.run(`wooList28(s).length`) <= 12, 'höchstens 12 Einträge');
  const c = `matchByKey26(s,'${key}')`,
    ch0 = J(D, `matchCheck26(s,${c})`).chance,
    rel0 = D.run(`s.hist26.w.t['${duchy}'].rel`),
    cash0 = D.run('s.cash'),
    gift = D.run(`wooGift28(${c})`);
  // Zufall 0 → Vorliebe „Ehre“ (Option 0); drei Treffer
  withRandom(0, () => D.run(`wooStart28('${key}')`));
  assert.match(D.dialog(), /Brautwerbung/);
  D.run('m29Pick(0);m29Pick(0);m29Pick(0)');
  assert.ok(Math.abs(D.run('s.cash') - (cash0 - gift)) < 0.02, 'Geschenk bezahlt');
  assert.equal(D.run(`s.hist26.w.t['${duchy}'].rel`), Math.min(100, rel0 + 20), 'Beziehung +20');
  const m = J(D, `matchCheck26(s,${c})`);
  // ohne den Werbungsbonus (bessere Beziehung und Kennenlernen zählen ohnehin mit)
  const plain = J(
    D,
    `(()=>{const w=s.hist26.woo28;s.hist26.woo28={};const r=matchCheck26(s,${c}).chance;s.hist26.woo28=w;return r})()`,
  );
  assert.ok(plain > ch0, 'Beziehung und Kennenlernen erhöhen die Aussicht');
  assert.equal(m.chance, Math.min(95, plain + 25), 'Aussicht +25 %');
  assert.ok(m.checks.some(([a]) => a === 'Brautwerbung'));
  D.run('m29Close()');
  // einmal im Jahr je Hof
  D.run(`wooStart28('${key}')`);
  assert.ok(!D.run('MOMENT29.cur'), 'nur einmal im Jahr');
  // Wirkung endet nach dem folgenden Jahr
  D.run(`s.hist26.woo28['${duchy}'].y-=2`);
  assert.ok(!J(D, `matchCheck26(s,${c})`).checks.some(([a]) => a === 'Brautwerbung'));
}
// Daneben gegriffen: Beziehung sinkt, keine Hilfe beim Antrag
{
  const D = count(),
    duchy = findDuchy(D),
    key = bride(D, duchy),
    rel0 = D.run(`s.hist26.w.t['${duchy}'].rel`);
  withRandom(0, () => D.run(`wooStart28('${key}')`));
  D.run('m29Pick(1);m29Pick(2);m29Pick(2)');
  assert.equal(D.run(`s.hist26.w.t['${duchy}'].rel`), rel0 - 5);
  assert.equal(D.run(`s.hist26.woo28['${duchy}'].b`), 0);
  // Morgengabe ohne Geld nicht wählbar
  const E = count(),
    d2 = findDuchy(E),
    k2 = bride(E, d2);
  E.run(`s.cash=wooGift28(matchByKey26(s,'${k2}'))`);
  withRandom(0, () => E.run(`wooStart28('${k2}')`));
  E.run('m29Pick(0);m29Pick(0)');
  assert.ok(E.run('MOMENT29.cur.opts[1].off'), 'Morgengabe gesperrt ohne Geld');
}

// --- 3. Residenzstadt ---
{
  const D = count();
  assert.match(D.run('dynHofItems26()'), /Residenzstadt/);
  D.run('s.hist26.w.t[s.hist26.terr].tr=1e9;resModal28()');
  assert.match(D.dialog(), /Residenzstadt/);
  assert.match(D.dialog(), /Marktplatz/);
  const inc0 = D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))'),
    kammer0 = D.run('kammerEur27(s)'),
    tr0 = D.run('s.hist26.w.t[s.hist26.terr].tr'),
    sat0 = D.run('s.hist26.w.t[s.hist26.terr].sat');
  D.run("resBuild28('markt')");
  const st = J(D, 's.hist26.w.t[s.hist26.terr]');
  assert.ok(st.bld28.markt, 'Markt gebaut');
  assert.equal(st.tr, tr0 - Math.round(inc0 * 0.6), 'Kosten aus der Staatskasse');
  assert.equal(st.sat, Math.min(100, sat0 + 2));
  const inc1 = D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))');
  assert.equal(inc1, Math.round(inc0 * 1.08), 'Einnahmen +8 %');
  assert.ok(D.run('kammerEur27(s)') > kammer0, 'Kammergut wächst mit');
  // Kosten richten sich nach den Einnahmen ohne Bauten
  const tr1 = D.run('s.hist26.w.t[s.hist26.terr].tr');
  D.run("resBuild28('muehle')");
  assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), tr1 - Math.round(inc0 * 0.4));
  // Jeder Bau nur einmal; Hoftheater erst ab 1650; ohne Geld kein Bau
  const tr2 = D.run('s.hist26.w.t[s.hist26.terr].tr');
  D.run("resBuild28('markt');resBuild28('theater')");
  assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), tr2);
  assert.ok(!D.run('!!s.hist26.w.t[s.hist26.terr].bld28.theater'));
  D.run("s.hist26.w.t[s.hist26.terr].tr=0;resBuild28('schule')");
  assert.ok(!D.run('!!s.hist26.w.t[s.hist26.terr].bld28.schule'));
}
// Spital hält die Zufriedenheit jedes Jahr ein wenig oben
{
  const sat = (spital) => {
    const D = count();
    D.run('s.hist26.w.t[s.hist26.terr].tr=1e9');
    if (spital) D.run("resBuild28('spital')");
    D.run('s.hist26.w.t[s.hist26.terr].sat=50');
    withRandom(0.5, () => year(D));
    return D.run('s.hist26.w.t[s.hist26.terr].sat');
  };
  assert.equal(sat(true) - sat(false), 1, 'Spital +1 Zufriedenheit im Jahr');
}
// Normalmodus: regierender Kurfürst von Sachsen kann ebenfalls bauen
{
  const D = dev();
  D.run(
    "histCreating26={birth:1500,estate:'ruler',terr:'saxony',house:'Wettiner',name:'Friedrich von Sachsen',alt:''};try{s=newLife({name:'Friedrich von Sachsen',country:'DE',city:'Dresden',cash:0,age:30,gender:'m'})}finally{histCreating26=null};ensureLife(s)",
  );
  assert.ok(!D.run('!!s.adv27'));
  assert.ok(D.run('ruling60(s)'), 'regiert selbst');
  D.run("s.hist26.w.t[s.hist26.terr].tr=1e9;resBuild28('strasse')");
  assert.ok(D.run('!!s.hist26.w.t[s.hist26.terr].bld28.strasse'), 'Bau im Normalmodus');
}
console.log('Erbfolgestreit, Brautwerbung und Residenzstadt: alle Prüfungen bestanden');
