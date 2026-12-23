// Version 29: Statthalter, Residenz verlegen, Kaiserreich ausrufen, Wappen und Flagge, Geburtsort frei wählen
// (js/62-statthalter-und-residenz.js, js/63-kaiserreich-und-wappen.js, js/64-geburtsort.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
// König von Böhmen (1500) mit Bayern und Wernigerode, Sohn Philipp (22), Tochter Magdalena (20), Sohn Max (12)
const king = (lands = ['bavaria', 'wernigerode']) => {
  const D = dev();
  D.run(
    `histCreating26=${JSON.stringify({ birth: 1460, estate: 'ruler', terr: 'bohemia', house: 'Jagiellonen' })};` +
      `s=newLife(${JSON.stringify({ name: 'Karl von Warnecke', country: 'DE', city: 'Prag', cash: 0, age: 40, gender: 'm' })});` +
      `histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];render();forceClose();`,
  );
  for (const id of lands) D.run(`uniteLands27(s,'${id}',null,null);forceClose()`);
  const kid = (g, a, n) =>
    D.run(
      `(()=>{const p=person(s,'child','${g}',${a},'${n}');p.relation=70;s.family.push(p);return p.id})()`,
    );
  const son = kid('m', 22, 'Philipp'),
    dau = kid('w', 20, 'Magdalena'),
    small = kid('m', 12, 'Max');
  D.run('s.hist26.w.t[s.hist26.terr].tr=1e9;');
  return { D, son, dau, small };
};
const roleOf = (D, id) => D.run(`role(s.family.find(p=>p.id==='${id}'))`);
const inc = (D, tid) =>
  D.run(`terrIncome26(s.hist26.w.t['${tid}'],terrAt26('${tid}',histYear26(s)),eraYear(s))`);

