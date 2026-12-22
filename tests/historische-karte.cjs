// Version 30: Historische Karte (js/71-karte.js) – echte Grenzen je Stichjahr, eigenes Reich markiert.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { device } = require('./hilfen/geraet.cjs');

const dir = path.resolve(process.argv[2] || 'dist');
const data = fs.readFileSync(path.join(dir, 'data', 'karten.json'), 'utf8');
const maps = JSON.parse(data);

// Die Daten: alle Stichjahre vorhanden, Pfade gültig, Quelle und Lizenz genannt
assert.ok(maps.jahre.length >= 20, 'genug Stichjahre');
for (const y of maps.jahre) {
  const k = maps.karten[String(y)];
  assert.ok(Array.isArray(k) && k.length >= 5, 'Karte ' + y + ' hat Flächen');
  for (const [n, d] of k) assert.match(d, /^(M[-0-9. L]+Z)+$/, 'Pfad ' + y + ' ' + n);
}
assert.match(maps.quelle, /historical-basemaps.*GPL-3\.0/);
const lic = fs.readFileSync(path.join(dir, 'data', 'karten-lizenz.txt'), 'utf8');
assert.match(lic, /GNU GENERAL PUBLIC LICENSE/);
assert.match(lic, /aourednik\/historical-basemaps/);
const names = (y) => maps.karten[String(y)].map(([n]) => n);
assert.ok(
  names(1800).includes('Saxony') && names(1783).includes('Bavaria') && names(1715).includes('Hanover'),
  'deutsche Staaten ab 1715',
);
assert.ok(names(1500).includes('Holy Roman Empire'), 'Reich 1500 als Ganzes');

