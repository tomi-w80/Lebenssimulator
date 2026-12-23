// Version 29.2: Flaggen-Designer, Wappen für alle Häuser, Reichsname auf der Startseite, Krönung als Spielmoment,
// Rangliste der Häuser und Heiratsberater (js/65-flagge-und-wappen.js, js/66-kroenung-rangliste-heiratsberater.js).
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  D.dlg = () => run('$("#dialogs").innerHTML');
  return D;
};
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
const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));

// --- 1. Flagge: Bereinigung ---
{
  const { D } = king();
  const f = J(
    D,
    `flagClean292({lay:'boese',c:['rot','<script>',1],pat:'x',pc:'gruen',items:[{k:'stern6',x:-20,y:500,z:999,c:'blau',r:37},{k:'??'},null]})`,
  );
  assert.equal(f.lay, 'h3', 'unbekannte Aufteilung → Standard');
  assert.deepEqual(f.c, ['rot', 'rot', 'gelb'], 'unbekannte Farben → Standard');
  assert.equal(f.pat, 'none');
  assert.equal(f.pc, 'gruen');
  assert.equal(f.items.length, 2, 'ungültige Zeichen fallen weg');
  assert.deepEqual(
    f.items[0],
    { k: 'stern6', x: 0, y: 100, z: 80, c: 'blau', r: 30 },
    'Werte werden begrenzt',
  );
  assert.equal(f.items[1].k, 'stern5', 'unbekanntes Zeichen → Stern');
  const many = J(D, `flagClean292({items:Array.from({length:30},()=>({k:'kreis'}))}).items.length`);
  assert.equal(many, 12, 'höchstens 12 Zeichen');
  assert.equal(D.run('flagClean292(null)'), null);
}

// --- 2. Flaggen-Editor: Zeichen hinzufügen, verschieben, drehen, kopieren, löschen, ziehen ---
{
  const { D } = king();
  D.run('flagModal292()');
  assert.match(D.dlg(), /Flagge gestalten/);
  assert.match(D.dlg(), /flag292svg/);
  D.run('flagDraft292.items=[];flagAdd292()');
  assert.equal(D.run('flagDraft292.items.length'), 1);
  assert.equal(D.run('flagSel292'), 0, 'neues Zeichen ist ausgewählt');
  const it0 = J(D, 'flagDraft292.items[0]');
  D.run('flagNudge292(5,-5)');
  const it1 = J(D, 'flagDraft292.items[0]');
  assert.equal(it1.x, it0.x + 5);
  assert.equal(it1.y, it0.y - 5);
  D.run('flagSize292(4);flagTurn292();flagTurn292()');
  assert.equal(D.run('flagDraft292.items[0].z'), it0.z + 4);
  assert.equal(D.run('flagDraft292.items[0].r'), 30);
  D.run('flagNudge292(-500,-500)');
  assert.deepEqual(
    [D.run('flagDraft292.items[0].x'), D.run('flagDraft292.items[0].y')],
    [0, 0],
    'bleibt auf der Flagge',
  );
  D.run('flagCopy292()');
  assert.equal(D.run('flagDraft292.items.length'), 2);
  assert.equal(D.run('flagSel292'), 1, 'Kopie ist ausgewählt');
  D.run('flagDel292()');
  assert.equal(D.run('flagDraft292.items.length'), 1);
  assert.equal(D.run('flagSel292'), -1);
  for (let i = 0; i < 15; i++) D.run('flagAdd292()');
  assert.equal(D.run('flagDraft292.items.length'), 12, 'nicht mehr als 12');
  // Ziehen mit dem Finger: Flagge 300×200 Pixel am Bildschirmrand
  D.run(
    '$("#flag292svg").getBoundingClientRect=()=>({left:0,top:0,width:300,height:200});' +
      '$("#flag292svg").setPointerCapture=()=>{};' +
      'flagDraft292.items[3]={k:"stern8",x:30,y:30,z:20,c:"weiss",r:0};flagSel292=-1;',
  );
  const tgt = '{closest:()=>({getAttribute:()=>"3"})}';
  D.run(`flagTap292({target:${tgt},clientX:60,clientY:60,pointerId:1})`);
  assert.equal(D.run('flagSel292'), 3, 'Antippen wählt das Zeichen');
  D.run('flagMove292({clientX:200,clientY:150})');
  D.run('flagUp292()');
  assert.deepEqual(
    [D.run('flagDraft292.items[3].x'), D.run('flagDraft292.items[3].y')],
    [100, 75],
    'Zeichen folgt dem Finger (Versatz bleibt)',
  );
  // Tippen auf eine freie Stelle setzt das gewählte Zeichen dorthin
  D.run('flagTap292({target:{closest:()=>null},clientX:30,clientY:20})');
  assert.deepEqual([D.run('flagDraft292.items[3].x'), D.run('flagDraft292.items[3].y')], [15, 10]);
  // Grundeinstellungen aus den Auswahlfeldern
  D.run(
    '$("#flag292lay").value="kreuz";$("#flag292c1").value="blau";$("#flag292c2").value="gelb";$("#flag292c3").value="rot";$("#flag292pat").value="schach";$("#flag292pc").value="schwarz";flagBase292()',
  );
  assert.deepEqual(J(D, '[flagDraft292.lay,flagDraft292.c,flagDraft292.pat,flagDraft292.items.length]'), [
    'kreuz',
    ['blau', 'gelb', 'rot'],
    'schach',
    12,
  ]);
  D.run('flagSave292()');
  assert.equal(D.run('s.hist26.flag292.lay'), 'kreuz', 'gespeichert');
  assert.match(D.run('JSON.stringify(s.hist26.chron||[])'), /eigene Flagge/);
}

