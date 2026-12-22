// Version 30, Etappe 3: Heer und Diplomatie (js/72-heer-und-diplomatie.js) – Heer, Festungen, Bündnisverträge,
// Grenzstreit und Krieg als Entscheidungsfolge, Gesandte und Spione, Reichsgericht und Reichsacht.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const seed = Number(process.argv[3] || 5);
const ruler = (store = new Map(), terr = 'saxony', birth = 1660) => {
  const D = device(store),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  D.run(`Math.random=(()=>{let x=${seed};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);
  D.run(
    `histCreating26={birth:${birth},estate:'ruler',terr:'${terr}',house:'Wettiner'};s=newLife({name:'August Test',country:'DE',city:'Dresden',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();main30(s).tr=1e9;s.cash=1e9;`,
  );
  return D;
};
const J = (D, code) => {
  const v = D.run('JSON.stringify(' + code + ')');
  return v === undefined ? undefined : JSON.parse(v);
};
const choose = (D, label) => {
  const i = D.run(`s.event.opts.findIndex(o=>o.label===${JSON.stringify(label)})`);
  assert.ok(i >= 0, 'Option fehlt: ' + label + ' in ' + D.run('s.event.title'));
  D.run('resolveEvent(' + i + ')');
};
const clearEv = (D) => D.run('s.event=null;s.eventQueue=[]');
const rnd = (D, v) => D.run(`Math.random=()=>${v}`);

let D = ruler();
assert.ok(D.run('gov30(s)'));
D.run("go('home');realmView26()");
assert.match(D.run('realmView26()'), /Heer und Diplomatie/);
assert.match(D.run('realmView26()'), /Bündnisverträge/);
assert.match(D.run('realmView26()'), /Reichsgericht/, '1690 gibt es das Reichskammergericht');

// --- 3a Heer ---
const p0 = D.run('myPower30(s)');
D.run("raise30('aufgebot')");
assert.equal(J(D, 'army30(s)').aufgebot, 1);
assert.equal(D.run('myPower30(s)'), p0 + 1);
const tr0 = D.run('main30(s).tr');
D.run("raise30('soeldner')");
assert.equal(
  D.run('main30(s).tr'),
  tr0 - Math.round(D.run('decIncome30(s)') * 0.02),
  'Söldner werben kostet',
);
D.run("raise30('stehend')");
assert.equal(J(D, 'army30(s)').stehend, 1, 'stehendes Heer ab 1650');
assert.equal(D.run('myPower30(s)'), p0 + 7, 'Stärke 1 + 2,5 + 3');
const cap = D.run('armyCap30(s)');
for (let i = 0; i < 30; i++) D.run("raise30('aufgebot')");
assert.equal(D.run('units30(s)'), cap, 'Obergrenze');
D.run("dismiss30('aufgebot')");
assert.equal(D.run('units30(s)'), cap - 1);
// Unterhalt im Jahr
clearEv(D);
D.run('s.hist26.bdY30=eraYear(s)');
let up = D.run('upkeep30(s)');
assert.ok(up > 0);
let before = D.run('main30(s).tr');
D.run('armyYear30(s)');
assert.equal(D.run('main30(s).tr'), before - up, 'Unterhalt aus der Staatskasse');
// Ohne Sold laufen Söldner davon
D.run('main30(s).tr=-10');
const sm = J(D, 'army30(s)').soeldner;
D.run('armyYear30(s)');
assert.equal(J(D, 'army30(s)').soeldner, sm - 1, 'Söldner laufen davon');
D.run('main30(s).tr=1e9');
// Söldner nur bis 1720: in einem Leben 1750 nicht anwerbbar
let D2 = ruler(new Map(), 'saxony', 1730);
D2.run("raise30('soeldner')");
assert.equal(J(D2, 'army30(s)').soeldner, 0, 'nach 1720 keine Söldner');
assert.match(D2.run("armyModal30();$('#dialogs').innerHTML"), /Nur 1300–1720/);
assert.match(D2.run("$('#dialogs').innerHTML"), /Landmiliz/, 'Name nach Epoche');

// --- 3b Festungen ---
const tid = D.run('s.hist26.terr');
const fp = D.run('myPower30(s,true)');
D.run(`buildFort30('${tid}')`);
assert.equal(D.run(`s.hist26.w.t['${tid}'].fort30`), 1);
assert.equal(D.run('myPower30(s,true)'), fp + 2, 'Festung verteidigt');
D.run(`buildFort30('${tid}')`);
assert.equal(D.run(`s.hist26.w.t['${tid}'].fort30`), 1, 'ein Ausbau pro Jahr');
assert.match(D.run('armyModal30();$("#dialogs").innerHTML'), /Festungen/);

// --- 3c Bündnisverträge ---
const nb = J(D, 'neighbours30(s,6)');
assert.equal(nb.length, 6);
assert.ok(!nb.includes(tid));
const [a1, a2, a3] = nb;
D.run(`s.hist26.w.t['${a1}'].rel=10`);
assert.match(D.run(`treatyWhy30(s,'${a1}','handel')`), /Beziehung/);
D.run(`s.hist26.w.t['${a1}'].rel=60;s.hist26.w.t['${a2}'].rel=30`);
const inc0 = D.run('terrIncome26(main30(s),myTerr26(s),eraYear(s))');
D.run(`signTreaty30('${a2}','handel')`);
assert.equal(J(D, 'treaty30(s)')[a2].k, 'handel');
const inc1 = D.run('terrIncome26(main30(s),myTerr26(s),eraYear(s))');
assert.ok(inc1 > inc0 * 1.015 && inc1 < inc0 * 1.025, 'Handelsbund +2 %');
D.run(`signTreaty30('${a1}','schutz')`);
assert.equal(J(D, 'treaty30(s)')[a1], undefined, 'nur ein Vertrag pro Jahr');
D.run('s.used={}');
D.run(`signTreaty30('${a1}','schutz')`);
assert.equal(J(D, 'treaty30(s)')[a1].k, 'schutz');
assert.match(D.run(`diploHTML26('${a1}')`), /Schutzbündnis · /);
// Kündigung durch den Partner bei schlechter Beziehung
D.run(`s.hist26.w.t['${a2}'].rel=5`);
rnd(D, 0.1);
D.run('s.hist26.bdY30=eraYear(s);armyYear30(s)');
assert.equal(J(D, 'treaty30(s)')[a2], undefined, 'Partner kündigt');
assert.equal(J(D, 'treaty30(s)')[a1].k, 'schutz', 'gute Beziehung hält');

// --- 3d Grenzstreit: nachgeben ---
clearEv(D);
D.run(`queueDec30(s,borderEvent30(s,'${a3}',false));`);
assert.match(D.run('s.event.title'), /Grenzstreit/);
assert.ok(D.run(`s.event.opts.some(o=>o.label==='Verbündete rufen')`), 'Schutzbündnis → Verbündete rufen');
const incY = D.run('terrIncome26(main30(s),myTerr26(s),eraYear(s))');
choose(D, 'Nachgeben');
assert.equal(D.run('main30(s).loss30'), 0.03);
assert.ok(D.run('terrIncome26(main30(s),myTerr26(s),eraYear(s))') < incY * 0.975, 'Grenzamt verloren');
D.run('main30(s).loss30=0');
// Drohen gegen einen schwächeren Nachbarn
clearEv(D);
D.run(`s.hist26.w.t['${a3}'].eco=0;s.hist26.w.t['${a3}'].fort30=0`);
D.run('army30(s).stehend=8');
const weak = D.run(`npcPower30(s,'${a3}')`);
assert.ok(D.run('myPower30(s)') >= weak * 1.2, 'stärker als der Nachbar');
D.run(`queueDec30(s,borderEvent30(s,'${a3}',true));`);
choose(D, 'Drohen');
assert.equal(D.run('main30(s).gain30'), 0.02, 'Anspruch durchgesetzt');
assert.equal(D.run('s.event'), null);
D.run('main30(s).gain30=0');
// Verbündete rufen
clearEv(D);
D.run(`s.hist26.w.t['${a1}'].rel=100`);
rnd(D, 0);
D.run(`queueDec30(s,borderEvent30(s,'${a3}',false));`);
choose(D, 'Verbündete rufen');
assert.match(D.run('s.hist26.chron[0].t'), /an der Seite: .* gibt im Grenzstreit nach/);
assert.equal(D.run('s.event'), null);

// --- Krieg mit Sieg: zwei Angriffe, Grenzland ---
clearEv(D);
rnd(D, 0.99);
D.run(`queueDec30(s,borderEvent30(s,'${a3}',false));`);
choose(D, 'Ins Feld ziehen');
assert.ok(J(D, 's.hist26.war30'), 'Krieg');
assert.match(D.run('s.event.title'), /Feldzug gegen .* \(1 von 3\)/);
const trW = D.run('main30(s).tr');
choose(D, 'Angreifen');
assert.ok(D.run('main30(s).tr') < trW, 'Feldzug kostet');
assert.equal(D.run('s.hist26.war30.score'), 2);
assert.match(D.run('s.event.title'), /\(2 von 3\)/);
choose(D, 'Angreifen');
assert.match(D.run('s.event.title'), /Friedensvertrag/, 'Entscheidung nach zwei Siegen');
assert.ok(D.run(`s.event.opts.some(o=>o.label==='Entschädigung fordern')`));
choose(D, 'Grenzland fordern');
assert.equal(D.run('main30(s).gain30'), 0.03);
assert.equal(J(D, 's.hist26.war30'), undefined, 'Krieg vorbei');
assert.ok(J(D, 's.hist26.wronged30'), 'angegriffen worden → Klage möglich');
assert.equal(D.run('s.event'), null, 'Verteidiger: keine Reichsacht');
D.run('main30(s).gain30=0');

// --- Krieg mit Niederlage ---
const L = ruler(new Map(), 'wernigerode', 1580);
L.run('s.hist26.bdY30=null');
const nbL = J(L, 'neighbours30(s,6)');
const strong = nbL.sort((x, y) => L.run(`npcPower30(s,'${y}')`) - L.run(`npcPower30(s,'${x}')`))[0];
rnd(L, 0.5);
L.run(`queueDec30(s,borderEvent30(s,'${strong}',false));`);
choose(L, 'Ins Feld ziehen');
for (let i = 0; i < 3; i++) choose(L, 'Stellung halten');
assert.match(L.run('s.event.title'), /Friedensvertrag/);
assert.ok(L.run(`s.event.opts.some(o=>o.label==='Grenzland abtreten')`), 'verloren');
choose(L, 'Grenzland abtreten');
assert.equal(L.run('main30(s).loss30'), 0.03);
// Frieden anbieten mitten im Krieg
L.run(`queueDec30(s,borderEvent30(s,'${strong}',false));`);
choose(L, 'Ins Feld ziehen');
choose(L, 'Frieden anbieten');
assert.match(L.run('s.event.title'), /Friedensvertrag/);
choose(L, 'Frieden auf dem alten Stand');
assert.equal(J(L, 's.hist26.war30'), undefined);

// --- 3f Reichsacht für den Angreifer im Reich ---
clearEv(D);
rnd(D, 0.2);
D.run(`queueDec30(s,borderEvent30(s,'${a3}',true));`);
assert.match(D.run('JSON.stringify(s.event.opts)'), /Reichsacht/);
choose(D, 'Ins Feld ziehen');
choose(D, 'Frieden anbieten');
choose(D, 'Frieden auf dem alten Stand');
assert.match(D.run('s.event.title'), /Reichsacht/, 'Angreifer: Acht droht');
const inf0 = D.run('main30(s).inf');
choose(D, 'Die Acht ertragen');
assert.equal(D.run('main30(s).inf'), Math.max(0, inf0 - 15));
assert.ok(J(D, 's.hist26.bans30').some((b) => b.me));

// --- 3e Gesandte und Spione ---
clearEv(D);
D.run(`s.hist26.w.t['${a3}'].rel=10`);
D.run(`sendEnvoy30('${a3}')`);
assert.ok(J(D, 's.hist26.envoy30')[a3]);
before = D.run('main30(s).tr');
D.run('s.hist26.bdY30=eraYear(s);armyYear30(s)');
assert.ok(D.run(`s.hist26.w.t['${a3}'].rel`) >= 12, 'Gesandter bessert die Beziehung');
D.run(`sendEnvoy30('${nb[3]}');sendEnvoy30('${nb[4]}');sendEnvoy30('${nb[5]}')`);
assert.equal(Object.keys(J(D, 's.hist26.envoy30')).length, 3, 'höchstens drei');
D.run(`recallEnvoy30('${nb[5]}')`);
// Spion: Bericht mit Plänen
D.run('s.used={}');
D.run(`s.hist26.w.t['${a3}'].plan30=eraYear(s)`);
rnd(D, 0.5);
D.run(`spy30('${a3}')`);
let h = D.run("$('#dialogs').innerHTML");
assert.match(h, /Bericht aus/);
assert.match(h, /Man plant, Anspruch/);
assert.ok(D.run('s.used.spy30'));
// aufgeflogen
D.run('s.used={}');
const r0 = D.run(`s.hist26.w.t['${nb[4]}'].rel`);
rnd(D, 0.05);
D.run(`spy30('${nb[4]}')`);
assert.equal(D.run(`s.hist26.w.t['${nb[4]}'].rel`), Math.max(-100, r0 - 12));
// Geplanter Anspruch führt zum Grenzstreit
clearEv(D);
D.run('s.hist26.bdY30=null;delete s.hist26.war30');
D.run(
  `for(const id of neighbours30(s,6))delete s.hist26.w.t[id].plan30;s.hist26.w.t['${a3}'].plan30=eraYear(s)`,
);
rnd(D, 0.3);
D.run('armyYear30(s)');
assert.match(D.run('s.event?.title||""'), /Grenzstreit mit/);
assert.match(D.run('s.event.text'), /Gesandter hat dich rechtzeitig gewarnt/);

// --- 3f Reichsgericht als Kaiser ---
clearEv(D);
D.run("s.hist26.w.emp={tid:s.hist26.terr,h:'Wettiner',since:eraYear(s)}");
assert.ok(D.run('amEmperor26(s)'));
D.run('queueDec30(s,courtEvent30(s))');
assert.match(D.run('s.event.title'), /Reichsgericht/);
const A = D.run('s.event.a'),
  B = D.run('s.event.b'),
  ra = D.run(`s.hist26.w.t['${A}'].rel`);
choose(D, 'Für den Kläger');
assert.equal(D.run(`s.hist26.w.t['${A}'].rel`), Math.min(100, ra + 8));
D.run('queueDec30(s,courtEvent30(s))');
const B2 = D.run('s.event.b');
const rb = D.run(`s.hist26.w.t['${B2}'].rel`);
D.run('main30(s).inf=80');
rnd(D, 0);
choose(D, 'Reichsacht verhängen');
assert.ok(
  J(D, 's.hist26.bans30').some((b) => b.tid === B2 && !b.me),
  'Acht verhängt',
);
assert.equal(
  D.run(`s.hist26.w.t['${B2}'].rel`),
  Math.max(-100, rb - 20),
  'Geächtete verlieren Ansehen bei dir',
);
assert.match(D.run('courtModal30();$("#dialogs").innerHTML'), /Du sprichst|selbst das Urteil/);
// Klage gegen den Angreifer
D.run(`s.hist26.wronged30={tid:'${a3}',y:eraYear(s)}`);
rnd(D, 0.1);
before = D.run('main30(s).tr');
D.run('sue30()');
assert.ok(D.run('main30(s).tr') > before, 'Entschädigung');
D.run('sue30()');
assert.equal(Object.keys(J(D, 's.hist26.sued30')).length, 1, 'nur einmal klagen');

// --- Speichern und laden ---
const store = new Map();
const E = ruler(store);
E.run("raise30('aufgebot');raise30('aufgebot');save()");
const E2 = device(store);
assert.equal(E2.run('army30(s).aufgebot'), 2, 'Heer bleibt nach Neuladen');

// --- Ab 1919 kein Heer ---
const M = ruler(new Map(), 'saxony', 1890);
M.run("raise30('aufgebot')");
assert.equal(M.run('units30(s)'), 0, '1920: keine neuen Truppen');
M.run('army30(s).aufgebot=2;s.hist26.bdY30=eraYear(s);armyYear30(s)');
// Truppengattungen der vergangenen Epoche werden aufgelöst (Söldner nach 1720)
D2.run('army30(s).soeldner=2;s.hist26.bdY30=eraYear(s);armyYear30(s)');
assert.equal(D2.run('army30(s).soeldner'), 0, 'keine Söldner mehr nach 1720');
assert.equal(M.run('units30(s)'), 0, 'Heer geht auf');

// --- Viele Jahre ohne Fehler ---
const F = ruler(new Map(), 'bavaria', 1500);
F.run(`Math.random=(()=>{let x=${seed + 11};return()=>((x=(x*16807)%2147483647)/2147483647)})()`);
for (let i = 0; i < 40; i++) {
  F.run(
    'for(let n=0;n<5&&s.event;n++){const e=s.event;resolveEvent(Math.max(0,e.opts?e.opts.length-1:0));if(s.event===e)s.event=null}',
  );
  F.run('s.event=null;s.eventQueue=[];yearAdvance(s);forceClose()');
  if (!F.run('s.alive')) break;
}
assert.ok(F.run('typeof realmView26()') === 'string');

console.log(
  'PASS: Heer und Diplomatie – Heer, Festungen, Verträge, Grenzstreit und Krieg, Gesandte, Spione, Reichsgericht.',
);