// --- 1. Statthalter ---
{
  const { D, son, dau, small } = king();
  assert.deepEqual(JSON.parse(D.run('JSON.stringify(govLands29(s))')).sort(), ['bavaria', 'wernigerode']);
  const cands = JSON.parse(D.run('JSON.stringify(govCands29(s).map(p=>p.name))'));
  assert.ok(cands.includes('Philipp') && cands.includes('Magdalena'), 'Kinder ab 16 sind wählbar');
  assert.ok(!cands.includes('Max'), 'Kinder unter 16 nicht');
  const before = inc(D, 'bavaria');
  assert.match(
    D.run(`govAppoint29(s,'bavaria','${son}')`),
    /Philipp ist jetzt Herzog von Bayern \(Statthalter\)/,
  );
  assert.match(
    roleOf(D, son),
    /Kronprinz von .* · Herzog von Bayern \(Statthalter\)/,
    'Titel neben dem Prinzentitel',
  );
  assert.equal(D.run('myTitle26(s)').startsWith('König von Böhmen'), true, 'du bleibst König');
  assert.ok(inc(D, 'bavaria') > before, 'treuer Statthalter bringt mehr Einnahmen');
  assert.ok(inc(D, 'bavaria') <= Math.round(before * 1.1) + 1, 'höchstens 10 % mehr');
  // Tochter in Wernigerode: weiblicher Titel
  D.run(`govAppoint29(s,'wernigerode','${dau}')`);
  assert.match(roleOf(D, dau), /Gräfin von Wernigerode \(Statthalterin\)/);
  // Eine Person, ein Land: Philipp wechselt nach Wernigerode, Bayern ist dann frei
  D.run(`govAppoint29(s,'wernigerode','${son}')`);
  assert.equal(D.run('String(s.hist26.gov29.wernigerode)'), String(son));
  assert.equal(D.run('s.hist26.gov29.bavaria'), undefined, 'Philipp verwaltet nur noch ein Land');
  // nicht wählbar: 12-Jähriger, Residenzland, fremdes Land
  assert.equal(D.run(`govAppoint29(s,'bavaria','${small}')`), '');
  assert.equal(D.run(`govAppoint29(s,'bohemia','${dau}')`), '', 'nicht im Land der Residenz');
  assert.equal(D.run(`govAppoint29(s,'saxony','${dau}')`), '', 'nicht in fremden Ländern');
  // Jahr: Apanage und Zufriedenheit
  D.run("s.hist26.w.t['wernigerode'].sat=50");
  const w0 = D.run(`s.family.find(p=>p.id==='${son}').wealth`),
    tr0 = D.run('s.hist26.w.t[s.hist26.terr].tr');
  D.run('govYear29(s)');
  assert.ok(D.run(`s.family.find(p=>p.id==='${son}').wealth`) > w0, 'Apanage');
  // 29.1: Thronfolger 5 %, andere Kinder 3 % der Bruttoeinnahmen ihres Landes
  assert.ok(D.run(`govIsHeir29(s,s.family.find(p=>p.id==='${son}'))`), 'Philipp ist Thronfolger');
  assert.ok(!D.run(`govIsHeir29(s,s.family.find(p=>p.id==='${dau}'))`));
  const brutto = inc(D, 'wernigerode');
  assert.equal(
    D.run(`govApanage29(s,'wernigerode',s.family.find(p=>p.id==='${son}'))`),
    Math.round(brutto * 0.05),
  );
  assert.equal(
    D.run(`govApanage29(s,'wernigerode',s.family.find(p=>p.id==='${dau}'))`),
    Math.round(brutto * 0.03),
  );
  const w1 = D.run(`s.family.find(p=>p.id==='${son}').wealth`);
  D.run('govYear29(s)');
  assert.equal(
    D.run(`s.family.find(p=>p.id==='${son}').wealth`) - w1,
    D.run(`Math.round(price(s,Math.round(${inc(D, 'wernigerode')}*0.05)))`),
    'Apanage des Thronfolgers: 5 %',
  );
  D.run("s.hist26.w.t['wernigerode'].sat=51");
  assert.ok(D.run('s.hist26.w.t[s.hist26.terr].tr') < tr0, 'aus der Staatskasse');
  assert.equal(D.run("s.hist26.w.t['wernigerode'].sat"), 51);
  // Untreue: kein Bonus, Stimmung sinkt
  D.run(`s.family.find(p=>p.id==='${son}').relation=10`);
  const plain = D.run(
    "terrIncomeGov29(s.hist26.w.t['wernigerode'],terrAt26('wernigerode',histYear26(s)),eraYear(s))",
  );
  assert.equal(inc(D, 'wernigerode'), plain, 'untreuer Statthalter bringt nichts');
  D.run('govYear29(s)');
  assert.equal(D.run("s.hist26.w.t['wernigerode'].sat"), 50);
  // Abberufen
  assert.match(D.run(`govAppoint29(s,'wernigerode','')`), /abberufen/);
  assert.equal(D.run('s.hist26.gov29.wernigerode'), undefined);
  // Tod räumt auf
  D.run(`govAppoint29(s,'bavaria','${dau}');s.family.find(p=>p.id==='${dau}').alive=false;govClean29(s)`);
  assert.equal(D.run('s.hist26.gov29.bavaria'), undefined);
  // Modal und Reich-Ansicht ohne Fehler
  D.run(`govAppoint29(s,'bavaria','${son}');govModal29()`);
  assert.match(D.run("$('#dialogs').innerHTML"), /Statthalter/);
  assert.match(D.run('realmView26()'), /Statthalter/);
  D.run('forceClose()');
  // Generationswechsel: Philipp wird König, sein Statthalter-Amt endet
  D.run(`s.alive=false;continueChild('${son}');ensureLife(s);forceClose();govClean29(s)`);
  assert.ok(!D.run('Object.keys(s.hist26.gov29||{}).length'), 'der neue Herrscher ist kein Statthalter');
}

