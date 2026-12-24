// Version 34, Etappe 2: Wetter und Ernten, Berater mit Gesicht, Briefe
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(new Map()),
    run = D.run;
  run('worldQuiet34 = false');
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const ruler = () => {
  const D = fresh();
  D.run(
    "histCreating26={birth:1665,estate:'ruler',terr:'wernigerode',house:'Stolberg'};s=newLife({name:'Moritz von Germanien',country:'DE',city:'W',cash:0,age:38,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();s.cash=price(s,50000);",
  );
  return D;
};
const peasant = () => {
  const D = fresh();
  D.run(
    "histCreating26={birth:1580,estate:'peasant',terr:'saxony',house:'Bauer'};s=newLife({name:'Hans Bauer',country:'DE',city:'X',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();s.cash=price(s,3000);",
  );
  return D;
};
const normal = () => {
  const D = fresh();
  D.run(
    "s=newLife({name:'Heute Test',country:'DE',city:'X',cash:5000,age:40,gender:'w'});ensureLife(s);forceClose()",
  );
  return D;
};
const dlg = (D) => D.run("document.querySelector('#dialogs').innerHTML");

// --- Wetter ---
{
  const D = ruler();
  const tr0 = D.run('main30(s).tr'),
    sat0 = D.run('main30(s).sat'),
    inc = D.run('terrIncome26(main30(s),myTerr26(s),eraYear(s))');
  D.run("weatherYear34(s,weatherOf34('gut'))");
  assert.equal(D.run('main30(s).tr'), tr0 + Math.round(inc * 0.08), 'gute Ernte füllt die Staatskasse');
  assert.equal(D.run('main30(s).sat'), Math.min(100, sat0 + 3));
  assert.deepEqual(JSON.parse(D.run('JSON.stringify(s.weather34)')), { y: D.run('eraYear(s)'), k: 'gut' });
  assert.match(D.run('s.log[0].text'), /Gutes Erntejahr/);
  assert.match(D.run('weatherLine34(s)'), /Einnahmen \+8 %/);
  assert.match(D.run('residenceCard34(s)'), /weather34-gut/, 'Wetter im Residenzbild');
  const tr1 = D.run('main30(s).tr');
  D.run("weatherYear34(s,weatherOf34('duerre'))");
  assert.ok(D.run('main30(s).tr') < tr1, 'Dürre kostet Einnahmen');
  // Alte leiden unter Hitze, Junge kaum
  D.run("s.health=80;s.age=70;weatherYear34(s,weatherOf34('hitze'))");
  assert.equal(D.run('s.health'), 77);
  D.run("s.health=80;s.age=30;weatherYear34(s,weatherOf34('hitze'))");
  assert.equal(D.run('s.health'), 80);
  // Bauern: Ernte im eigenen Beutel
  const P = peasant(),
    c0 = P.run('s.cash');
  P.run("weatherYear34(s,weatherOf34('gut'))");
  assert.ok(P.run('s.cash') > c0, 'Bauer verdient an guter Ernte');
  const c1 = P.run('s.cash');
  P.run("weatherYear34(s,weatherOf34('nass'))");
  assert.ok(P.run('s.cash') < c1);
  // Heute: andere Worte, keine Staatskasse
  const N = normal();
  N.run("weatherYear34(N0=s,weatherOf34('gut'))".replace('N0=', ''));
  assert.match(N.run('weatherLine34(s)'), /schöner Sommer/);
  assert.doesNotMatch(N.run('weatherLine34(s)'), /Einnahmen/);
  // Wetter jedes Jahr, gewichtet
  const ks = JSON.parse(N.run('JSON.stringify(Array.from({length:400},()=>rollWeather34().k))'));
  assert.ok(ks.filter((k) => k === 'mild').length > 100);
  assert.ok(new Set(ks).size >= 6);
}