// --- 3. Flaggen-SVG: Sterne, Muster, Wappen, eindeutige IDs ---
{
  const { D } = king();
  const svg = D.run(
    `flagSVG292({lay:'h3',c:['schwarz','rot','gelb'],pat:'punkte',items:[{k:'stern5'},{k:'wappen',x:20,y:20,z:30},{k:'krone'}]},120)`,
  );
  assert.match(svg, /<polygon points="[^"]+" fill="#f2c230"/, 'Stern als Vektor in Gelb');
  // Halbmond hat Fläche: zwei Bögen mit verschiedenem Radius (sonst ist er unsichtbar)
  const moon = D.run(`flagSym292({k:'mond',x:0,y:0,z:20,c:'gelb',r:0},null)`);
  const radii = [...moon.matchAll(/A([\d.]+) /g)].map((m) => Number(m[1]));
  assert.equal(radii.length, 2);
  assert.ok(radii[1] < radii[0], 'innerer Bogen kleiner als äußerer');
  assert.match(svg, /fill="url\(#flagpat292_\d+\)"/, 'Muster');
  assert.match(svg, /armclip3?[19]_/, 'Wappen auf der Flagge');
  assert.match(svg, /class="charge31"/, 'Krone als Wappenbild');
  const ids =
    D.run(`flagSVG292({pat:'schach'})+flagSVG292({pat:'schach'})`).match(/id="flagpat292_\d+"/g) || [];
  assert.equal(new Set(ids).size, 2, 'jede Flagge hat eigene Muster-IDs');
  for (const lay of [
    'plain',
    'h2',
    'v2',
    'h3',
    'v3',
    'kreuz',
    'kreuzm',
    'andreas',
    'schraeg',
    'dreieck',
    'rahmen',
    'viertel',
  ])
    assert.match(D.run(`flagSVG292({lay:'${lay}'})`), /<svg class="flag292"/, lay);
}