// --- 2. Residenz verlegen ---
{
  const { D, son } = king(['bavaria', 'wernigerode', 'austria']);
  assert.equal(D.run('resCity28(s)'), 'Prag');
  const choices = JSON.parse(D.run('JSON.stringify(resChoices29(s).map(o=>o.c))'));
  for (const c of ['Wien', 'Linz', 'München', 'Kuttenberg', 'Wernigerode']) assert.ok(choices.includes(c), c);
  D.run(`govAppoint29(s,'austria','${son}')`);
  D.run("s.hist26.w.t['austria'].sat=50;s.hist26.w.t['bohemia'].sat=50");
  const tr0 = D.run('s.hist26.w.t.bohemia.tr');
  assert.match(D.run("resMove29(s,'austria','Wien')"), /Wien/);
  assert.equal(D.run('resCity28(s)'), 'Wien');
  assert.equal(D.run('resTid28(s)'), 'austria');
  assert.equal(D.run('s.hist26.terr'), 'bohemia', 'Hauptland und Kurstimme bleiben in Böhmen');
  assert.ok(D.run('s.hist26.w.t.bohemia.tr') < tr0, 'Umzug kostet');
  assert.equal(D.run("s.hist26.w.t['austria'].sat"), 55);
  assert.equal(D.run("s.hist26.w.t['bohemia'].sat"), 47);
  assert.equal(D.run('s.hist26.gov29.austria'), undefined, 'Statthalter im neuen Residenzland endet');
  assert.ok(D.run("govLands29(s).includes('bohemia')"), 'Böhmen kann jetzt einen Statthalter bekommen');
  // Königreich als Statthalterschaft: Vizekönig/Vizekönigin
  D.run(`govAppoint29(s,'bohemia','${son}')`);
  assert.match(roleOf(D, son), /Vizekönig von Böhmen \(Statthalter\)/);
  assert.equal(D.run("govLabel29(s,'bohemia',{gender:'w'})"), 'Vizekönigin von Böhmen (Statthalterin)');
  assert.equal(D.run('myTitle26(s)').split(',')[0], 'König von Böhmen', 'Titel bleibt');
  // Sperrfrist 5 Jahre
  assert.equal(D.run("resMove29(s,'bavaria','München')"), '');
  D.run('s.age+=5;s.year=(s.year||0)+5;s.hist26.res29.y-=5');
  assert.match(D.run("resMove29(s,'bavaria','München')"), /München/);
  // ungültige Orte
  D.run('s.hist26.res29.y-=10');
  assert.equal(D.run("resMove29(s,'saxony','Dresden')"), '');
  assert.equal(D.run("resMove29(s,'bavaria','Atlantis')"), '');
  // Bauten entstehen in der Residenz, bezahlt aus der Hauptkasse
  D.run("resBuild28('markt');forceClose()");
  assert.ok(D.run("!!s.hist26.w.t['bavaria'].bld28?.markt"), 'Markt in München');
  assert.ok(!D.run("s.hist26.w.t['bohemia'].bld28?.markt"));
  D.run('resModal28()');
  assert.match(D.run("$('#dialogs').innerHTML"), /Residenzstadt München/);
  D.run('forceClose();resMoveModal29()');
  assert.match(D.run("$('#dialogs').innerHTML"), /Residenz verlegen/);
  D.run('forceClose()');
  // verlorenes Residenzland: zurück zur Hauptstadt
  D.run(
    "s.hist26.united27=s.hist26.united27.filter(x=>x!=='bavaria');s.hist26.unions26=s.hist26.unions26.filter(x=>x!=='bavaria');s.hist26.w.t.bavaria.r={n:'X',g:'m',b:1450}",
  );
  assert.equal(D.run('resCity28(s)'), 'Prag');
}

