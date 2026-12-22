// Version 28 · Etappe 4: drei neue Abenteuer – Vom Knappen zum Ritter, Der Erfinder, Auswanderung nach Amerika.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');
const start = (id, g = 'm') => {
  const D = dev();
  assert.ok(D.run(`advStart27('${id}','Jakob','','${g}')`), id + ' startet');
  D.run('render();s.event=null;s.eventQueue=[];forceClose()');
  return D;
};
const year = (D, n = 1) => {
  for (let i = 0; i < n; i++)
    D.run(
      's.event=null;s.eventQueue=[];s.health=100;if(s.alive)yearAdvance(s);s.event=null;s.eventQueue=[];s.used={}',
    );
};
// Zufall festlegen (Math ist mit dem Testprozess geteilt – danach zurücksetzen)
const withRandom = (v, fn) => {
  const r = Math.random;
  Math.random = () => v;
  try {
    return fn();
  } finally {
    Math.random = r;
  }
};
const st = (D) => J(D, 's.adv27.st');

// --- Auswahl im Startbildschirm ---
{
  const D = dev();
  const ids = J(D, 'ADV27.map(x=>x.id)');
  for (const id of ['knappe', 'erfinder', 'amerika']) assert.ok(ids.includes(id), id + ' in der Liste');
  assert.equal(ids.length, 12, 'fünf alte, drei aus Version 28 und vier aus Version 30');
}

// --- 1. Vom Knappen zum Ritter ---
{
  const D = start('knappe');
  assert.equal(D.run('eraYear(s)'), 1480);
  assert.equal(D.run('s.age'), 12);
  assert.match(D.run('s.city'), /Gut bei Stuttgart/);
  assert.equal(D.run('s.hist26.estate'), 'gentry');
  assert.equal(D.run('myTitle26(s)'), 'Page');
  D.run('advModal27()');
  assert.match(text(D), /Ausbildung/);
  assert.match(text(D), /Ritterschlag/);

  // Übungen: einmal im Jahr
  const s0 = st(D).skill;
  withRandom(0.5, () => D.run("knightDrill59('reiten')"));
  const s1 = st(D).skill;
  assert.ok(s1 > s0, 'Reiten bringt Ausbildung');
  D.run("knightDrill59('reiten')");
  assert.equal(st(D).skill, s1, 'nur einmal im Jahr');
  const rep0 = D.run('s.adv27.rep');
  D.run("knightDrill59('hof')");
  assert.equal(D.run('s.adv27.rep'), rep0 + 2, 'Höfische Bildung bringt Ansehen');

  // Mit 14 Knappe
  year(D, 2);
  assert.equal(D.run('s.age'), 14);
  assert.equal(D.run('myTitle26(s)'), 'Knappe');
  assert.ok(st(D).knappe, 'Knappenzeit vermerkt');

  // Ritterschlag erst mit 18, Ausbildung 60, Ansehen 30 und Geld für Rüstung
  assert.equal(D.run('knightLock59(s)'), 'Ab 18 Jahren');
  year(D, 4);
  D.run('s.adv27.st.skill=40');
  assert.equal(D.run('knightLock59(s)'), 'Ausbildung mindestens 60');
  D.run('s.adv27.st.skill=60;s.adv27.rep=20');
  assert.equal(D.run('knightLock59(s)'), 'Ansehen mindestens 30');
  D.run('s.adv27.rep=30;s.cash=0');
  assert.match(D.run('knightLock59(s)'), /Rüstung und Pferd kosten/);
  D.run('s.cash=advMoney27(s,20000)');
  const cash0 = D.run('s.cash');
  D.run('knightDub59()');
  assert.ok(st(D).ritter, 'zum Ritter geschlagen');
  assert.equal(st(D).ritterAge, 18);
  assert.ok(
    Math.abs(D.run('s.cash') - (cash0 - D.run('advMoney27(s,KNIGHT_COST59)'))) < 0.02,
    'Rüstung bezahlt',
  );
  assert.equal(D.run('myTitle26(s)'), 'Ritter');
  assert.ok(J(D, 's.adv27.done').ritter, 'Ziel Ritterschlag');
  assert.ok(J(D, 's.adv27.done').jung, 'Bonus vor dem 21. Geburtstag');

  // Turnier zählt: drei Siege
  D.run('s.cash=advMoney27(s,20000);s.health=100');
  const sk = st(D).skill;
  withRandom(0, () => D.run('tourney29();m29Pick(0);m29Pick(0);m29Pick(0)'));
  assert.equal(st(D).tw, 1, 'Turniersieg gezählt');
  assert.equal(st(D).skill, sk + 3, 'Turnier bringt Ausbildung');
  D.run('m29Close()');

  // Kriegszug: Erfolg bringt Beute
  const c1 = D.run('s.cash');
  withRandom(0.5, () => D.run('knightCampaign59()'));
  assert.ok(D.run('s.cash') > c1, 'Beute');
  assert.ok(st(D).skill >= sk + 8, 'Kriegszug bringt Ausbildung');

  // Lehen: Bitte mit hohem Ansehen
  D.run('s.used={};s.adv27.rep=80');
  withRandom(0, () => D.run('knightAskFief59()'));
  const l = st(D).lehen;
  assert.ok(l && l.n, 'Lehen erhalten');
  assert.equal(D.run('myTitle26(s)'), 'Ritter auf ' + l.n);
  // Beide Hauptziele erreicht → geschafft
  const a = J(D, 's.adv27');
  assert.ok(a.end && a.end.stars >= 2, 'Abenteuer geschafft mit Bonus');
  assert.equal(a.end.why, 'win');
}
// Lehen bringt jährliche Einkünfte; Weibliche Titel
{
  const D = start('knappe', 'w');
  assert.equal(D.run('myTitle26(s)'), 'Edelfräulein');
  assert.match(D.run('advScenario27(s).n(s.gender)'), /Ritterin/);
  D.run("s.adv27.st.ritter=1490;s.adv27.st.lehen={n:'Gut Lindenhof',y:1490}");
  assert.equal(D.run('myTitle26(s)'), 'Ritterin auf Gut Lindenhof');
  D.run('s.adv27.end={stars:0,y:1480,why:"x"};s.adv27.end=null');
  const c = D.run('s.cash');
  withRandom(0.5, () => year(D));
  const fief = D.run('advMoney27(s,KNIGHT_FIEF_INCOME59)');
  assert.ok(D.run('s.cash') - c >= fief * 0.79, 'Einkünfte aus dem Lehen');
}
// Ritterschlag nicht im Normalmodus erreichbar; ohne Abenteuer passiert nichts
{
  const D = dev();
  D.run("s=newLife({name:'Lea Normal',country:'DE',city:'Berlin',cash:0,age:20,gender:'w'});ensureLife(s)");
  D.run('knightDub59();inventTinker59(true);usEnglish59()');
  assert.ok(!D.run('!!s.adv27'));
}