// --- 4. Wappen aller Häuser ---
{
  const { D } = king();
  assert.deepEqual(J(D, `houseArms292('Wittelsbacher')`), {
    c1: 'silber',
    c2: 'blau',
    div: 'rauten',
    ch: 'ohne',
  });
  assert.deepEqual(J(D, `houseArms292('Habsburger')`), { c1: 'rot', c2: 'silber', div: 'binde', ch: 'ohne' });
  const a = J(D, `houseArms292('Haus Erfunden')`),
    b = J(D, `houseArms292('Haus Erfunden')`);
  assert.deepEqual(a, b, 'erfundene Wappen bleiben gleich');
  const metals = ['gold', 'silber'];
  for (const n of ['Hohenlohe', 'Isenburg', 'Leiningen', 'Haus Erfunden', 'Konradiner', 'Salier']) {
    const x = J(D, `houseArms292(${JSON.stringify(n)})`);
    assert.ok(metals.includes(x.c1) !== metals.includes(x.c2), n + ': Metall und Farbe');
  }
  assert.match(D.run(`armsNote292('Welfen')`), /historischen Vorbild/);
  assert.match(D.run(`armsNote292('Haus Erfunden')`), /frei erfunden/);
  // Eigenes Haus: das selbst gestaltete Wappen
  D.run(`armsSaveLife29(s,{c1:'blau',c2:'gold',div:'kreuz',ch:'rose'})`);
  assert.deepEqual(J(D, `houseArms292('Jagiellonen')`), { c1: 'blau', c2: 'gold', div: 'kreuz', ch: 'rose' });
  for (const div of ['balken', 'binde', 'pfahl', 'schraegbalken', 'rauten', 'schach', 'kreuz'])
    assert.match(D.run(`armsSVG29({c1:'gold',c2:'rot',div:'${div}',ch:'ohne'})`), /fill="#c0282d"/, div);
  // Anzeige: Staatenwelt, Länderprofil, Heirat, Stammbaum
  D.run('worldModal26("all")');
  assert.ok((D.dlg().match(/arms292-icon/g) || []).length >= 20, 'Wappen in der Staatenwelt');
  D.run('terrModal26("austria")');
  assert.match(D.dlg(), /arms292-terr/);
  D.run('terrModal26("bavaria")');
  assert.match(D.dlg(), /flag292/, 'eigenes Land zeigt die Flagge');
  D.run('marriageModal26()');
  assert.ok((D.dlg().match(/arms292-icon/g) || []).length >= 3, 'Wappen bei den Heiratsangeboten');
  assert.ok((D.run('familyTree25()').match(/arms292-tree/g) || []).length >= 3, 'Wappen im Stammbaum');
  D.run('armsModal29()');
  assert.match(D.dlg(), /flagModal292\(\)/, 'Wappen-Dialog verweist auf die Flagge');
  assert.doesNotMatch(D.dlg(), /class="flag29"/, 'keine alte Wappen-Flagge mehr');
}

// --- 5. Startseite: Reichsname statt Hauptland, Wappen und Flagge ---
{
  const { D } = king();
  let home = D.run('simpleHome()');
  assert.match(home, /Böhmen, Bayern und Wernigerode/, 'vereinte Länder ohne eigenen Namen');
  D.run(`saveRealmName28(false,'Osten')`);
  home = D.run('simpleHome()');
  assert.match(home, /<span class="small">Königreich Osten<\/span>/, 'eigener Reichsname');
  assert.doesNotMatch(home, /<span class="small">Königreich Böhmen<\/span>/);
  assert.match(home, /flag292/);
  assert.equal((home.match(/arms29-home/g) || []).length, 1, 'nur ein Wappen-Block');
  D.run(`empProclaimLife29(s,'Osten')`);
  assert.match(D.run('simpleHome()'), /<span class="small">Kaiserreich Osten<\/span>/);
  // Ein Land, kein Name: wie bisher
  const one = king([]).D;
  assert.match(one.run('simpleHome()'), /<span class="small">Königreich Böhmen<\/span>/);
}

