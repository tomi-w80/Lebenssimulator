// Version 27 · Etappe 3: Optik in beiden Modi (js/48-optik.js) – Porträts altern und tragen Kleidung der
// Epoche, Lebensrückblick mit Zeitleiste, Stammbaum mit Bildern der Vorfahren.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const life = (cfg = {}) => {
  const D = device(),
    year = cfg.startYear;
  D.run(
    (year ? `eraSetupStart25=${year};eraStartChoice=${year};` : '') +
      `s=newLife(${JSON.stringify({ name: 'Greta Bild', country: 'DE', city: 'Berlin', cash: 0, age: 40, gender: 'w', ...cfg })});` +
      `eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
  // Welche Kleidung beim Zeichnen gilt, wird hier mitgeschrieben (der Test-Browser hat keine Leinwand)
  D.run(
    'globalThis.__keys=[];{const p=paintPortraitV11;paintPortraitV11=function(...a){__keys.push(portraitKeyV27());return p(...a)}}',
  );
  return D;
};
const lastKey = (D, code) => {
  D.run('__keys.length=0;' + code);
  return J(D, '__keys.at(-1) ?? null');
};

// --- 1. Kleidung nach Epoche ---
{
  const D = life();
  const map = J(
    D,
    '[1100,1449,1450,1639,1640,1789,1790,1869,1870,1917,1918,1959,1960,2024].map(dressStyle27)',
  );
  assert.deepEqual(map, [
    'mittelalter',
    'mittelalter',
    'renaissance',
    'renaissance',
    'barock',
    'barock',
    'biedermeier',
    'biedermeier',
    'kaiserzeit',
    'kaiserzeit',
    'nachkrieg',
    'nachkrieg',
    null,
    null,
  ]);
  assert.equal(D.run('dressStyle27(null)'), null);
}

// --- 2. Gegenwart: Porträts wie bisher (keine Epochenkleidung im Zwischenspeicher-Schlüssel) ---
{
  const D = life();
  assert.equal(D.run('dressYear27(s)'), null, 'Gegenwart hat kein Kleidungsjahr');
  assert.equal(lastKey(D, 'portrait(s.appearance, s.age)'), '', 'Gegenwart: Schlüssel unverändert');
  assert.equal(lastKey(D, "portraitFor(person(s,'friend','m',40))"), '');
}

// --- 3. Historisch: Spieler und Figuren tragen die Mode ihres Geschlechts und ihrer Zeit ---
{
  const D = life({ startYear: 1500, gender: 'w' });
  assert.equal(D.run('eraYear(s) < 1640'), true);
  assert.equal(lastKey(D, 'portrait(s.appearance, s.age)'), 'renaissance:w', 'Spielerin 1540');
  assert.equal(lastKey(D, "portraitFor(person(s,'friend','m',40))"), 'renaissance:m', 'Freund 1540');
  // Nach dem Zeichnen ist nichts mehr gesetzt
  assert.equal(D.run('portraitSexV27 === null && portraitDressV27 === null'), true);
  // Zwischenspeicher: dasselbe Gesicht in anderer Mode wird neu gezeichnet
  D.run("paintPortraitV11=function(){return 'data:image/webp;'+portraitKeyV27()}");
  const a = D.run('portrait(s.appearance, s.age)');
  D.run('s.baseYear += 300');
  const b = D.run('portrait(s.appearance, s.age)');
  D.run('s.baseYear -= 300');
  assert.ok(a.includes('renaissance:w') && b.includes('biedermeier:w'), 'kein altes Bild aus dem Speicher');
  D.run(
    'globalThis.__keys=[];{const p=paintPortraitV11;paintPortraitV11=function(...a){__keys.push(portraitKeyV27());return null}}',
  );
  // Ein späteres Jahr wechselt die Mode
  D.run('s.baseYear += 200');
  assert.equal(lastKey(D, 'portrait(s.appearance, s.age)'), 'barock:w', '1740');
  D.run('s.gender="m"');
  assert.equal(lastKey(D, 'portrait(s.appearance, s.age)'), 'barock:m');
}

// --- 4. Zeichnen: Falten ab 50, Kleidung, Hermelin für Herrscher ---
{
  const D = life();
  D.run(`globalThis.__ctx=()=>{const c={n:0};return new Proxy(c,{get:(t,k)=>k==='n'?t.n:typeof k==='string'&&!['fillStyle','strokeStyle','lineWidth','lineCap'].includes(k)?(...a)=>{t.n++}:t[k],set:(t,k,v)=>{t[k]=v;return true}})};
    globalThis.__draw=(dress,sex,age,rank)=>{portraitDressV27=dress;portraitSexV27=sex;const c=__ctx();portraitExtrasV27(c,validAppearance(s.appearance),age,rank);portraitDressV27=null;portraitSexV27=null;return c.n}`);
  const young = D.run("__draw(null,'w',30,null)"),
    old = D.run("__draw(null,'w',72,null)"),
    oldest = D.run("__draw(null,'w',90,null)");
  assert.equal(young, 2, 'Gegenwart, 30 Jahre: nichts extra (nur save/restore)');
  assert.ok(old > young + 10, 'mit 72 Falten: ' + old);
  assert.ok(oldest > old, 'mit 90 Altersflecken: ' + oldest);
  for (const d of ['mittelalter', 'renaissance', 'barock', 'biedermeier', 'kaiserzeit', 'nachkrieg'])
    for (const g of ['m', 'w'])
      assert.ok(D.run(`__draw('${d}','${g}',30,null)`) > 4, d + ' ' + g + ' zeichnet Kleidung');
  assert.ok(
    D.run("__draw('barock','m',30,0)") > D.run("__draw('barock','m',30,null)") + 8,
    'Hermelin für Kaiser',
  );
  assert.equal(D.run("__draw(null,'m',30,0)"), 2, 'Gegenwart: kein Hermelin (Krone kommt wie bisher)');
  assert.equal(D.run("__draw('barock','m',3,0)"), 2, 'Kleinkinder ohne Kleidung');
}

// --- 5. Zeitleiste: nur Wendepunkte, älteste zuerst, ohne Doppelte und ohne Fremd-Todesfälle ---
{
  const D = life();
  D.run(`s.log=[
    {age:0,text:'👶 Geburt: Greta Bild kommt 1986 in Berlin zur Welt.',type:'Familie'},
    {age:5,text:'Du hast eine Erkältung.',type:'Gesundheit'},
    {age:17,text:'Amalie Vogt ist mit 79 Jahren gestorben. Amalie Weber erbt 34 €.',type:'Familie'},
    {age:17,text:'Konrad Brandt ist mit 86 Jahren verstorben. Dein Erbanteil: 120 €.',type:'Familie'},
    {age:18,text:'Du bist volljährig. Studium, Ausbildung und Politik stehen dir offen.'},
    {age:19,text:'Du hast das Abitur bestanden.',type:'Schule'},
    {age:25,text:'Du heiratest Paul.',type:'Beziehungen',tone:'good'},
    {age:30,text:'Du wurdest befördert: Teamleitung.',type:'Beruf'},
    {age:31,text:'Du wurdest befördert: Teamleitung.',type:'Beruf'},
    {age:33,text:'Kaufentscheidung',type:'Entscheidung'},
  ].reverse()`);
  const hl = J(D, 'reviewHighlights27(s).map(e=>e.age)');
  assert.deepEqual(hl, [0, 19, 25, 30], 'Auswahl: ' + hl);
  // Lange Leben: höchstens 24 Einträge, Anfang und Ende bleiben
  D.run(
    's.log=Array.from({length:80},(_,i)=>({age:i,text:"Erfolg Nummer "+"x".repeat(i)+" erreicht",type:"Beruf"})).reverse()',
  );
  const many = J(D, 'reviewHighlights27(s).map(e=>e.age)');
  assert.ok(many.length <= 24 && many[0] === 0 && many.at(-1) === 79, 'gekürzt: ' + many);
}

// --- 6. Lebensrückblick: Knopf auf der Startseite, Fenster, Kurve, Geburtsjahr ---
{
  const D = life({ startYear: 1800, age: 40 });
  D.run('view="home";renderView()');
  assert.ok(D.run('simpleHome()').includes('review-btn27'), 'Knopf neben der Lebenschronik');
  const born = D.run('birthYear(s) - s.age');
  let html = D.run('lifeReviewHTML27(s)');
  assert.ok(html.includes('Greta Bild') && html.includes('* ' + born), 'Name und Geburtsjahr ' + born);
  assert.ok(html.includes('Mode der Zeit: Vatermörder und Halsbinde'), 'Mode 1840');
  assert.ok(!html.includes('review-curve27'), 'Kurve erst ab drei Jahren');
  D.run(
    's.history=[{age:38,wealth:100,cash:100},{age:39,wealth:900,cash:0},{age:40,wealth:400,cash:0}];s.log.unshift({age:40,text:"Du heiratest Paul.",type:"Beziehungen"})',
  );
  html = D.run('lifeReviewHTML27(s)');
  assert.ok(html.includes('review-curve27') && html.includes('mit 39 Jahren'), 'Höchststand mit 39');
  assert.ok(html.includes((born + 40).toString() + ' · 40 Jahre'), 'Jahr des Ereignisses');
  D.run('lifeReview27()');
  assert.ok(D.dialog().includes('Lebensrückblick'), 'Fenster geht auf');
  // Normal- und Abenteuermodus: der Knopf ist in beiden da
  D.run("advStart27('bauer','Jakob','','m');closeModal();s.event=null;s.eventQueue=[]");
  assert.ok(D.run('simpleHome()').includes('review-btn27'), 'auch im Abenteuermodus');
}

// --- 7. Nach dem Tod: Rückblick im Gedenkbildschirm ---
{
  const D = life();
  D.run('s.alive=false');
  assert.ok(D.run('deathView()').includes('review-card27'));
}

// --- 8. Generationswechsel: Vorfahren mit Bild, Titel, Lebensdaten und Mode ihrer Lebensmitte ---
{
  // 1800 gilt schon Biedermeier-Mode, mit 40 (um 1780) noch Barock
  const D = life({ startYear: 1800, age: 60, gender: 'm' });
  D.run("s.family.push(person(s,'child','w',30));s.alive=false");
  const died = D.run('eraYear(s)');
  D.run(
    "continueChild(s.family.find(p=>p.role==='child'&&p.alive).id);s.event=null;s.eventQueue=[];forceClose()",
  );
  const d = J(D, 's.dynasty.at(-1)');
  assert.equal(d.name, 'Greta Bild');
  assert.ok(d.app && d.g === 'm', 'Aussehen und Geschlecht gespeichert');
  assert.equal(d.year, died, 'Jahr des Generationswechsels');
  // Mit 40 (also 20 Jahre vor dem Tod) galt die Mode jener Zeit
  assert.equal(d.dress, 'barock', 'Mode aus der Lebensmitte');
  assert.equal(D.run(`dressStyle27(${died})`), 'biedermeier');
  D.run('view="family";tab="tree";render()');
  const tree = D.run('familyTree25()');
  assert.ok(tree.includes('ancestors27'), 'neue Vorfahren-Zeile');
  assert.ok(tree.includes(died - 60 + '–' + died), 'Lebensdaten ' + (died - 60) + '–' + died);
  assert.ok(!tree.includes('<span class="tree-avatar25">📜</span>'), 'mit Bild statt Schriftrolle');
  assert.equal(
    lastKey(D, 'ancestorPortrait27(s.dynasty.at(-1))'),
    d.dress + ':m',
    'Vorfahr trägt seine Mode',
  );
  // Alte Spielstände: Einträge ohne Bild, mehr als sechs Vorfahren
  D.run(
    's.dynasty=Array.from({length:14},(_,i)=>({name:"Ahne "+i,generation:i+1,age:50+i,estate:0,company:i===3?"Werft":null,year:1500+i*30}))',
  );
  // Nur die Vorfahren-Zeile (die Dynastie-Karte darunter listet alle)
  const all = D.run('familyTree25()'),
    old = all.slice(all.indexOf('ancestors27'), all.indexOf('</section>', all.indexOf('ancestors27')));
  assert.ok(
    old.includes('📜') && old.includes('Ahne 13') && old.includes('Ahne 2') && !old.includes('Ahne 1<'),
    '12 Vorfahren',
  );
  assert.ok(old.includes('12 Generationen') && old.includes('🏢 Werft'));
}

console.log('Optik: alle Prüfungen bestanden');
