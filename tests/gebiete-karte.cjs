// Version 30.1: echte Umrisse einzelner Herrschaften (data/gebiete.json, js/71-karte.js).
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { device } = require('./hilfen/geraet.cjs');

const dir = path.resolve(process.argv[2] || 'dist');
const geb = JSON.parse(fs.readFileSync(path.join(dir, 'data', 'gebiete.json'), 'utf8'));
const maps = fs.readFileSync(path.join(dir, 'data', 'karten.json'), 'utf8');
assert.match(geb.quelle, /OpenHistoricalMap/);
assert.match(geb.quelle, /CC0/);

const start = (terr, birth, age = 40) => {
  const D = device(new Map()),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  D.run(
    `histCreating26={birth:${birth},estate:'ruler',terr:'${terr}',house:''};s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:${age},gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  D.run(`maps30=${maps};terrs31=${JSON.stringify(geb.gebiete)};mapZoom30=false`);
  return D;
};
const dlg = (D) => D.run("$('#dialogs').innerHTML");

// --- Daten ---
const D0 = start('saxony', 1730);
const ids = Object.keys(geb.gebiete);
assert.ok(ids.length >= 90, 'mindestens 90 Herrschaften mit Umriss');
for (const id of ids) {
  assert.ok(D0.run(`!!HIST_DEF26['${id}']`), id + ' gibt es im Spiel');
  const vs = geb.gebiete[id];
  for (const v of vs) {
    assert.ok(v.r.length, id + ' hat Flächen');
    for (const r of v.r) {
      assert.ok(r.length >= 4, id + ' Ring');
      assert.deepEqual(r[0], r[r.length - 1], id + ' Ring geschlossen');
      for (const [lo, la] of r) assert.ok(lo > 2 && lo < 25 && la > 43 && la < 58, id + ' in Mitteleuropa');
    }
  }
  for (let i = 1; i < vs.length; i++) assert.ok((vs[i - 1].f ?? -1e4) <= (vs[i].f ?? -1e4), id + ' sortiert');
}
for (const id of ['hohnstein', 'mark', 'goslar', 'essen', 'bamberg', 'anhalt', 'nuernberg'])
  assert.ok(geb.gebiete[id], id + ' hat einen echten Umriss');

// --- Auswahl nach Jahr ---
assert.ok(D0.run("!!terrShape31('mark',1400)"));
assert.equal(D0.run("terrShape31('mark',1300)"), null, 'vor 1368 kein Umriss');
assert.ok(D0.run("!!terrShape31('mark',1340,40)"), 'mit Spielraum der nächste Stand');
assert.equal(D0.run("terrShape31('westphalen',1810)"), null, 'ohne Daten kein Umriss');
// Version 32: die Harz-Grafschaften und weitere kleine Herrschaften angenähert, Bundesländer und
// Elsaß-Lothringen genau (heutige Verwaltungsgrenzen)
for (const id of [
  'stolberg',
  'mansfeld',
  'regenstein',
  'quedlinburg',
  'halberstadt',
  'pfalz',
  'trier',
  'juelich',
])
  assert.ok(geb.gebiete[id]?.[0]?.a && D0.run(`terrApprox31('${id}')`), id + ' angenähert');
for (const id of ['nrw', 'niedersachsen', 'saarland', 'elsasslothringen'])
  assert.ok(geb.gebiete[id] && !geb.gebiete[id][0].a, id + ' genau');
{
  const box = (id) => {
    const pts = geb.gebiete[id][0].r.flat();
    return [
      Math.min(...pts.map((p) => p[0])),
      Math.max(...pts.map((p) => p[0])),
      Math.min(...pts.map((p) => p[1])),
      Math.max(...pts.map((p) => p[1])),
    ];
  };
  const [x0, x1, y0, y1] = box('stolberg');
  assert.ok(x0 > 10.6 && x1 < 11.2 && y0 > 51.4 && y1 < 51.7, 'Stolberg im Südharz');
  const m = box('mansfeld');
  assert.ok(m[0] > 11.2 && m[1] < 11.9 && m[2] > 51.4 && m[3] < 51.8, 'Mansfeld im Mansfelder Land');
  const e = box('elsasslothringen');
  assert.ok(e[0] > 5.8 && e[1] < 8.3 && e[2] > 47.3 && e[3] < 49.6, 'Elsaß-Lothringen');
}
assert.match(geb.quelle_angenaehert, /EuroGeographics/);
// Wernigerode: angenäherter Umriss aus heutigen Gemeinden, als solcher gekennzeichnet
assert.ok(geb.gebiete.wernigerode?.[0]?.a, 'Wernigerode angenähert');
assert.ok(D0.run("!!terrShape31('wernigerode',1500)"));
assert.ok(D0.run("terrApprox31('wernigerode') && !terrApprox31('mark')"));
{
  const r = geb.gebiete.wernigerode[0].r[0],
    xs = r.map((p) => p[0]),
    ys = r.map((p) => p[1]);
  assert.ok(Math.min(...xs) > 10.4 && Math.max(...xs) < 11.1, 'Wernigerode am Nordharz (Länge)');
  assert.ok(Math.min(...ys) > 51.6 && Math.max(...ys) < 52.1, 'Wernigerode am Nordharz (Breite)');
}
const m1 = D0.run("JSON.stringify(terrShape31('mark',1450))"),
  m2 = D0.run("JSON.stringify(terrShape31('mark',1600))");
assert.notEqual(m1, m2, 'der Umriss ändert sich mit den Jahren');

// --- Eigenes Land mit echtem Umriss statt Kreis ---
let D = start('hohnstein', 1400);
D.run('worldModal26("all")');
let h = dlg(D);
assert.match(
  h,
  /<path class="geo31-mine" d="M[^"]+" onclick="terrModal26\('hohnstein'\)"><title>Grafschaft Hohnstein/,
);
assert.ok(!/class="geo30-area"/.test(h), 'kein Kreis mehr');
assert.ok((h.match(/class="geo31-terr"/g) || []).length > 20, 'die übrigen Herrschaften mit Grenzen');
assert.match(h, /OpenHistoricalMap \(CC0\)/);
assert.doesNotMatch(h, /als Gebiet um die Hauptstadt markiert/);
// Zoom auf die Grafschaft: kleiner Ausschnitt
D.run('mapZoomToggle30()');
h = dlg(D);
const vb = h
  .match(/<svg class="map26[^"]*" viewBox="([^"]+)"/)[1]
  .split(' ')
  .map(Number);
assert.ok(vb[2] < 80 && vb[3] < 90, 'Grafschaft füllt den Ausschnitt: ' + vb.join(' '));
assert.ok(Math.abs(vb[2] / vb[3] - 320 / 360) < 0.01, 'Seitenverhältnis bleibt');
// Antippen öffnet das Profil
D.run("terrModal26('hohnstein')");
assert.match(dlg(D), /Hohnstein/);

// --- Stolberg (Version 32): angenäherter Umriss statt Kreis ---
D = start('stolberg', 1500);
D.run('worldModal26("all")');
assert.match(dlg(D), /class="geo31-mine geo31-approx"[^>]*><title>Grafschaft Stolberg \(Umriss angenähert\)/);
assert.doesNotMatch(dlg(D), /class="geo30-area"/, 'kein Kreis mehr');

// --- Ohne Umriss in den Daten bleibt das vereinfachte Gebiet ---
D = start('stolberg', 1500);
D.run('delete terrs31.stolberg;worldModal26("all")');
h = dlg(D);
assert.match(h, /class="geo30-area"[^>]*><title>Grafschaft Stolberg \(vereinfacht\)/);
assert.doesNotMatch(h, /class="geo31-mine/);

// --- Wernigerode: angenäherter Umriss statt Kreis, gestrichelt und erklärt ---
D = start('wernigerode', 1500);
D.run('worldModal26("all")');
h = dlg(D);
assert.match(h, /class="geo31-mine geo31-approx"[^>]*><title>Grafschaft Wernigerode \(Umriss angenähert\)/);
assert.doesNotMatch(h, /class="geo30-area"/, 'kein Kreis mehr');
assert.match(h, /Umriss von Grafschaft Wernigerode angenähert aus heutigen Gemeindegrenzen/);

// --- Großes Land: echter Umriss auch für mehrere eigene Länder ---
D = start('bamberg', 1600);
D.run('worldModal26("all")');
assert.match(dlg(D), /class="geo31-mine"[^>]*><title>Hochstift Bamberg/);
// Gebiete, die es im Jahr nicht gibt, werden nicht gezeichnet
D = start('saxony', 1830);
D.run('worldModal26("all")');
assert.doesNotMatch(dlg(D), /<title>Reichsstadt Goslar/);

console.log(
  'PASS: Gebiete-Karte – echte Umrisse (OpenHistoricalMap), Stand je Jahr, eigenes Land golden, Zoom, Profil.',
);
