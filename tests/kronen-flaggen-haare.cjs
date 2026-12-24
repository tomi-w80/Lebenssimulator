// Version 32, Etappe 1: Kronen nach Rang, lange Frisuren für Frauen, Flaggen mit drei Farben
// (js/77-kronen-flaggen-haare.js).
const assert = require('assert');
const path = require('path');
const { device } = require('./hilfen/geraet.cjs');

const dir = path.resolve(process.argv[2] || 'dist');
void dir;
const hist = (terr, birth = 1570, age = 30, role = 'ruler', gender = 'm') => {
  const D = device(new Map()),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  D.run(
    `histCreating26={birth:${birth},estate:'${role}',terr:'${terr}',house:'Test'};s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:${age},gender:'${gender}'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  return D;
};

// --- Kronen: Typ nach Rang und Land ---
for (let [terr, want] of [
  ['bohemia', 'koenig'], // König (und Kurfürst) → Königskrone
  ['saxony', 'kurhut'], // Herzog und Kurfürst → Kurhut
  ['bavaria', 'herzog'],
  ['austria', 'erzherzog'], // als Kaiser: Kaiserkrone (siehe unten)
  ['anhalt', 'fuerst'],
  ['wernigerode', 'graf'],
]) {
  const D = hist(terr);
  assert.equal(D.run('s.hist26.role'), 'ruler', terr + ': regiert');
  if (D.run('amEmperor26(s)')) want = 'kaiser';
  assert.equal(D.run('histCrownType32(s)'), want, terr + ' → ' + want);
  assert.equal(D.run('myCrownType32(s)'), want);
  assert.equal(D.run('crownTypeFor32(s.appearance, histCrown26(s))'), want);
}
// Thronfolger eines Königreichs → Kronprinzenkrone; Kind einer Grafschaft → Grafenkrone
{
  const D = hist('bohemia', 1580, 10, 'heir');
  if (D.run('s.hist26.role') === 'heir') assert.equal(D.run('histCrownType32(s)'), 'kronprinz');
  const G = hist('wernigerode', 1580, 10, 'heir');
  if (G.run('s.hist26.role') === 'heir') assert.equal(G.run('histCrownType32(s)'), 'graf');
}
// Bürger: keine Krone
{
  const D = hist('wernigerode', 1570, 30, 'burgher');
  assert.equal(D.run('myCrownType32(s)'), null);
  assert.equal(D.run('crownTypeFor32(s.appearance, null)'), null);
}
// Normaler Königshaus-Rang 0–4
{
  const D = device(new Map());
  assert.equal(
    D.run('JSON.stringify([0,1,2,3,4].map(r=>crownTypeFor32({},r)))'),
    JSON.stringify(['koenig', 'kronprinz', 'herzog', 'graf', 'freiherr']),
  );
  assert.equal(D.run('crownTypeFor32({},7)'), null);
  // Zeichnen ohne Leinwand: Bild bleibt leer, Porträt fällt auf die einfache Darstellung zurück
  assert.equal(D.run("crownImg32('koenig')"), '');
  assert.equal(D.run("crownImg32('unbekannt')"), '');
  assert.equal(D.run("drawCrown32(null,'unbekannt')"), false);
  // Alle Kronen lassen sich zeichnen (Leinwand-Attrappe zählt Aufrufe)
  const n =
    D.run(`(()=>{let calls=0;const g={addColorStop(){}};const c=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>g:typeof k==='string'&&/^[a-z]/i.test(k)?(...a)=>{calls++;}:undefined,set:()=>true});
    for(const t of Object.keys(CROWNS32)) if(!drawCrown32(c,t,{female:t==='koenig'})) return -1; return calls})()`);
  assert.ok(n > 500, 'alle zehn Kronen gezeichnet (' + n + ' Zeichenbefehle)');
  // Cache-Schlüssel des Porträts enthält den Kronentyp
  assert.equal(
    D.run(
      "crownTypeV32='kaiser';crownFemaleV32=true;const k=portraitKeyV27();crownTypeV32=null;k.endsWith('|kaiserw')",
    ),
    true,
  );
}
// Kopfzeile: Krone über dem Wappen (ohne Leinwand als Merkmal am Logo)
{
  const D = hist('bohemia');
  D.run('render()');
  assert.match(D.run('headerPanel()'), /data-crown32="koenig"/);
}

// --- Frisuren: Frauen aus dem Spiel tragen lange Haare, eigene Wahl bleibt ---
{
  const D = device(new Map());
  const styles = JSON.parse(
    D.run(
      "JSON.stringify(Array.from({length:60},(_,i)=>npcAppearance({id:'w'+i*7919,gender:'w',age:30}).styles))",
    ),
  );
  assert.ok(
    styles.every((x) => ['long', 'wavy', 'braids', 'ponytail'].includes(x)),
    'nur lange Frisuren: ' + [...new Set(styles)],
  );
  assert.ok(new Set(styles).size >= 3, 'verschiedene lange Frisuren');
  // gleiche Person → gleiche Frisur
  assert.equal(
    D.run("npcAppearance({id:'abc',gender:'w',age:30}).styles"),
    D.run("npcAppearance({id:'abc',gender:'w',age:30}).styles"),
  );
  // Männer unverändert gemischt, selbst eingestellte Frisur bleibt
  const men = JSON.parse(
    D.run(
      "JSON.stringify(Array.from({length:60},(_,i)=>npcAppearance({id:'m'+i*7919,gender:'m',age:30}).styles))",
    ),
  );
  assert.ok(
    men.some((x) => !['long', 'wavy', 'braids', 'ponytail'].includes(x)),
    'Männer behalten kurze Frisuren',
  );
  assert.equal(
    D.run(
      "npcAppearance({id:'x',gender:'w',age:30,appearance:validAppearance({styles:'short'},'w')}).styles",
    ),
    'short',
    'eigene Wahl bleibt',
  );
}

// --- Flaggen ---
{
  const D = hist('bohemia');
  // neue Aufteilungen und Zeichen sind gültig
  for (const lay of ['h3b', 'v3b', 'band', 'kreuzr']) {
    const f = JSON.parse(D.run(`JSON.stringify(flagClean292({lay:'${lay}',c:['rot','weiss','blau']}))`));
    assert.equal(f.lay, lay);
    const svg = D.run(`flagSVG292({lay:'${lay}',c:['rot','weiss','blau']})`);
    assert.ok(svg.includes('#c8102e') || svg.includes(D.run("flagCol292('rot')")), lay + ': Farbe 1');
    assert.ok(svg.includes(D.run("flagCol292('blau')")), lay + ': Farbe 3 wird benutzt');
  }
  for (const k of ['baer', 'hirsch', 'greif', 'doppeladler', 'rose']) {
    assert.equal(D.run(`flagItemClean292({k:'${k}'}).k`), k, k + ' als Zeichen');
    assert.match(
      D.run(`flagSym292({k:'${k}',x:0,y:0,z:30,c:'gelb',r:0},s)`),
      /--secondary:#f2c230/,
      k + ' als Bild in Gelb',
    );
  }
  assert.equal(D.run('FLAGSYM292.at(-1)[0]'), 'wappen', '„Dein Wappen“ bleibt am Ende');
  // Vorschlag aus dem Wappen: drei verschiedene Farben
  for (const [a, lay] of [
    ["{c1:'gold',c2:'schwarz',div:'plain',ch:'loewe'}", 'h3b'],
    ["{c1:'rot',c2:'silber',div:'spalt',ch:'adler'}", 'v3'],
    ["{c1:'blau',c2:'gold',div:'teil',ch:'stern'}", 'h3'],
  ]) {
    const f = JSON.parse(D.run(`JSON.stringify(flagFromArms292(${a}))`));
    assert.equal(f.lay, lay);
    assert.ok(new Set(f.c).size >= 2 && (lay === 'h3b' || new Set(f.c).size === 3), 'drei Farben: ' + f.c);
    assert.equal(f.items[0].k, 'wappen');
  }
  // Wappenfenster zeigt die echte Flagge und den Knopf zum Gestalten
  D.run('armsModal29()');
  const box = D.run("$('#arms29prev').innerHTML");
  assert.match(box, /class="flag292"/);
  assert.match(box, /flagModal292\(\)/);
  assert.match(box, /drei Farben/);
  // Live-Vorschau beim Ändern der Felder zeigt ebenfalls die Flagge mit drei Farben
  D.run("$('#arms29prev').innerHTML='';armsPreview29()");
  assert.match(D.run("$('#arms29prev').innerHTML"), /class="flag292"/);
  D.run("s.hist26.flag292={lay:'kreuzr',c:['blau','gelb','rot'],items:[]};armsModal29()");
  assert.match(D.run("$('#arms29prev').innerHTML"), /eigene Flagge/);
  assert.ok(
    D.run("$('#arms29prev').innerHTML").includes(D.run("flagCol292('rot')")),
    'eigene Flagge mit Rand',
  );
}

console.log('PASS: Kronen nach Rang, lange Frisuren für Frauen, Flaggen mit drei Farben.');