// --- 2. Der Erfinder ---
{
  const D = start('erfinder');
  assert.equal(D.run('eraYear(s)'), 1790);
  assert.equal(D.run('s.city'), 'Chemnitz');
  assert.equal(D.run('s.age'), 20);
  assert.ok(Math.abs(D.run('s.cash') - D.run('advMoney27(s,40000)')) < 0.02, 'Startkapital');
  D.run('advModal27()');
  assert.match(text(D), /Deine Werkstatt/);
  assert.match(text(D), /Leipziger Messe/);

  // Tüfteln bis zur Erfindung
  withRandom(0.5, () => D.run('inventTinker59(true)'));
  const idea = st(D).idea;
  assert.ok(idea >= 20, 'Fortschritt');
  D.run('inventTinker59(true)');
  assert.equal(st(D).idea, idea, 'einmal im Jahr');
  D.run('s.used={};s.adv27.st.idea=95');
  withRandom(0.5, () => D.run('inventTinker59(false)'));
  const inv = st(D).inv;
  assert.equal(inv.length, 1, 'Erfindung gelungen');
  assert.equal(inv[0].priv, false);
  assert.equal(st(D).idea, 0);
  assert.match(D.run('s.log.map(x=>x.text).join(" ")'), /Durchbruch/);

  // Ohne Schutz: Nachahmer
  const D2 = start('erfinder');
  D2.run("s.adv27.st.inv=[{n:'eine Papiermaschine',y:1790,priv:false}]");
  withRandom(0.05, () => year(D2));
  assert.ok(st(D2).inv[0].copied, 'Ungeschützte Erfindung nachgebaut');
  D2.run('inventProtectApply59(0)');
  assert.equal(st(D2).inv[0].priv, false, 'Nachgebautes lässt sich nicht mehr schützen');

  // Privileg vor 1877
  assert.equal(D.run('inventProtect59(s)'), 'Privileg');
  withRandom(0, () => D.run('inventProtectApply59(0)'));
  assert.equal(st(D).inv[0].priv, 1790, 'Privileg erteilt');
  assert.ok(J(D, 's.adv27.done').erfindung, 'Ziel Erfindung');

  // Ausbau: Manufaktur braucht Geld
  D.run('s.cash=0');
  D.run('inventExpand59()');
  assert.equal(st(D).stage, 0, 'ohne Geld kein Ausbau');
  D.run('s.cash=advMoney27(s,400000)');
  D.run('inventExpand59()');
  assert.equal(st(D).stage, 1, 'Manufaktur');
  assert.ok(!J(D, 's.adv27').end, 'Manufaktur allein reicht noch nicht');
  // Fabrik braucht zwei eigene Erfindungen
  D.run("s.adv27.st.inv.push({n:'y',y:1791,priv:false});s.cash=advMoney27(s,2000000)");
  D.run('inventExpand59()');
  assert.equal(st(D).stage, 2, 'Fabrik');
  const a = J(D, 's.adv27');
  assert.ok(a.done.fabrik && a.done.jung, 'Fabrik vor dem 45. Geburtstag');
  assert.ok(a.end && a.end.why === 'win' && a.end.stars >= 2, 'beide Hauptziele → geschafft');
}
// Jährlicher Gewinn steigt mit der Stufe und mit geschützten Erfindungen
{
  const D = start('erfinder');
  const gain = (stage, inv) => {
    D.run('s.adv27.st.stage=' + stage + ';s.adv27.st.inv=' + JSON.stringify(inv) + ';s.cash=0');
    withRandom(0.5, () => D.run('inventYear59(s)'));
    return D.run('s.cash');
  };
  const w = gain(0, []),
    m = gain(1, []),
    p = gain(1, [{ n: 'x', y: 1790, priv: 1790 }]);
  assert.ok(w > 0 && m > w * 5, 'Manufaktur bringt viel mehr als die Werkstatt');
  assert.ok(Math.abs(p / m - 1.25) < 0.01, 'Privileg +25 %');
  D.run("s.adv27.st.stage=1;s.adv27.st.inv=[{n:'x',y:1790,priv:1790}];s.cash=advMoney27(s,2000000)");
  D.run('inventExpand59()');
  assert.equal(st(D).stage, 1, 'Fabrik nicht mit einer Erfindung');
  D.run("s.adv27.st.inv.push({n:'y',y:1791,priv:false})");
  D.run('inventExpand59()');
  assert.equal(st(D).stage, 2, 'Fabrik mit zwei Erfindungen');
  // Messe (neues Spiel – das Abenteuer oben ist schon gewonnen)
  const D3 = start('erfinder');
  const c = D3.run('s.cash');
  withRandom(0.1, () => D3.run('inventFair59()'));
  assert.ok(D3.run('s.cash') > c, 'Aufträge von der Messe');
  const c2 = D3.run('s.cash');
  D3.run('inventFair59()');
  assert.equal(D3.run('s.cash'), c2, 'Messe einmal im Jahr');
}

