// Version 27.7: Schwiegerkinder als echte Personen (js/55-schwiegerkinder.js) – Heiratsbündnis, Ehen aus der
// Lebensgeschichte, Schutz vor Doppelehen und Nachbesserung älterer Spielstände.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
// Regierender Graf im Abenteuer (wie in tests/landesvereinigung.cjs)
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
const kid = (D, g = 'm', age = 24) =>
  D.run(`(()=>{const p=person(s,'child','${g}',${age});s.family.push(p);return p.id})()`);
const P = (id) => `s.family.find(p=>p.id==='${id}')`;
const inlaws = (D) =>
  J(D, "s.family.filter(p=>p.role==='inlaw').map(p=>({n:p.name,r:role(p),a:p.age,f:!!p.former27}))");
const setHouse = (D, tid, kids) =>
  D.run(
    `(()=>{const st=s.hist26.w.t['${tid}'];const y=eraYear(s);st.r={n:'Herzog',g:'m',b:y-57,h:'Testhaus',k:${kids}};st.rel=50;delete st.r.me;delete st.r.fam})()`,
  );
const duchy = (D) =>
  D.run(
    "(()=>{const y=histYear26(s);return Object.keys(s.hist26.w.t).find(id=>{const t=terrAt26(id,y);return t&&t.t==='duchy'&&!myLands26(s).includes(id)})})()",
  );

// --- 1. Heiratsbündnis: Ehefrau wird echtes Schwiegerkind mit Name, Alter und Titel ---
let D = count();
const tid = duchy(D),
  short = D.run(`shortName26(terrAt26('${tid}',histYear26(s)).n)`);
setHouse(D, tid, "[{n:'Agnes',g:'w',b:y-23}]");
const son = kid(D);
D.run(`diplomacy26('${tid}','marriage')`);
D.run('forceClose()');
let list = inlaws(D);
assert.equal(list.length, 1, 'genau ein Schwiegerkind');
assert.equal(list[0].n, 'Agnes von ' + short);
assert.equal(list[0].a, 23, 'Alter aus dem Herrscherhaus');
assert.match(list[0].r, new RegExp('^Schwiegertochter · Herzogin von ' + short), 'Titel des Schwiegerkinds');
assert.ok(D.run(`marriagePartner20(s,${P(son)})?.noble27?.tid==='${tid}'`), 'Ehe im Familiensystem');
assert.match(D.run(`childMaritalLabel20(s,${P(son)})`), /^Verheiratet mit Agnes von /);
assert.match(
  D.run(`selectedContact='${son}';contactPage()`),
  /Verheiratet mit Agnes von /,
  'Profil des Sohnes',
);
assert.match(D.run(`story25(${P(son)}).spouse.name`), /^Agnes, Herzogin von /, 'Lebensgeschichte');
assert.ok(
  D.run(`story25(${P(son)}).spouse.id===marriagePartner20(s,${P(son)}).id`),
  'Lebensgeschichte verknüpft',
);
assert.ok(D.run('simpleFamily().includes("Schwiegerkinder")'), 'Familienliste zeigt Schwiegerkinder');
// Profil des Schwiegerkinds verweist auf den Ehemann
const sp = D.run(`marriagePartner20(s,${P(son)}).id`);
assert.ok(D.run(`selectedContact='${sp}';contactPage()`).includes(D.run(`${P(son)}.name`)));
// Ein Jahr später: Ehe bleibt, keine zweite Ehe, Lebensgeschichte bleibt verknüpft
D.run(
  's.event=null;s.eventQueue=[];s.health=100;yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[]',
);
assert.equal(inlaws(D).filter((x) => !x.f).length, 1);
// Adelige Schwiegertochter: Familienstand verheiratet, Jugend am Hof, keine Bauernlaufbahn
assert.match(
  D.run(`storyFacts25(s.family.find(p=>p.id==='${sp}'))`),
  /Verheiratet mit /,
  'Familienstand der Schwiegertochter',
);
assert.ok(!D.run(`s.family.find(p=>p.id==='${sp}').career25`), 'keine bürgerliche Laufbahn');
assert.match(D.run(`story25(s.family.find(p=>p.id==='${sp}')).edu`), /^Privatlehrer am Hof von /);
assert.ok(!D.run(`story25(s.family.find(p=>p.id==='${sp}')).ev.some(e=>/arbeitet als/.test(e.t))`));
assert.ok(D.run(`story25(${P(son)}).spouse.id===marriagePartner20(s,${P(son)}).id`));