// --- Berater mit Gesicht ---
{
  const D = ruler();
  D.run(
    "const c=minCands30(s,'kaemmerer')[0];s.hist26.min30={kaemmerer:{n:c.n,g:c.g,b:c.b,skill:80,loy:70,since:1700}};const t=hireList26(s,'tutor')[0];court26(s).tutor={...t,since:1700};court26(s).steward={n:'Karl Vogt',c:70,l:60,pay:1000,since:1700}",
  );
  // Bewerber und alte Bedienstete bekommen Geschlecht und Alter
  assert.ok(D.run("hireList26(s,'cook').every(p=>p.g&&p.b)"));
  assert.equal(D.run('councilMembers34(s).length'), 3);
  D.run('councilModal34()');
  let h = dlg(D);
  assert.match(h, /Rat der Berater/);
  assert.equal((h.match(/class="council34/g) || []).length, 3);
  assert.match(h, /portrait/);
  // Ratschläge passen zur Lage
  D.run('main30(s).tr=1');
  assert.match(D.run("advice34(s,councilMembers34(s).find(m=>m.k==='kaemmerer')).x"), /fast leer/);
  D.run('main30(s).tr=terrIncome26(main30(s),myTerr26(s),eraYear(s))*10');
  assert.match(D.run("advice34(s,councilMembers34(s).find(m=>m.k==='kaemmerer')).b[1]"), /resModal28/);
  D.run('residence26(s).cond=40');
  assert.match(D.run("advice34(s,councilMembers34(s).find(m=>m.k==='steward')).x"), /verfällt/);
  D.run(
    "s.family.push({id:'kid1',name:'Anna von Germanien',role:'child',gender:'w',age:9,alive:true,education23:40})",
  );
  assert.match(D.run("advice34(s,councilMembers34(s).find(m=>m.k==='tutor')).b[1]"), /eduModal28\('kid1'\)/);
  // Porträts in Hofstaat und Ministern
  D.run('forceClose();courtModal26()');
  assert.equal((dlg(D).match(/class="adv34"/g) || []).length, 2);
  D.run('forceClose();ministersModal30()');
  assert.equal((dlg(D).match(/class="adv34"/g) || []).length, 1);
  D.run("forceClose();candModal30('kanzler')");
  assert.equal((dlg(D).match(/class="adv34"/g) || []).length, 3);
  // Menüeintrag
  assert.match(D.run('dynHofItems26()'), /Rat der Berater/);
  // Hofstaat altert und geht in den Ruhestand – mit Abschiedsbrief
  D.run(
    'court26(s).steward.b=eraYear(s)-80;const R=Math.random;Math.random=()=>0.01;yearAdvance(s);Math.random=R',
  );
  assert.equal(D.run('!!court26(s).steward'), false);
  assert.ok(D.run("s.letters34.some(x=>x.kind==='abschied'&&/Karl/.test(x.title))"));
  // Normaler Modus: kein Rat
  assert.equal(normal().run('councilMembers34(s).length'), 0);
}

// --- Briefe ---
{
  const D = ruler();
  // Jede Vorlage lässt sich bauen und beantworten
  for (const k of ['kredit', 'einladung', 'handel', 'bittschrift']) {
    const x = JSON.parse(D.run(`JSON.stringify(LETTERS34.${k}.build(s))`));
    assert.ok(x && x.title && x.opts.length >= 2, k);
  }
  // Kredit: Staatskasse sinkt, Beziehung steigt, Darlehen wird gemerkt
  D.run('s.letters34=[];main30(s).tr=1e9;var L=LETTERS34.kredit.build(s)');
  const amount = D.run('L.data.amount'),
    rel0 = D.run('s.hist26.w.t[L.from.tid].rel');
  D.run('answerLetter34(L.id,0)');
  assert.equal(D.run('main30(s).tr'), 1e9 - amount);
  assert.equal(D.run('s.hist26.w.t[L.from.tid].rel'), Math.min(100, rel0 + 8));
  assert.equal(D.run('s.hist26.loans34.length'), 1);
  assert.equal(D.run('L.ans'), 0);
  assert.match(D.run('L.res'), /leihst/);
  // zweimal antworten geht nicht
  D.run('answerLetter34(L.id,1)');
  assert.equal(D.run('L.ans'), 0);
  // Rückzahlung, wenn fällig
  D.run(
    's.hist26.loans34[0].due=eraYear(s);const R=Math.random;Math.random=()=>0.1;lettersYear34(s);Math.random=R',
  );
  assert.ok(D.run("s.letters34.some(x=>x.kind==='rueckzahlung'&&x.data.ok)"));
  const tr = D.run('main30(s).tr');
  D.run("var Rz=s.letters34.find(x=>x.kind==='rueckzahlung');answerLetter34(Rz.id,0)");
  assert.equal(D.run('main30(s).tr'), tr + D.run('Rz.data.a'));
  // Bittschrift: Hilfe kostet und erfreut, Ablehnen verärgert
  D.run('var B=LETTERS34.bittschrift.build(s);main30(s).sat=50;answerLetter34(B.id,0)');
  assert.equal(D.run('main30(s).sat'), 56);
  D.run('var B2=LETTERS34.bittschrift.build(s);answerLetter34(B2.id,2)');
  assert.equal(D.run('main30(s).sat'), 52);
  // Handel: Abkommen wird geschlossen
  D.run('var H=LETTERS34.handel.build(s);answerLetter34(H.id,0)');
  assert.ok(D.run('s.hist26.trade26.includes(H.from.tid)'));
  // Geldmangel: Antwort wird abgelehnt, Brief bleibt offen
  D.run('main30(s).tr=0;var K=LETTERS34.kredit.build(s);answerLetter34(K.id,0)');
  assert.equal(D.run('K.ans'), null);
  // Unbeantwortete Bitten verfallen zum Jahreswechsel mit Folgen
  D.run('var O=LETTERS34.bittschrift.build(s);O.y=eraYear(s)-1;main30(s).sat=50;lettersYear34(s)');
  assert.equal(D.run('O.ans'), -1);
  assert.match(D.run('O.res'), /Unbeantwortet/);
  assert.equal(D.run('main30(s).sat'), 46);
  // Briefe-Fenster, Brief und Karte auf dem Startbildschirm
  D.run('s.letters34=[];var E=LETTERS34.einladung.build(s);forceClose();lettersModal34()');
  assert.match(dlg(D), /letters34-item unread/);
  D.run('lettersModal34(E.id)');
  assert.match(dlg(D), /letter34 parchment/);
  assert.match(dlg(D), /answerLetter34/);
  assert.match(D.run('simpleHome()'), /letters34-card/);
  assert.match(D.run('achievementButton()'), /letters34-btn[\s\S]*<span>1<\/span>/);
  D.run('answerLetter34(E.id,1)');
  assert.doesNotMatch(D.run('simpleHome()'), /letters34-card/);
  assert.match(dlg(D), /Deine Antwort/);
  // Jahreswechsel erzeugt Post, höchstens 30 Briefe
  D.run('for(let i=0;i<40;i++){s.used={};s.age++;lettersYear34(s)}');
  assert.ok(D.run('s.letters34.length') > 5 && D.run('s.letters34.length') <= 30);
  // Familie und Freunde, auch im normalen Modus
  const N = normal();
  N.run(
    "s.family.push({id:'f1',name:'Lena Weber',role:'friend',gender:'w',age:40,alive:true,relation:60},{id:'c1',name:'Tom Test',role:'child',gender:'m',age:20,alive:true,relation:60})",
  );
  N.run(
    "s.family=s.family.filter(p=>!['child','sibling','friend'].includes(p.role)||['f1','c1'].includes(p.id));var F=LETTERS34.freund.build(s);var G=LETTERS34.geld.build(s)",
  );
  assert.ok(N.run('!!F && !!G'));
  assert.match(N.run('F.from.n'), /Lena/);
  const cash = N.run('s.cash');
  N.run('answerLetter34(G.id,0)');
  assert.equal(N.run('s.cash'), cash - N.run('G.data.amount'));
  assert.equal(N.run("s.family.find(p=>p.id==='c1').relation"), 70);
  N.run('lettersModal34(F.id)');
  assert.doesNotMatch(dlg(N), /parchment/, 'heute kein Pergament');
  // Bauern: Grundherr; Herrscher-Briefe gibt es nicht
  const P = peasant();
  assert.ok(P.run('!!LETTERS34.grundherr.build(s)'));
  assert.equal(P.run('LETTERS34.kredit.build(s)'), null);
}

// --- Jahreswechsel im Spiel: läuft über viele Jahre ohne Fehler ---
{
  const D = ruler();
  D.run('for(let i=0;i<30&&s.alive;i++){s.used={};yearAdvance(s);s.event=null;s.eventQueue=[]}');
  assert.ok(D.run('!s.alive || (s.weather34 && s.weather34.y===eraYear(s))'));
  assert.ok(D.run('s.letters34.length') >= 3);
}

console.log('PASS: Version 34 Etappe 2 – Wetter und Ernten, Berater mit Gesicht, Briefe.');
