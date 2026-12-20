// Version 27.5: Große Hinweise auf dem Startbildschirm (js/54-startbildschirm-hinweise.js) – offene
// Abstimmungen mit Knopf sowie Todesfälle in der Familie mit Ursache und Erbe.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const home = (D) =>
  D.run('simpleHome()')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\s\u00a0\u202f]+/g, ' ');
const modern = () => {
  const D = dev();
  D.run(
    "s=newLife({name:'Lena Weber',country:'DE',city:'Berlin',cash:0,age:30,gender:'w'});ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()",
  );
  return D;
};
const who = (D, role, i = 0) => D.run(`s.family.filter(p=>p.role==='${role}'&&p.alive)[${i}].id`);
const kill = (D, id) => D.run(`inherit(s,s.family.find(p=>p.id==='${id}'))`);
const news = (D) => J(D, 's.news27&&s.news27.y===birthYear(s)?s.news27.items:[]');
const year = (D) =>
  D.run(
    's.event=null;s.eventQueue=[];s.health=100;yearAdvance(s,{events:false});s.alive=true;s.event=null;s.eventQueue=[];render();forceClose()',
  );

// --- 1. Opa stirbt: Ursache und Erbe an die Eltern ---
let D = modern();
assert.ok(!/Neuigkeiten aus dem Jahr/.test(home(D)), 'zu Beginn keine Karte');
const gdad = who(D, 'gdad'),
  heirName = D.run(`s.family.find(p=>p.id===s.family.find(q=>q.id==='${gdad}').heir).name.split(' ')[0]`);
D.run(`s.family.find(p=>p.id==='${gdad}').wealth=price(s,340000)`);
kill(D, gdad);
let n = news(D);
assert.equal(n.length, 1);
assert.equal(n[0].t, 'Dein Opa ist gestorben');
assert.match(n[0].x, / ist mit \d+ Jahren (an .*|friedlich im Schlaf) gestorben\./, 'mit Todesursache');
assert.match(n[0].x, new RegExp('hat (deiner Mutter|deinem Vater) ' + heirName + ' .* hinterlassen'));
let h = home(D);
assert.match(h, /Neuigkeiten aus dem Jahr \d+/);
assert.match(h, /Dein Opa ist gestorben/);
assert.match(h, /Gelesen/);

// --- 2. Vater stirbt: Erbanteil für dich, Viertel an die Mutter; dann die Mutter: beide Eltern ---
const father = who(D, 'father');
D.run(`s.family.find(p=>p.id==='${father}').wealth=price(s,80000)`);
const inh0 = D.run('s.inherited||0');
kill(D, father);
n = news(D);
assert.equal(n.at(-1).t, 'Dein Vater ist gestorben');
assert.ok(D.run('s.inherited') > inh0, 'Erbe erhalten');
assert.match(n.at(-1).x, /Er hat dir .* hinterlassen( \(geteilt mit [^)]+\))?\./);
assert.match(n.at(-1).x, /Ein Viertel bekommt deine Mutter /);
const mother = who(D, 'mother');
D.run(`s.family.find(p=>p.id==='${mother}').wealth=price(s,50000)`);
kill(D, mother);
n = news(D);
assert.equal(n.at(-1).t, 'Deine Mutter ist gestorben');
assert.match(n.at(-1).x, /Sie hat dir .* hinterlassen/);
assert.match(n.at(-1).x, /beide Eltern gestorben/);
assert.equal(n.length, 3, 'alle drei im selben Jahr');

// Gelesen → Karte weg; nächstes Jahr beginnt neu
D.run('newsSeen27()');
assert.ok(!/Neuigkeiten aus dem Jahr/.test(home(D)), 'gelesen');
year(D);
assert.ok(!news(D).some((x) => x.id === gdad), 'alte Nachrichten verschwinden im neuen Jahr');