// --- 3. Auswanderung nach Amerika ---
{
  const D = start('amerika');
  assert.equal(D.run('eraYear(s)'), 1848);
  assert.equal(D.run('s.country'), 'DE');
  assert.equal(D.run('s.city'), 'Hamburg');
  assert.ok(!D.run('!!s.hist26'), 'normales Leben in der Epoche');
  assert.ok(D.run('s.cash') > 0, 'kleines Erspartes');
  D.run('advModal27()');
  assert.match(text(D), /Die Überfahrt/);
  assert.match(text(D), /Nach Chicago/);

  // Englisch lernen
  withRandom(0.5, () => D.run('usEnglish59()'));
  const e = st(D).engl;
  assert.ok(e >= 8 && e <= 15, 'daheim langsam');
  D.run('usEnglish59()');
  assert.equal(st(D).engl, e, 'einmal im Jahr');

  // Ohne Geld keine Überfahrt
  D.run('s.cash=0');
  D.run('advModal27();usCrossing59("Chicago",false)');
  assert.equal(D.run('s.country'), 'DE');
  // Mit Geld: Kabine nach Chicago
  D.run('s.cash=price(s,5000)+advMoney27(s,100000)');
  const before = D.run('s.cash'),
    fare = D.run('price(s,5000)+advMoney27(s,15000)'),
    cabin = D.run('advMoney27(s,15000)');
  D.run('advModal27();usCrossing59("Chicago",true)');
  assert.equal(D.run('s.country'), 'US');
  assert.equal(D.run('s.city'), 'Chicago');
  assert.equal(st(D).arrived, 1848);
  assert.ok(J(D, 's.adv27.done').ankunft, 'Ziel angekommen');
  // Taler werden beim Umzug in Dollar umgerechnet; der Kurs ergibt sich aus der gebuchten Kabine
  const rate = -J(D, 's.yearFinance').find((f) => /Kabine/.test(f.label)).value / cabin;
  assert.ok(rate > 0, 'Umrechnung in Dollar');
  assert.ok(Math.abs(D.run('s.cash') - (before - fare) * rate) <= 2, 'Überfahrt bezahlt');
  D.run('forceClose();advModal27()');
  assert.match(text(D), /Neues Leben in Chicago/);
  assert.match(text(D), /Land kaufen/);

  // Land vor 1862 kaufen
  D.run('s.cash=advMoney27(s,100000)');
  D.run('usFarm59()');
  assert.equal(st(D).farm, 1848);
  assert.ok(J(D, 's.adv27.done').eigen, 'Ziel Farm');
  const c = D.run('s.cash');
  withRandom(0.5, () => D.run('usYear59(s)'));
  assert.ok(D.run('s.cash') > c, 'Ernte');

  // Familie nachholen
  const rel = J(D, 'usRelatives59(s).map(p=>p.id)');
  assert.ok(rel.length >= 1, 'Angehörige in der alten Heimat');
  D.run(`s.cash=advMoney27(s,20000);usBringFamily59('${rel[0]}')`);
  assert.equal(st(D).fam, 1);
  assert.ok(J(D, 's.adv27.done').familie, 'Bonus Familie');
  assert.equal(J(D, 'usRelatives59(s).map(p=>p.id)').length, rel.length - 1);

  // Einbürgerung nach fünf Jahren
  assert.equal(D.run('naturalYears25("US",1850)'), 5);
  year(D, 5);
  D.run('s.cash=advMoney27(s,20000);naturalize25(true)');
  assert.ok(J(D, 's.citizen25.list').includes('US'), 'eingebürgert');
  const a = J(D, 's.adv27');
  assert.ok(a.done.buerger, 'Ziel Staatsbürger');
  assert.ok(a.end && a.end.why === 'win' && a.end.stars >= 2, 'geschafft');
}
// Heimstätte ab 1862 und Laden
{
  const D = start('amerika');
  D.run('s.cash=price(s,5000)+advMoney27(s,10000);advModal27();usCrossing59("New York",false)');
  assert.equal(D.run('s.city'), 'New York');
  year(D, 14);
  assert.equal(D.run('eraYear(s)'), 1862);
  D.run('s.cash=advMoney27(s,7000)');
  D.run('usFarm59()');
  assert.equal(st(D).claim, 1862, 'Heimstätte angemeldet');
  assert.ok(!st(D).farm);
  year(D, 5);
  assert.equal(st(D).farm, 1867, 'nach 5 Jahren gehört das Land dir');
  // Laden: Eröffnung erst ab Mindestkapital
  const D2 = start('amerika');
  D2.run('s.cash=price(s,5000);advModal27();usCrossing59("Boston",false)');
  D2.run('s.cash=advMoney27(s,10000);usShop59(1)');
  assert.ok(!st(D2).shop, 'zu wenig Geld');
  D2.run('s.cash=advMoney27(s,100000);usShop59(1)');
  assert.ok(st(D2).shop > 0, 'Laden eröffnet');
  assert.ok(J(D2, 's.adv27.done').eigen, 'Ziel Laden');
  const cap = st(D2).shop,
    cash = D2.run('s.cash');
  withRandom(0.5, () => D2.run('usYear59(s)'));
  assert.ok(D2.run('s.cash') > cash, 'Laden bringt Gewinn');
  assert.equal(st(D2).shop, cap);
}
console.log('Neue Abenteuer: alle Prüfungen bestanden');
