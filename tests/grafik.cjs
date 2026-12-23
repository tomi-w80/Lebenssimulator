// Version 31: Grafik (js/75-wappenbilder-daten.js, js/76-grafik.js) – echte Wappenbilder, historischer Look,
// Wappen in der Kopfzeile.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { device } = require('./hilfen/geraet.cjs');

const dir = path.resolve(process.argv[2] || 'dist');
const lic = fs.readFileSync(path.join(dir, 'data', 'wappenbilder-lizenz.txt'), 'utf8');
assert.match(lic, /WappenWiki/);
assert.match(lic, /BY-NC-SA 3\.0/);

const start = (hist) => {
  const D = device(new Map()),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  // Klassen am <html> tatsächlich mitführen (das Testgerät kennt sie sonst nicht)
  D.run(
    'const cl=new Set();document.documentElement.classList={add:(c)=>cl.add(c),remove:(c)=>cl.delete(c),toggle:(c,on)=>{const v=on===undefined?!cl.has(c):!!on;v?cl.add(c):cl.delete(c);return v},contains:(c)=>cl.has(c)};globalThis.htmlClasses31=cl;',
  );
  D.run(
    (hist ? "histCreating26={birth:1480,estate:'ruler',terr:'wernigerode',house:'Stolberg'};" : '') +
      "s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:30,gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();render();",
  );
  return D;
};

// --- Wappenbilder: Daten vollständig und wohlgeformt ---
let D = start(true);
const keys = D.run('JSON.stringify(Object.keys(CHARGE_SVG31))');
for (const k of [
  'loewe',
  'adler',
  'baer',
  'hirsch',
  'ross',
  'drache',
  'lilie',
  'burg',
  'krone',
  'schluessel',
  'stern',
])
  assert.ok(JSON.parse(keys).includes(k), k + ' hat ein Wappenbild');
for (const k of JSON.parse(D.run('JSON.stringify(CHARGE29.map(x=>x[0]).filter(k=>k!=="ohne"))')))
  assert.ok(D.run(`hasCharge31('${k}')`), k + ' wird als Bild gezeichnet');
for (const k of JSON.parse(keys)) {
  const svg = D.run(`CHARGE_SVG31['${k}'].svg`);
  assert.equal(
    (svg.match(/<g\b/g) || []).length,
    (svg.match(/<\/g>/g) || []).length,
    k + ': Gruppen ausgeglichen',
  );
  assert.doesNotMatch(svg, /\sid="/, k + ': keine Kennungen (sonst Konflikte bei vielen Wappen)');
  assert.match(
    D.run(`CHARGE_SVG31['${k}'].lizenz`),
    /^(CC0 1\.0|CC BY-NC-SA 3\.0)$/,
    k + ': Lizenz angegeben',
  );
}

// --- Wappen: Figur als Bild, nicht als Emoji; Farbe nach der Wappenregel ---
let a = D.run("armsSVG29({c1:'gold',c2:'schwarz',div:'plain',ch:'loewe'},80)");
assert.match(a, /class="charge31"/);
assert.doesNotMatch(a, /🦁/);
assert.match(a, /fill="#1b1b1b"/, 'schwarzer Löwe auf Gold');
assert.match(a, /clipPath id="armclip31_\d+"/);
assert.match(a, /radialGradient/);
assert.equal(D.run("chargeTinct31({c1:'rot',c2:'rot',div:'plain'})"), 'gold', 'Metall auf Farbe');
assert.equal(D.run("chargeTinct31({c1:'silber',c2:'blau',div:'plain'})"), 'blau', 'Farbe auf Metall');
assert.equal(D.run("chargeTinct31({c1:'gold',c2:'silber',div:'plain'})"), 'schwarz', 'nie Metall auf Metall');
const t2 = D.run("chargeTinct31({c1:'rot',c2:'gold',div:'spalt'})");
assert.ok(t2 !== 'rot' && t2 !== 'gold', 'geteilt: Figur hebt sich von beiden Hälften ab');
// Jedes Wappen bekommt eigene Kennungen
const ids = [
  ...D.run("armsSVG29({c1:'gold',c2:'rot',ch:'adler'})+armsSVG29({c1:'gold',c2:'rot',ch:'adler'})").matchAll(
    /id="(armclip31_\d+)"/g,
  ),
].map((m) => m[1]);
assert.equal(new Set(ids).size, 2);
// Ohne Wappenbild: nur der Schild
assert.doesNotMatch(D.run("armsSVG29({c1:'gold',c2:'rot',ch:'ohne'})"), /charge31|<text/);
// Flagge
assert.match(D.run("flagSVG29({c1:'rot',c2:'gold',div:'teil',ch:'adler'},140)"), /class="charge31"/);
// Flaggen-Designer: Löwe als Bild in der gewählten Farbe
const fl = D.run("flagSym292({k:'loewe',c:'weiss',z:40,x:0,y:0,r:0}, s)");
assert.match(fl, /fill="#ffffff"/);
assert.doesNotMatch(fl, /🦁/);
assert.match(
  D.run("flagSym292({k:'stern5',c:'gelb',z:40,x:0,y:0,r:0}, s)"),
  /<polygon/,
  'andere Symbole unverändert',
);

// --- Historischer Look und Kopfzeile ---
assert.ok(D.run("htmlClasses31.has('hist31')"), 'historischer Look an');
assert.ok(
  D.run("[...htmlClasses31].filter(c=>c.startsWith('era31-')).length===1"),
  'genau eine Epochen-Stufe',
);
assert.ok(D.run('htmlClasses31.has(eraClass31(s))'));
const head = D.run('headerPanel()');
assert.match(head, /class="logo logo31"/);
assert.match(head, /Haus Stolberg/);
assert.match(head, /class="arms29 arms31"/);

// Normales Leben: kein historischer Look, App-Logo bleibt
D = start(false);
assert.ok(!D.run("htmlClasses31.has('hist31')"));
assert.ok(!D.run("[...htmlClasses31].some(c=>c.startsWith('era31-'))"));
assert.doesNotMatch(D.run('headerPanel()'), /logo31/);
assert.match(D.run('headerPanel()'), /Lebensmanager/);

console.log(
  'PASS: Grafik – echte Wappenbilder, Wappenregel, Flaggen, historischer Look, Wappen in der Kopfzeile.',
);