// --- 3. Kaiserreich ausrufen ---
{
  const small = king(['wernigerode']);
  assert.ok(!small.D.run('empCheck29(s).ok'), 'Königreich + ein Land reicht nicht');
  const { D, son } = king(['bavaria', 'wernigerode']);
  assert.ok(D.run('empCheck29(s).ok'), 'Königreich + zwei Länder');
  D.run('s.hist26.w.t.bohemia.tr=0');
  assert.equal(D.run("empProclaimLife29(s,'Osten')"), '', 'ohne Geld keine Krönung');
  D.run('s.hist26.w.t.bohemia.tr=1e9');
  assert.equal(D.run("empProclaimLife29(s,'1')"), '', 'Name zu kurz');
  const tr0 = D.run('s.hist26.w.t.bohemia.tr');
  assert.match(D.run("empProclaimLife29(s,'Kaiserreich Osten')"), /Kaiser von Osten/);
  assert.equal(D.run('myTitle26(s)'), 'Kaiser von Osten');
  assert.equal(D.run('realmFull28(s)'), 'Kaiserreich Osten');
  assert.ok(D.run('s.hist26.w.t.bohemia.tr') < tr0, 'Krönung kostet');
  assert.match(roleOf(D, son), /Kronprinz von Osten/);
  assert.ok(D.run('empCheck29(s).done'), 'nur einmal');
  assert.equal(D.run("empProclaimLife29(s,'Westen')"), '');
  // Zurücksetzen auf alle Ländernamen ist gesperrt, Umbenennen geht
  D.run('saveRealmName28(true);forceClose()');
  assert.equal(D.run('s.hist26.realm28'), 'Osten');
  D.run("saveRealmName28(false,'Morgenland');forceClose()");
  assert.equal(D.run('myTitle26(s)'), 'Kaiser von Morgenland');
  // Kaiserin
  D.run("s.gender='w'");
  assert.equal(D.run('myTitle26(s)'), 'Kaiserin von Morgenland');
  D.run("s.gender='m'");
  // gewählter römisch-deutscher Kaiser zusätzlich
  D.run("s.hist26.w.emp={tid:'bohemia',crowned:true}");
  assert.match(D.run('myTitle26(s)'), /^Römisch-deutscher Kaiser, Kaiser von Morgenland/);
  // Erben behalten das Kaiserreich
  D.run(`s.alive=false;continueChild('${son}');ensureLife(s);forceClose()`);
  assert.equal(D.run('realmFull28(s)'), 'Kaiserreich Morgenland');
  assert.match(D.run('myTitle26(s)'), /Kaiser von Morgenland/);
  // Modal ohne Fehler
  D.run('empModal29()');
  assert.match(D.run("$('#dialogs').innerHTML"), /Kaiserreich/);
}