const start = (terr, birth, age = 30) => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  D.run('Math.random=(()=>{let x=7;return()=>((x=(x*16807)%2147483647)/2147483647)})()');
  D.run(
    `histCreating26={birth:${birth},estate:'ruler',terr:'${terr}',house:'Testhaus'};s=newLife({name:'Karl Test',country:'DE',city:'X',cash:0,age:${age},gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  D.run('maps30=' + data);
  return D;
};
const dlg = (D) => D.run("$('#dialogs').innerHTML");
const minePaths = (h) => (h.match(/class="geo30-mine"/g) || []).length;
const areas = (h) => (h.match(/class="geo30-area"/g) || []).length;

// Stichjahr: das letzte vor dem Spieljahr
let D = start('saxony', 1770);
assert.equal(D.run('mapYear30(1799)'), 1783);
assert.equal(D.run('mapYear30(1800)'), 1800);
assert.equal(D.run('mapYear30(950)'), 1000, 'vor der ersten Karte: erste Karte');
assert.equal(D.run('mapYear30(2026)'), 2010);

// 1800: Sachsen mit echter Grenze, golden
D.run('worldModal26("all")');
let h = dlg(D);
assert.match(h, /<svg class="map26 geo30"/, 'Karte mit Grenzen');
assert.ok(minePaths(h) >= 1, 'Sachsen als eigene Fläche markiert');
assert.equal(areas(h), 0, 'kein Ersatzgebiet nötig');
assert.match(h, /<title>Sachsen<\/title>/);
assert.match(h, /Karte von 1800/);
assert.match(h, /historical-basemaps \(GPL-3\.0\)/);
assert.match(h, /Dein Reich ist golden markiert\./);
assert.match(h, /terrModal26\(/, 'Hauptstadt-Punkte bleiben antippbar');
assert.match(h, /Auf mein Reich/);
// Heranzoomen und zurück
const vb = (x) => x.match(/<svg class="map26[^"]*" viewBox="([^"]+)"/)[1];
assert.equal(vb(h), '0 0 320 360');
D.run('mapZoomToggle30()');
h = dlg(D);
assert.notEqual(vb(h), '0 0 320 360', 'Ausschnitt um das Reich');
assert.match(h, /class="map26 geo30 zoom30"/);
assert.match(h, /Ganze Karte/);
D.run('mapZoomToggle30()');
assert.equal(vb(dlg(D)), '0 0 320 360');

// Filter bleiben erhalten
D.run('worldModal26("church")');
assert.match(dlg(D), /class="geo30-mine"/);

// 1500: Sachsen ist in den Daten nicht einzeln → Gebiet um die Hauptstadt
D = start('saxony', 1470);
D.run('worldModal26("all")');
h = dlg(D);
assert.equal(minePaths(h), 0);
assert.equal(areas(h), 1, 'Ersatzgebiet um Dresden');
assert.match(h, /als Gebiet um die Hauptstadt markiert \(vereinfacht\)/);
assert.match(h, /Heiliges Römisches Reich/, 'große Fläche deutsch beschriftet');

// Kleines Land: Wernigerode nie einzeln in den Daten
D = start('wernigerode', 1600);
assert.deepEqual(JSON.parse(D.run('JSON.stringify(myLands26(s))')), ['wernigerode']);
D.run('worldModal26("all")');
h = dlg(D);
assert.equal(areas(h), 1);
assert.match(h, /Grafschaft Wernigerode \(vereinfacht\)/);

// Vereinte Länder: echtes und vereinfachtes Gebiet zusammen
D = start('saxony', 1770);
D.run(
  "s.hist26.unions26=['anhalt','stolberg'].filter(id=>terrAt26(id,histYear26(s)));for(const id of s.hist26.unions26)s.hist26.w.t[id].r={me:true,n:s.name}",
);
const lands = JSON.parse(D.run('JSON.stringify(myLands26(s))'));
assert.deepEqual(lands, ['saxony', 'anhalt', 'stolberg']);
if (lands.includes('stolberg')) {
  D.run('worldModal26("all")');
  h = dlg(D);
  assert.ok(minePaths(h) >= 1 && areas(h) === 1, 'Sachsen und Anhalt echt, Stolberg vereinfacht');
  assert.match(h, /Länder ohne eigene Grenze/);
}

// Spieljahr ändert die Karte: Ein Jahr später ab 1815 neue Grenzen
D = start('saxony', 1784);
D.run('worldModal26("all")');
assert.match(dlg(D), /Karte von 1800 \(letzter Stand vor 1814\)/);
D.run('s.event=null;s.eventQueue=[];yearAdvance(s);forceClose();worldModal26("all")');
assert.match(dlg(D), /Karte von 1815/, 'nach dem Jahreswechsel die neue Karte');

// Kaiserreich 1880: Preußens König ist Deutscher Kaiser → das Reich ist sein Gebiet
D = start('brandenburg', 1840, 40);
D.run("s.hist26.w.emp={tid:'brandenburg',h:'Testhaus',since:1871}");
assert.ok(D.run('amEmperor26(s)'), 'ist Kaiser');
D.run('worldModal26("all")');
h = dlg(D);
assert.ok(/class="geo30-mine"[^>]*><title>Deutsches Reich/.test(h), 'Deutsches Reich markiert');
assert.equal(areas(h), 0, 'Preußen liegt im markierten Reich – kein Extra-Gebiet');

// Kaiser des Heiligen Römischen Reichs 1750: das Reich golden umrandet
D = start('austria', 1720);
D.run("s.hist26.w.emp={tid:'austria',h:'Testhaus',since:1745}");
D.run('worldModal26("all")');
h = dlg(D);
assert.match(h, /class="geo30-hre emp"/, 'Reich golden umrandet');
assert.match(h, /dessen Kaiser du bist/);
assert.ok(minePaths(h) >= 1, 'Habsburgerland mit eigener Grenze');

// Noch keine Daten (erster Aufruf, offline ohne Vorrat): alte Karte bleibt
D = start('saxony', 1770);
D.run('maps30=null;mapsLoading30=true');
D.run('worldModal26("all")');
h = dlg(D);
assert.match(h, /<svg class="map26"/);
assert.ok(!/geo30-/.test(h), 'ohne Daten keine Grenzen');
assert.match(h, /Die Grenzen werden geladen/);

// Beim Öffnen werden die Daten geladen (fetch) und die offene Karte neu gezeichnet
D = start('saxony', 1770);
D.run('maps30=null;mapsLoading30=false');
D.run(
  `fetch=(u)=>{(globalThis.fetched30||=[]).push(u);return {then:(f)=>{const j=f({ok:true,json:()=>JSON.parse(${JSON.stringify(data)})});return {then:(g)=>{g(j);return {catch:()=>{}}}}}}}`,
);
D.run('worldModal26("all")');
assert.ok(D.run('fetched30.includes("data/karten.json") && fetched30.includes("data/gebiete.json")'));
assert.match(dlg(D), /class="geo30-mine"/, 'nach dem Laden mit Grenzen');

// Normaler Modus: Staatenwelt unverändert (keine Karte)
const N = device(new Map());
N.run(
  "s=newLife({name:'Eva Test',country:'DE',city:'Berlin',cash:0,age:20,gender:'f'});ensureLife(s);forceClose()",
);
assert.doesNotThrow(() => N.run('loadMaps30()'));

console.log(
  'PASS: Historische Karte – Stichjahre, echte Grenzen, eigenes Reich markiert, vereinfachte Gebiete, Zoom.',
);
