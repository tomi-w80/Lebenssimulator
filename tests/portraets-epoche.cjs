// Version 32, Etappe 3: Porträts nach Stand und Epoche (js/78-portraets-epoche.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const life = (birth, estate, terr = 'saxony', age = 35, gender = 'm') => {
  const D = device(new Map()),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  D.run(
    `histCreating26={birth:${birth},estate:'${estate}',terr:'${terr}',house:'Test'};s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:${age},gender:'${gender}'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  return D;
};
// Leinwand-Attrappe: zählt Zeichenbefehle und merkt sich Füllfarben
const CANVAS = `(()=>{const log={calls:0,fills:[]};const g={addColorStop(){}};const c=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>g:k==='log'?log:typeof k==='string'&&/^[a-z]/i.test(k)?(...a)=>{log.calls++}:undefined,set:(t,k,v)=>{if(k==='fillStyle')log.fills.push(v);return true}});return c})()`;
const extras = (D, rank = 'null', sex = 'm') =>
  JSON.parse(
    D.run(
      `const c=${CANVAS};portraitSexV27='${sex}';portraitDressV27=dressStyle27(dressYear27());portraitEstateV32=${rank}===null?estateClass32():'high';portraitExtrasV27(c,s.appearance,s.age,${rank});const r={...c.log,dress:portraitDressV27};portraitSexV27=null;portraitDressV27=null;portraitEstateV32=null;JSON.stringify(r)`,
    ),
  );

// --- Stand ---
assert.equal(life(1570, 'peasant').run('estateClass32()'), 'low');
assert.equal(life(1570, 'burgher').run('estateClass32()'), 'mid');
assert.equal(life(1570, 'gentry').run('estateClass32()'), 'high');
assert.equal(life(1570, 'ruler', 'wernigerode').run('estateClass32()'), 'high');
{
  const N = device(new Map());
  N.run(
    "s=newLife({name:'Eva Test',country:'DE',city:'Berlin',cash:0,age:30,gender:'w'});ensureLife(s);forceClose()",
  );
  assert.equal(N.run('estateClass32()'), null, 'normaler Modus: keine Standeskleidung');
}

// --- Kleidung: Bauern im Leinenhemd, Adel mit Gnadenkette, Perücke im Barock ---
{
  const P = life(1570, 'peasant'),
    B = life(1570, 'burgher'),
    G = life(1570, 'gentry');
  const p = extras(P),
    b = extras(B),
    g = extras(G);
  assert.equal(p.dress, 'renaissance', 'Epoche bleibt nach dem Zeichnen erhalten');
  assert.ok(p.fills.includes('#e3d7bf'), 'Bauer: Leinenhemd');
  assert.ok(!b.fills.includes('#e3d7bf') && !g.fills.includes('#e3d7bf'), 'Bürger und Adel ohne Leinenhemd');
  assert.ok(!p.fills.includes('#e3c169'), 'Bauer ohne Gold');
  assert.ok(g.fills.includes('#e3c169') && g.fills.includes('#b8233a'), 'Adel: Gnadenkette mit Stein');
  assert.ok(!b.fills.includes('#b8233a'), 'Bürger ohne Gnadenkette');
  const pw = extras(P, 'null', 'w');
  assert.ok(pw.fills.includes('#f2ecdf'), 'Bäuerin: Brusttuch');
  // Barock: Allongeperücke, ab 1715 gepudert; Herrscher mit Hermelin ohne Kette, Perücke ohne Oberteil
  const early = extras(life(1650, 'gentry')),
    late = extras(life(1700, 'gentry'));
  assert.ok(!early.fills.includes('#ece7dc') && early.calls > g.calls, '1685: ungepuderte Perücke');
  assert.ok(late.fills.includes('#ece7dc'), '1735: gepuderte Perücke');
  const ruler = life(1700, 'ruler', 'bavaria');
  const r = extras(ruler, String(ruler.run('histCrown26(s)')));
  assert.ok(r.fills.includes('#ece7dc') && !r.fills.includes('#b8233a'), 'Herzog: Perücke, keine Kette');
  const lateW = extras(life(1700, 'gentry', 'saxony', 35, 'w'), 'null', 'w');
  assert.ok(!lateW.fills.includes('#ece7dc'), 'Frauen ohne Allongeperücke');
  // Kaiserzeit: keine Standeskleidung mehr
  assert.ok(!extras(life(1850, 'peasant')).fills.includes('#e3d7bf'), '1885: Mode der Zeit für alle');
  // Cache-Schlüssel unterscheidet Stand und Perücke
  const key = (D) =>
    D.run(
      'portraitDressV27=dressStyle27(dressYear27());portraitEstateV32=estateClass32();const k=portraitKeyV27();portraitDressV27=null;portraitEstateV32=null;k',
    );
  assert.notEqual(key(P), key(B));
  assert.match(key(life(1650, 'gentry')), /\|ehigh\|wb$/);
  assert.match(key(life(1700, 'gentry')), /\|ehigh\|wp$/);
}

// --- Bärte nach Epoche für vom Spiel erzeugte Männer ---
const beards = (birth) =>
  JSON.parse(
    life(birth, 'burgher').run(
      "JSON.stringify(Array.from({length:40},(_,i)=>npcAppearance({id:'n'+i*7919,gender:'m',age:45}).beard))",
    ),
  );
const mid = beards(1400),
  baroque = beards(1690),
  kaiser = beards(1850);
assert.ok(mid.filter((b) => b !== 'none').length >= 30, 'Mittelalter: fast alle mit Bart');
assert.ok(baroque.filter((b) => b === 'none').length >= 20, 'Barock: meist glatt rasiert');
assert.ok(kaiser.filter((b) => b === 'mustache').length >= 12, 'Kaiserzeit: Schnurrbart');
{
  const D = life(1400, 'burgher');
  assert.equal(D.run("npcAppearance({id:'k',gender:'m',age:12}).beard"), 'none', 'Kinder ohne Bart');
  assert.equal(
    D.run("npcAppearance({id:'x',gender:'m',age:40,appearance:validAppearance({beard:'none'},'m')}).beard"),
    'none',
    'eigene Wahl bleibt',
  );
  assert.ok(
    ['long', 'wavy', 'braids', 'ponytail'].includes(
      D.run("npcAppearance({id:'w',gender:'w',age:40}).styles"),
    ),
    'Frauen weiter mit langen Haaren',
  );
}

console.log('PASS: Porträts nach Stand und Epoche – Bauern, Bürger, Adel, Perücke, Bärte.');