// --- 2. Verheiratete Kinder (freiwillige Ehe) stehen nicht für ein Heiratsbündnis zur Wahl ---
D = count();
const t2 = duchy(D);
setHouse(D, t2, "[{n:'Agnes',g:'w',b:y-23}]");
const wed = kid(D);
assert.ok(D.run(`familyMarriage20(s,'${wed}')`), 'freiwillige Hochzeit');
assert.equal(D.run(`myMatchKid26(s,'${t2}')`), null, 'verheiratetes Kind ausgenommen');
D.run(`storyLoveYear25(s,${P(wed)})`);
assert.ok(
  D.run(`story25(${P(wed)}).spouse?.id===marriagePartner20(s,${P(wed)}).id`),
  'Lebensgeschichte folgt der Ehe',
);

// --- 3. Ehe aus der Lebensgeschichte (nur ein Name) wird ein echtes Schwiegerkind ---
D = count();
const lov = kid(D, 'w', 27);
D.run(`(()=>{const st=story25(${P(lov)});st.spouse={name:'Konrad Weber',y:eraYear(s)-1}})()`);
D.run(`storyLoveYear25(s,${P(lov)})`);
assert.ok(D.run(`marriagePartner20(s,${P(lov)})?.name==='Konrad Weber'`), 'Ehemann als Person');
assert.match(J(D, "s.family.filter(p=>p.role==='inlaw').map(p=>role(p))")[0], /^Schwiegersohn/);

// --- 4. Älterer Spielstand: Bündnis ohne Person, Ehe aus Lebensgeschichte, Doppelehe ---
D = count();
const t4 = duchy(D);
setHouse(D, t4, "[{n:'Sibylle',g:'w',b:y-25,mar:'kid'}]");
const old = kid(D, 'm', 28),
  story = kid(D, 'w', 30),
  dbl = kid(D, 'm', 26);
D.run(
  `${P(old)}.married26={n:'Sibylle von '+shortName26(terrAt26('${t4}',histYear26(s)).n),tid:'${t4}',y:eraYear(s)-2};` +
    `story25(${P(story)}).spouse={name:'Peter Brandt',y:eraYear(s)-3};`,
);
// Doppelehe: freiwillige Ehe und danach ein Heiratsbündnis (früher möglich)
const t5 = D.run(
  `(()=>{const y=histYear26(s);return Object.keys(s.hist26.w.t).find(id=>{const t=terrAt26(id,y);return t&&t.t==='county'&&!myLands26(s).includes(id)&&id!=='${t4}'})})()`,
);
setHouse(D, t5, "[{n:'Clara',g:'w',b:y-24,mar:'kid'}]");
D.run(`familyMarriage20(s,'${dbl}')`);
D.run(
  `${P(dbl)}.married26={n:'Clara von '+shortName26(terrAt26('${t5}',histYear26(s)).n),tid:'${t5}',y:eraYear(s)}`,
);
D.run('delete s.fix277;ensureLife(s)');
assert.ok(D.run(`marriagePartner20(s,${P(old)})?.name.startsWith('Sibylle von ')`), 'Bündnis nachgetragen');
assert.equal(D.run(`marriagePartner20(s,${P(old)}).age`), 25);
assert.ok(
  D.run(`s.hist26.w.t['${t4}'].r.k[0].p27===marriagePartner20(s,${P(old)}).id`),
  'Herrscherkind mit der Person verknüpft',
);
assert.ok(
  D.run(`marriagePartner20(s,${P(story)})?.name==='Peter Brandt'`),
  'Ehe aus Lebensgeschichte nachgetragen',
);
assert.ok(D.run(`marriagePartner20(s,${P(dbl)})?.name.startsWith('Clara von ')`), 'Bündnis hat Vorrang');
assert.ok(
  D.run("s.family.some(p=>p.role==='inlaw'&&p.former27&&/^Frühere Schwieger/.test(role(p)))"),
  'frühere Ehe sichtbar als annulliert',
);
// Einmalig: ein zweites Laden legt nichts doppelt an
const n = D.run("s.family.filter(p=>p.role==='inlaw').length");
D.run('ensureLife(s)');
assert.equal(D.run("s.family.filter(p=>p.role==='inlaw').length"), n, 'keine doppelten Schwiegerkinder');

console.log('Schwiegerkinder: alle Prüfungen bestanden');