// --- 6. Krönung nach der Königswahl ---
{
  const { D } = king();
  D.run(
    "s.cash=price(s,250000)+1;s.hist26.w.emp={h:'Jagiellonen',tid:s.hist26.terr,since:1500,who:'me',crowned:false,rep:50,fin:0}",
  );
  D.run('coronation26()');
  assert.equal(D.run('MOMENT29.cur.k'), 'kroenung292', 'Szene startet');
  assert.equal(D.run('s.hist26.w.emp.crowned'), false, 'erst am Ende gekrönt');
  assert.ok(
    J(D, 'MOMENT29.cur.opts.map(o=>!!o.off)').slice(0, 2).every(Boolean),
    'teure Gäste nicht bezahlbar',
  );
  assert.equal(J(D, 'MOMENT29.cur.opts[2].off'), false, 'kleiner Kreis geht immer');
  D.run('m29Pick(0)');
  assert.equal(D.run('MOMENT29.cur.round'), 1, 'gesperrte Wahl zählt nicht');
  D.run('MOMENT29.cur=null;s.cash=1e9');
  const cash = D.run('s.cash'),
    rel = J(
      D,
      `Object.entries(s.hist26.w.t).filter(([id])=>isElector26(id,histYear26(s))&&!myLands26(s).includes(id)).map(([,st])=>st.rel)`,
    );
  D.run('coronation26()');
  D.run('m29Pick(0);m29Pick(0);m29Pick(2)');
  assert.ok(D.run('MOMENT29.cur.done'));
  assert.equal(D.run('s.hist26.w.emp.crowned'), true);
  assert.ok(D.run('s.hist26.w.emp.rep') > 54, 'Ansehen steigt');
  assert.equal(
    Math.round(cash - D.run('s.cash')),
    Math.round(D.run('price(s,250000+120000+0+40000)')),
    'Kosten privat',
  );
  const rel2 = J(
    D,
    `Object.entries(s.hist26.w.t).filter(([id])=>isElector26(id,histYear26(s))&&!myLands26(s).includes(id)).map(([,st])=>st.rel)`,
  );
  assert.ok(
    rel2.every((r, i) => r >= Math.min(100, rel[i] + 4)),
    'Gäste und alter Brauch freuen die Kurfürsten',
  );
  assert.match(D.run('JSON.stringify(s.hist26.chron)'), /Krönung im Dom zu Aachen/);
  D.run('m29Close()');
  // Ohne Szene sofort (wie bisher)
  const q = king().D;
  q.run(
    "s.cash=1e9;s.hist26.w.emp={h:'Jagiellonen',tid:s.hist26.terr,since:1500,who:'me',crowned:false,rep:50,fin:0};coronation26(true)",
  );
  assert.equal(q.run('s.hist26.w.emp.crowned'), true);
}

// --- 7. Krönungsfest nach dem Ausrufen eines Kaiserreichs (Staatskasse) ---
{
  const { D } = king(['bavaria', 'wernigerode', 'austria']);
  const tr0 = D.run('mainState60(s).tr');
  D.run(`empProclaim29('Osten')`);
  assert.equal(D.run('MOMENT29.cur.k'), 'kroenung292');
  assert.equal(D.run('MOMENT29.cur.kind'), 'emp');
  const cost = D.run('empCheck29.length') >= 0 ? tr0 - D.run('mainState60(s).tr') : 0;
  const sat = J(D, 'myLands26(s).map(id=>s.hist26.w.t[id].sat)');
  D.run('m29Pick(2);m29Pick(2);m29Pick(1)');
  assert.ok(D.run('MOMENT29.cur.done'));
  const spent = tr0 - cost - D.run('mainState60(s).tr');
  assert.ok(spent > 40000, 'Fest bezahlt die Staatskasse');
  const sat2 = J(D, 'myLands26(s).map(id=>s.hist26.w.t[id].sat)');
  assert.ok(
    sat2.every((v, i) => v >= Math.min(100, sat[i] + 7)),
    'Gnadenerlass macht zufrieden',
  );
  assert.match(D.run('JSON.stringify(s.hist26.chron)'), /Krönungsfest/);
}

// --- 8. Rangliste ---
{
  const { D } = king();
  const list = J(
    D,
    'houseRanking292(s).map(e=>({h:e.house,p:e.place,own:e.own,n:e.lands.length,sc:e.score}))',
  );
  assert.ok(list.length >= 15);
  list.forEach((e, i) => assert.equal(e.p, i + 1));
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].sc >= list[i].sc, 'absteigend sortiert');
  const me = list.find((e) => e.own);
  assert.ok(me && me.h === 'Jagiellonen' && me.n >= 3, 'eigenes Haus mit allen Ländern');
  D.run('rankingModal292()');
  assert.match(D.dlg(), /Dein Haus: Platz \d+ von \d+/);
  D.run(`rankHouseModal292('Jagiellonen')`);
  assert.match(D.dlg(), /Wernigerode/);
  // Aufstieg wird gemeldet
  D.run('s.hist26.rank292={best:99,y:1400};rankYear292(s)');
  assert.equal(D.run('s.hist26.rank292.best'), me.p);
  if (me.p <= 5) assert.match(D.run('JSON.stringify(s.hist26.chron)'), /Rangliste|mächtigste/);
  D.run('yearAdvance(s)');
  assert.ok(D.run('s.hist26.rank292.best') >= 1);
}

