// Version 28 Etappe 3: Feste, Missernten und Seuchen (js/58-feste-und-krisen.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const text = (D) => D.dialog().replace(/<[^>]+>/g, ' ');
const start = (D, year = null, age = 40, cash = 100000) =>
  D.run(
    `eraSetupStart25=${year};eraStartChoice=${year};` +
      `s=newLife({name:'Test',country:'DE',city:'Berlin',cash:${cash},age:${age},gender:'m'});` +
      'eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()',
  );
const hist = (age = 40) => {
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify({ birth: 1500, estate: 'ruler', terr: 'saxony', house: 'Wettiner' })};` +
      `s=newLife({name:'Friedrich von Sachsen',country:'DE',city:'X',cash:0,age:${age},gender:'m'});` +
      'histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()',
  );
  return D;
};
// Zufall fest einstellen (Math wird mit dem Testgerät geteilt und danach zurückgesetzt)
const withRandom = (v, fn) => {
  const random = Math.random;
  Math.random = () => v;
  try {
    return fn();
  } finally {
    Math.random = random;
  }
};

// --- 1. Feste im Normalmodus ---
let D = dev();
start(D, null, 40);
assert.deepEqual(
  J(D, 'feasts28(s).map(f=>f[0])').filter((k) => ['geburtstag', 'jubilaeum'].includes(k)),
  ['geburtstag', 'jubilaeum'],
  'runder Geburtstag mit 40',
);
assert.ok(!J(D, 'feasts28(s).map(f=>f[0])').includes('volksfest'), 'Volksfest nur für Herrscher');
D.run('s.family.forEach(p=>{p.relation=50});s.happy=50;s.fame=0;s.used={}');
const cost = D.run("feastCost28(s,'jubilaeum',3)"),
  cash0 = D.run('s.cash');
assert.ok(cost > 0);
D.run("feast28('jubilaeum','gross')");
assert.equal(D.run('s.cash'), cash0 - cost, 'Fest kostet');
assert.ok(D.run('s.happy') > 50, 'Freude');
assert.ok(
  D.run("s.family.filter(p=>p.alive&&typeof p.relation==='number').every(p=>p.relation>50)"),
  'Familie',
);
assert.ok(D.run('s.fame') > 0, 'Bekanntheit');
D.run("feast28('geburtstag','klein')");
assert.equal(D.run('s.cash'), cash0 - cost, 'nur ein Fest im Jahr');
assert.match(D.run('simpleActivities()'), /Fest ausrichten[\s\S]*Dieses Jahr schon gefeiert/);
// Prunkvolles Fest kostet mehr als ein kleines
assert.ok(D.run("feastCost28(s,'geburtstag',8)") > D.run("feastCost28(s,'geburtstag',1)"));
// Hochzeitsfest für ein frisch verheiratetes Kind
D.run(
  "const k=person(s,'child','w',24,'Lena Test',0);s.family.push(k);k.marriage20={spouseId:'x',year:eraYear(s),phase:'married'}",
);
assert.ok(J(D, 'feasts28(s).map(f=>f[2])').includes('Hochzeitsfest für Lena'));
D.run('s.used={};s.cash=0');
D.run('feastModal28()');
assert.match(text(D), /Hochzeitsfest für Lena/);
assert.match(D.dialog(), /disabled/, 'ohne Geld nicht wählbar');
D.run('forceClose()');

// --- 2. Feste als Herrscher: Krönung, Volksfest, Nachbarhöfe ---
D = hist();
D.run('const st=s.hist26.w.t[s.hist26.terr];st.since=eraYear(s);st.tr=1e7;st.sat=50');
assert.ok(J(D, 'feasts28(s).map(f=>f[0])').includes('kroenung'));
assert.ok(J(D, 'feasts28(s).map(f=>f[0])').includes('volksfest'));
const rel0 = D.run('Object.values(s.hist26.w.t).reduce((a,t)=>a+(t.rel||0),0)'),
  kc = D.run("feastCost28(s,'kroenung',8)");
assert.ok(kc > 0);
D.run("feast28('kroenung','prunk')");
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), 1e7 - kc, 'Krönung aus der Staatskasse');
assert.ok(D.run('s.hist26.w.t[s.hist26.terr].sat') > 50, 'Untertanen zufrieden');
assert.ok(D.run('Object.values(s.hist26.w.t).reduce((a,t)=>a+(t.rel||0),0)') > rel0, 'Nachbarhöfe');
assert.match(D.run('s.hist26.chron[0].t'), /Krönungsfeier/);
D.run('s.used={}');
assert.ok(!J(D, 'feasts28(s).map(f=>f[0])').includes('kroenung'), 'nur eine Krönung');
// Thronjubiläum nach 5 Jahren
D.run('s.hist26.w.t[s.hist26.terr].since=eraYear(s)-5');
assert.ok(J(D, 'feasts28(s).map(f=>f[2])').includes('Thronjubiläum (5 Jahre)'));

// --- 3. Krisen: Entscheidungen und Folgen ---
const crisis = (D, k) => D.run(`s.event=crisisEvent28(s,'${k}');s.eventQueue=[]`);
D = hist();
D.run('const st=s.hist26.w.t[s.hist26.terr];st.tr=1e7;st.sat=50;s.health=80');
crisis(D, 'ernte');
assert.equal(D.run('s.event.title'), 'Missernte');
const st0 = D.run('s.event.opts[0].state');
D.run('resolveEvent(0)');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].tr'), 1e7 - st0, 'Vorräte aus der Staatskasse');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].sat'), 53);
assert.equal(D.run('s.event'), null);
crisis(D, 'ernte');
withRandom(0.99, () => D.run('resolveEvent(1)'));
assert.equal(D.run('s.health'), 74, 'Hunger schwächt');
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].sat'), 45, 'Untertanen hungern');
// Seuche 1500: Pest, bleiben und helfen – bei Pech erkranken alle
D.run("s.family=s.family.filter(p=>p.role!=='child');s.family.push(person(s,'child','m',3,'Hans Test',0))");
crisis(D, 'seuche');
assert.equal(D.run('s.event.title'), 'Die Pest');
D.run('eventModal()');
assert.match(text(D), /Die Stadt abriegeln[\s\S]*Aufs Land fliehen[\s\S]*Bleiben und Kranken helfen/);
D.run('forceClose()');
const h0 = D.run('s.health');
withRandom(0, () => D.run('resolveEvent(2)'));
assert.ok(D.run('s.health') < h0, 'angesteckt');
assert.ok(!D.run("s.family.find(p=>p.name==='Hans Test').alive"), 'Kind stirbt bei Pech');
assert.equal(D.run("s.family.find(p=>p.name==='Hans Test').cause27"), 'an der Pest');
assert.ok(
  J(D, 'news27(s).items').some((n) => /Hans Test/.test(n.x)),
  'Startbildschirm meldet den Tod',
);
// Fliehen ist sicher (geringes Risiko)
D.run("s.family.push(person(s,'child','w',4,'Grete Test',0));s.cash=price(s,1e6)");
const sat1 = D.run('s.hist26.w.t[s.hist26.terr].sat');
crisis(D, 'seuche');
withRandom(0.5, () => D.run('resolveEvent(1)'));
assert.ok(D.run("s.family.find(p=>p.name==='Grete Test').alive"));
assert.equal(D.run('s.hist26.w.t[s.hist26.terr].sat'), sat1 - 6, 'Flucht verärgert die Untertanen');
// Ohne Geld keine Flucht
D.run('s.cash=0');
crisis(D, 'seuche');
D.run('resolveEvent(1)');
assert.equal(D.run('s.event?.kind'), 'crisis28', 'Ereignis bleibt offen');
D.run('applyEvent(s,1)');
assert.equal(D.run('s.event?.kind'), 'crisis28', 'auch direkt: ohne Geld keine Flucht');
D.run('s.event=null');

// Gegenwart: Pandemie 2020 – krank, aber niemand stirbt
D = dev();
start(D, null, 40);
D.run("s.family.push(person(s,'child','m',2,'Ben Test',0))");
assert.equal(D.run('plague28(2020)[0]'), 'Eine Pandemie');
crisis(D, 'seuche');
withRandom(0, () => D.run('resolveEvent(2)'));
assert.ok(D.run("s.family.find(p=>p.name==='Ben Test').alive"), 'ab 1950 keine Todesfälle');
crisis(D, 'ernte');
assert.equal(D.run('s.event.title'), 'Dürresommer');

// --- 4. Auslösen im Jahreslauf, Pause danach, auch bei „wenigen Ereignissen“ ---
D = hist();
D.run('s.hist26.w.t[s.hist26.terr].tr=1e7');
withRandom(0, () => D.run('s.event=null;s.eventQueue=[];s.health=100;yearAdvance(s)'));
const all = J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)');
assert.ok(all.includes('crisis28'), 'Krise ausgelöst');
assert.equal(D.run('s.event.kind'), 'crisis28', 'Krise zuerst');
D.run('s.event=null;s.eventQueue=[]');
withRandom(0, () => D.run('s.health=100;yearAdvance(s)'));
assert.ok(
  !J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)').includes('crisis28'),
  'vier Jahre Pause',
);
D = hist();
D.run("preferences.events='few';s.event=null;s.eventQueue=[];ageLastClick=0;ageBusy=false");
withRandom(0, () => D.run('s.health=100;advanceYearNow()'));
assert.ok(
  J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.kind)').includes('crisis28'),
  '„wenige Ereignisse“ verschluckt keine Krise',
);
D.run("preferences.events='all'");

console.log('Feste und Krisen: alle Tests bestanden');