// --- 4. Wappen und Flagge ---
{
  const { D, son } = king();
  assert.equal(D.run('armsOf29(s)'), null, 'zu Beginn kein Wappen');
  assert.match(D.run("armsSaveLife29(s,{c1:'blau',c2:'gold',div:'vier',ch:'adler'})"), /gespeichert/);
  const a = JSON.parse(D.run('JSON.stringify(armsOf29(s))'));
  assert.deepEqual(a, { c1: 'blau', c2: 'gold', div: 'vier', ch: 'adler' });
  const svg = D.run('armsSVG29(armsOf29(s))');
  assert.match(svg, /^<svg class="arms29( arms31)?"/);
  assert.match(svg, /#1f4e9c/);
  assert.match(svg, /class="charge31"/, 'Adler als Wappenbild');
  // Die Clip-ID darf nicht mit den Feldern des Wappen-Dialogs (arms29c1 …) kollidieren
  assert.ok(!/id="arms29(c1|c2|div|ch|prev)"/.test(svg), 'eindeutige SVG-IDs');
  assert.match(D.run('flagSVG29(armsOf29(s))'), /<svg class="flag29"/);
  // ungültige Werte werden ersetzt, keine Fremdinhalte im SVG
  D.run(`armsSaveLife29(s,{c1:'"><script>',c2:'"><script>',div:'x',ch:'<img>'})`);
  const bad = D.run('armsSVG29(armsOf29(s))');
  assert.ok(!/script|<img/.test(bad), 'nur bekannte Werte');
  assert.deepEqual(
    JSON.parse(D.run('JSON.stringify(armsOf29(s))')),
    { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' },
    'unbekannte Werte werden durch Standardwerte ersetzt',
  );
  D.run("armsSaveLife29(s,{c1:'rot',c2:'rot',div:'spalt',ch:'ohne'})");
  assert.notEqual(D.run('armsOf29(s).c2'), 'rot', 'zwei verschiedene Farben');
  assert.ok(!/<text/.test(D.run('armsSVG29(armsOf29(s))')), 'ohne Wappenbild');
  // Anzeige: Startseite, Meine Herrschaft, Reich
  D.run('render()');
  assert.match(D.run('simpleHome()'), /arms29-home/);
  D.run('myRealmModal26()');
  const dlg = D.run("$('#dialogs').innerHTML");
  assert.match(dlg, /Residenz: Prag/);
  assert.match(dlg, /Wappen ändern/);
  assert.match(dlg, /Statthalter/);
  assert.match(dlg, /Kaiserreich ausrufen/);
  D.run('forceClose();armsModal29()');
  assert.match(D.run("$('#dialogs').innerHTML"), /Wappen und Flagge/);
  D.run('forceClose()');
  // Erben behalten das Wappen
  D.run(`s.alive=false;continueChild('${son}');ensureLife(s);forceClose()`);
  assert.equal(D.run('armsOf29(s).c1'), 'rot');
}

// --- 5. Geburtsort ---
{
  const D = dev();
  // Städte einer Herrschaft im Jahr
  const t1300 = JSON.parse(D.run("JSON.stringify(townsOf29('bohemia',1300))")),
    t1200 = JSON.parse(D.run("JSON.stringify(townsOf29('bohemia',1200))"));
  assert.equal(t1300[0], 'Prag', 'Hauptstadt zuerst');
  assert.ok(t1300.includes('Kuttenberg') && t1300.includes('Pilsen'));
  assert.ok(!t1200.includes('Kuttenberg'), 'Kuttenberg erst ab 1300');
  assert.equal(new Set(t1300).size, t1300.length, 'keine doppelten Orte');
  // Eingabe bereinigen
  assert.equal(
    D.run("cleanCity29('  Thale <b>am</b> Harz!! ')"),
    'Thale bam/b Harz'.replace('bam/b', 'bamb'),
  );
  assert.equal(D.run("cleanCity29('x'.repeat(80)).length"), 40);
  // Historische Startmaske: Städteliste und eigener Ort
  D.run(
    "$('#lifeMode').value='hist26';$('#hist26Field').hidden=false;$('#hist26Birth').value='1500';$('#age').value='0';" +
      "$('#hist26Estate').value='burgher';$('#hist26Terr').value='bohemia';histSetupRefresh26()",
  );
  const opts = D.run("$('#city').innerHTML");
  assert.match(opts, /Kuttenberg/);
  assert.match(opts, /ein Dorf bei Prag/);
  D.run("$('#cityCustom').value='Thale';cityCustom29()");
  assert.equal(D.run("$('#city').value"), 'Thale');
  assert.match(D.run("$('#city').innerHTML"), /data-custom29="1">✏️ Thale/);
  // erneutes Aufbauen behält den eigenen Ort genau einmal
  D.run('histSetupRefresh26(true)');
  assert.equal(D.run("$('#city').value"), 'Thale');
  assert.equal((D.run("$('#city').innerHTML").match(/data-custom29/g) || []).length, 1);
  D.run('applyCustomCity29();applyCustomCity29()');
  assert.equal(
    (D.run("$('#city').innerHTML").match(/Thale/g) || []).length,
    2,
    'nur eine Option (Wert + Text)',
  );
  // Normalmodus
  D.run(
    "$('#lifeMode').value='normal';$('#hist26Field').hidden=true;$('#country').value='DE';updateCities()",
  );
  assert.equal(D.run("$('#city').value"), 'Thale');
  // ohne Eingabe wieder die normale Liste
  D.run("$('#cityCustom').value='';cityCustom29()");
  assert.ok(!/Thale/.test(D.run("$('#city').innerHTML")), 'eigener Ort nicht mehr in der Liste');
  assert.ok(!/data-custom29/.test(D.run("$('#city').innerHTML")));
  // Escaping
  D.run(`$('#cityCustom').value='"><img src=x>';applyCustomCity29()`);
  assert.ok(!/<img/.test(D.run("$('#city').innerHTML")));
  // Leben mit eigenem Geburtsort
  D.run(
    "s=newLife({name:'Anna',country:'DE',city:'Thale',cash:0,age:0,gender:'w'});ensureLife(s);render();forceClose()",
  );
  assert.equal(D.run('s.city'), 'Thale');
}

console.log('Statthalter, Residenz, Kaiserreich, Wappen und Geburtsort: alle Prüfungen bestanden');