// --- 9. Heiratsberater ---
{
  const { D, son, dau, small } = king();
  D.run('advisorModal292()');
  const html = D.dlg();
  assert.match(html, /Philipp · 22 Jahre/);
  assert.match(html, /Magdalena · 20 Jahre/);
  assert.doesNotMatch(html, /Max · 12/, 'Kinder unter 16 fehlen');
  const sm = J(
    D,
    `advisorMatches292(s,s.family.find(p=>p.id==='${dau}')).map(m=>({g:m.k.g,a:m.age,u:m.unite,sc:m.score,tid:m.tid,ki:m.ki}))`,
  );
  assert.ok(sm.length >= 1 && sm.length <= 3);
  assert.ok(
    sm.every((m) => m.g === 'm'),
    'Tochter: nur Männer',
  );
  for (let i = 1; i < sm.length; i++) assert.ok(sm[i - 1].sc >= sm[i].sc);
  // Gezielte Heirat: die Tochter (nicht der ältere Sohn) heiratet genau den gewählten Kandidaten
  const pick = sm.find((m) => m.a >= 18);
  assert.ok(pick, 'ein erwachsener Kandidat');
  D.run(`s.hist26.w.t['${pick.tid}'].rel=50;s.used={}`);
  const name = D.run(`s.hist26.w.t['${pick.tid}'].r.k[${pick.ki}].n`);
  D.run(`advisorMarry292('${pick.tid}','${dau}',${pick.ki})`);
  // V30: erst der Ehevertrag, dann die Heirat
  assert.match(D.run('$("#dialogs").innerHTML'), /Ehevertrag/);
  D.run(`marry30('${pick.tid}','${dau}',${pick.ki},'love')`);
  const m26 = J(D, `s.family.find(p=>p.id==='${dau}').married26`);
  assert.ok(m26 && m26.tid === pick.tid && m26.n.startsWith(name), 'die gewählte Partie');
  assert.equal(J(D, `s.family.find(p=>p.id==='${son}').married26||null`), null, 'der Sohn bleibt ledig');
  if (pick.u) assert.ok(J(D, 'myLands26(s)').includes(pick.tid), 'Heirat vereint das Land');
  else assert.equal(D.run(`s.hist26.w.t['${pick.tid}'].r.k[${pick.ki}].mar`), 'kid');
  assert.equal(D.run('matchPick292'), null, 'Auswahl wird zurückgesetzt');
  // Ohne Auswahl wählt das Heiratsbündnis wie bisher selbst
  assert.equal(D.run(`typeof myMatchKid26(s,'${pick.tid}')`), 'object');
  // Gesperrt: schlechte Beziehung
  const other = J(D, `advisorMatches292(s,s.family.find(p=>p.id==='${son}')).filter(m=>m.age>=18)[0]||null`);
  if (other) {
    D.run(`s.hist26.w.t['${other.tid}'].rel=-30;s.used={}`);
    assert.match(
      D.run(
        `advisorWhy292(s,s.family.find(p=>p.id==='${son}'),${JSON.stringify({ age: other.age, tid: other.tid, ki: other.ki })})`,
      ),
      /zu schwach/,
    );
  }
  D.run(`s.family.find(p=>p.id==='${small}').age=16`);
  assert.match(
    D.run(`advisorWhy292(s,s.family.find(p=>p.id==='${small}'),{age:20,tid:'x',ki:0})`),
    /in 2 Jahren/,
  );
  // Einträge unter Hof und Dynastie
  assert.match(D.run('dynHofItems26()'), /Rangliste der großen Häuser/);
  assert.match(D.run('dynHofItems26()'), /Heiratsberater/);
  assert.match(D.run('dynHofItems26()'), /flagModal292\(\)/);
}

console.log('Flagge, Wappen, Krönung, Rangliste und Heiratsberater: alle Prüfungen bestanden');