// --- 3. Ohne Vermögen, Geschwister, Partner ---
D = modern();
const gm = who(D, 'gmom');
D.run(`s.family.find(p=>p.id==='${gm}').wealth=0`);
kill(D, gm);
assert.match(news(D)[0].x, /Ein Vermögen hat sie nicht hinterlassen/);
const bro = D.run("(()=>{const p=person(s,'sibling','m',27,'Paul Weber',0);s.family.push(p);return p.id})()");
kill(D, bro);
assert.equal(news(D).at(-1).t, 'Dein Bruder ist gestorben');
D.run(
  "(()=>{const p=person(s,'partner','m',33,'Tom Weber',price(s,120000));s.family.push(p);s.partner=p.id;s.married=true})()",
);
kill(D, who(D, 'partner'));
assert.equal(news(D).at(-1).t, 'Dein Mann ist gestorben');
assert.match(news(D).at(-1).x, /Er hat dir .* hinterlassen\./);
assert.doesNotMatch(news(D).at(-1).x, /geteilt mit/, 'kein Geschwister-Hinweis beim Partner');

// --- 4. Todesursachen passen zur Epoche ---
const causes = (y, age) =>
  J(
    D,
    `(()=>{const o=new Set();const l={...s,baseYear:${y},startAge:s.age};for(let i=0;i<400;i++)o.add(deathCause27(l,{age:${age}}));return [...o]})()`,
  );
const old = causes(1550, 75),
  now = causes(2020, 75);
assert.ok(old.includes('an der Pest') && old.includes('an Altersschwäche'), '1550: Pest, Altersschwäche');
assert.ok(!old.some((c) => /Krebs|Herzinfarkt/.test(c)), '1550: keine modernen Ursachen');
assert.ok(now.includes('an einem Herzinfarkt') && !now.includes('an der Pest'), 'heute: modern');

// --- 5. Abstimmungen: Reichstag und Königswahl im historischen Modus ---
D = dev();
D.run(
  "histCreating26={birth:1470,estate:'ruler',terr:'saxony',house:'Wettiner'};s=newLife({name:'Friedrich',country:'DE',city:'X',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose()",
);
assert.ok(!/Jetzt abstimmen/.test(home(D)), 'ohne offene Abstimmung keine Karte');
D.run('s.hist26.w.rt={k:RT_BILLS26[0].k,y:eraYear(s)}');
h = home(D);
assert.match(h, /Jetzt abstimmen/);
assert.match(h, /Reichstag: Deine Stimme ist gefragt!/);
assert.match(D.run('simpleHome()'), /onclick="reichstagModal26\(\)"/, 'Knopf öffnet den Reichstag');
D.run('delete s.hist26.w.rt');
D.run("delete s.hist26.w.el;startElection26(s,eraYear(s),'Der Kaiser ist gestorben.')");
if (D.run('!!s.hist26.w.el')) {
  h = home(D);
  assert.match(h, /Königswahl: Gib deine Stimme ab!/);
  assert.match(h, /Als Kurfürst/);
  assert.match(D.run('simpleHome()'), /onclick="electionModal26\(\)"/);
  D.run('electionHold26();forceClose()');
  assert.ok(!/Königswahl: Gib deine Stimme ab!/.test(home(D)), 'nach der Wahl verschwindet die Karte');
}

// --- 6. Kaiserwahl der 16 Königreiche ---
D = dev();
D.run(
  "s=newLife({name:'Aljoschka Test',country:'DE',city:'Quedlinburg',cash:1e9,age:40,gender:'m',royalMode:'monarch'});ensureLife(s);imperialInit16(s,'ST');s.royal.imperial.emperor=null;openElection16(s,'Test');s.event=null;s.eventQueue=[];render();forceClose()",
);
h = home(D);
assert.match(h, /Kaiserwahl: Gib deine Stimme ab!/);
assert.match(D.run('simpleHome()'), /onclick="electionModal16\(\)"/);

console.log('Startbildschirm-Hinweise: alle Prüfungen bestanden');
