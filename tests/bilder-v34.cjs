// Version 34, Etappe 1: Residenzbild, Jahreszeiten, Ereignisbilder und Animationen
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const hist = (birth, estate, terr = 'saxony', age = 35) => {
  const D = fresh();
  D.run(
    `histCreating26={birth:${birth},estate:'${estate}',terr:'${terr}',house:'Test'};s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:${age},gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  return D;
};
const normal = (housing) => {
  const D = fresh();
  D.run(
    `s=newLife({name:'Heute Test',country:'DE',city:'X',cash:0,age:30,gender:'m'});ensureLife(s);s.housing=${JSON.stringify(housing)};forceClose()`,
  );
  return D;
};

// --- Jahreszeit nach Kalender ---
{
  const D = fresh();
  const m = (month) =>
    D.run(`const R=Date;Date=class extends R{getMonth(){return ${month}}};const x=season34();Date=R;x`);
  assert.equal(m(0), 'winter');
  assert.equal(m(11), 'winter');
  assert.equal(m(3), 'fruehling');
  assert.equal(m(6), 'sommer');
  assert.equal(m(9), 'herbst');
  D.run("seasonOverride34='herbst'");
  assert.equal(D.run('season34()'), 'herbst');
}

// --- Welcher Wohnsitz? ---
{
  assert.equal(hist(1665, 'ruler', 'wernigerode', 38).run('residenceKind34(s).k'), 'barock');
  assert.equal(hist(1365, 'ruler', 'wernigerode').run('residenceKind34(s).k'), 'wasser');
  assert.equal(hist(1845, 'ruler', 'wernigerode').run('residenceKind34(s).k'), 'gutshaus', 'ohne Land: Gut');
  assert.equal(hist(1600, 'peasant').run('residenceKind34(s).k'), 'huette');
  assert.equal(hist(1700, 'burgher').run('residenceKind34(s).k'), 'buergerhaus');
  assert.equal(normal('Elternhaus').run('residenceKind34(s).k'), 'haus');
  assert.equal(normal('Mietwohnung').run('residenceKind34(s).k'), 'wohnung');
  assert.equal(normal('Luxusvilla').run('residenceKind34(s).k'), 'villa');
  assert.equal(normal('Schloss').run('residenceKind34(s).k'), 'historismus');
  // Eigene Residenz mit Anbauten und Bauten der Residenzstadt
  const D = hist(1665, 'ruler', 'wernigerode', 38);
  D.run("residence26(s).b.push('garden','stable');resState28(s).bld28={markt:1700,muehle:1701};");
  const k = JSON.parse(D.run('JSON.stringify(residenceKind34(s))'));
  assert.deepEqual(k.town, ['markt', 'muehle']);
  assert.ok(k.b.includes('garden'));
}

// --- Residenzbild ---
{
  const D = hist(1665, 'ruler', 'wernigerode', 38);
  D.run("residence26(s).b.push('garden');resState28(s).bld28={muehle:1701,bahnhof:1702}");
  const svg = (season) => D.run(`residenceSVG34(s,{season:'${season}'})`);
  const w = svg('winter'),
    so = svg('sommer');
  assert.match(w, /^<svg class="residence34"/);
  assert.match(w, /fx34-winter/, 'Schnee im Winter');
  assert.doesNotMatch(so, /fx34-/, 'kein Schnee im Sommer');
  assert.match(svg('herbst'), /fx34-herbst/);
  assert.match(svg('fruehling'), /fx34-fruehling/);
  assert.match(so, /class="mill34"/, 'Windmühle der Residenzstadt');
  assert.match(so, /#9cc27a/, 'Schlossgarten');
  assert.match(w, /#f6f9fb/, 'Schnee auf den Dächern');
  // Fahne in den eigenen Farben
  D.run("s.hist26.flag292={lay:'h3',c:['rot','weiss','blau'],pat:'none',items:[]}");
  assert.match(svg('sommer'), /#1f4e9c/);
  // Alle Wohnsitze in allen Jahreszeiten ohne Fehler
  for (const k of [
    'huette',
    'buergerhaus',
    'burg',
    'wasser',
    'renaissance',
    'barock',
    'klassizismus',
    'historismus',
    'gutshaus',
    'villa',
    'wohnung',
    'haus',
  ])
    for (const season of ['sommer', 'winter', 'herbst', 'fruehling']) {
      const out = D.run(
        `residenceSVG34(s,{season:'${season}',kind:{k:'${k}',n:'x',b:['garden','chapel','stable','orangery','theater'],town:['markt','muehle','schule','spital','theater','manufaktur','strasse','bahnhof']}})`,
      );
      assert.ok(out.length > 2000 && !/undefined|NaN/.test(out), k + ' ' + season);
    }
  // Unterschiedliche Gebäude sehen unterschiedlich aus
  const a = D.run("residenceSVG34(s,{season:'sommer',kind:{k:'burg',n:'x',b:[],town:[]}})"),
    b = D.run("residenceSVG34(s,{season:'sommer',kind:{k:'barock',n:'x',b:[],town:[]}})");
  assert.notEqual(a.replace(/res34\d+/g, ''), b.replace(/res34\d+/g, ''));
}

// --- Karte auf dem Startbildschirm und in den Fenstern ---
{
  const D = hist(1665, 'ruler', 'wernigerode', 38);
  const h = D.run('simpleHome()');
  const ci = h.indexOf('residence34-card'),
    ji = h.indexOf('<h1>Lebenschronik</h1>');
  assert.ok(ci > 0 && ci < ji, 'Residenz über der Lebenschronik');
  assert.match(h, /Barockschloss/);
  D.run('castlesModal26()');
  assert.match(D.run("document.querySelector('#dialogs').innerHTML"), /residence34-modal/);
  D.run('forceClose();resModal28()');
  assert.match(D.run("document.querySelector('#dialogs').innerHTML"), /residence34-modal/);
  const N = normal('Mietwohnung');
  assert.match(N.run('simpleHome()'), /residence34-card/);
  N.run('s.alive=false');
  assert.doesNotMatch(N.run('residenceCard34(s)'), /residence34/);
}

// --- Ereignisbilder ---
{
  const D = hist(1665, 'ruler', 'wernigerode', 38);
  const kinds = {
    'Krönung in Aachen': 'kroenung',
    'Hochzeit am Hof': 'hochzeit',
    'Ein Kind wird geboren': 'geburt',
    'Der Feldzug beginnt': 'krieg',
    'Die Pest erreicht die Stadt': 'seuche',
    'Missernte im Land': 'missernte',
    'Dein Vater ist gestorben': 'tod',
    'Ein Bankett für die Gäste': 'fest',
    'Das Testament wird eröffnet': 'erbe',
    'Prüfung an der Universität': 'bildung',
    'Ein ruhiger Tag': null,
  };
  for (const [t, k] of Object.entries(kinds)) assert.equal(D.run(`eventKind34(${JSON.stringify(t)})`), k, t);
  for (const k of Object.values(kinds).filter(Boolean))
    assert.match(D.run(`eventArt34('${k}')`), new RegExp('eventart34-' + k));
  assert.equal(D.run("eventArt34('unbekannt')"), '');
  // im Ereignis-Dialog
  D.run(
    "s.event={title:'Hochzeit am Hof',text:'Deine Tochter heiratet.',opts:[{label:'Ja',effect:{}}]};eventModal()",
  );
  assert.match(D.run("document.querySelector('#dialogs').innerHTML"), /eventart34-hochzeit/);
  // gewöhnliche Fenster bleiben ohne Bild
  D.run("forceClose();modal('Hochzeit planen','<p>Text</p>')");
  assert.doesNotMatch(D.run("document.querySelector('#dialogs').innerHTML"), /eventart34/);
  // nur einmal
  D.run("forceClose();modal('Krönung',eventArt34('kroenung')+'<p>x</p>',{locked:true})");
  assert.equal(
    (D.run("document.querySelector('#dialogs').innerHTML").match(/eventart34-kroenung/g) || []).length,
    1,
  );
  // Todesnachricht auf dem Startbildschirm
  assert.match(
    D.run("bigCard27('news27','Neuigkeiten',[{i:'⚱️',t:'Opa ist gestorben',x:'…'}])"),
    /eventart34-tod/,
  );
  assert.doesNotMatch(D.run("bigCard27('news27','Neuigkeiten',[{i:'📜',t:'x',x:'y'}])"), /eventart34/);
}

// --- Animationen ---
{
  const D = hist(1665, 'ruler', 'wernigerode', 38);
  assert.equal(D.run('anim34()'), true, 'Standard: an');
  D.run('setAnim34(false)');
  assert.equal(D.run('anim34()'), false);
  assert.equal(D.run('localStorage.getItem(ANIM_KEY34)'), 'aus');
  D.run('setAnim34(true)');
  // Jahreswechsel blendet die Jahreszahl ein (nur bei +1 Jahr im selben Leben)
  D.run(
    'var flashes=0;const yf=yearFlash34;yearFlash34=function(l){flashes++;return yf(l)};render();s.age++;render();render()',
  );
  assert.equal(D.run('flashes'), 1);
  D.run(
    "s=newLife({name:'Neu Person',country:'DE',city:'X',cash:0,age:30,gender:'m'});ensureLife(s);render();s.age++;s.age++;render()",
  );
  assert.equal(D.run('flashes'), 1, 'kein Einblenden bei neuem Leben oder Sprüngen');
  // ausgeschaltet: keine Effekte
  D.run('setAnim34(false)');
  assert.equal(D.run('confetti34()'), null);
  D.run('setAnim34(true)');
  assert.ok(D.run('confetti34()'));
  // Einstellungen
  D.run('settingsModal()');
  const html = D.run("document.querySelector('#dialogs').innerHTML");
  assert.match(html, /anim-style34/);
  assert.match(html, /portrait-style33/);
}

// --- Porträt-Hintergrund nach Jahreszeit ---
{
  const FAKE = `(()=>{const log={fills:[]};const g={addColorStop(){}};
  const ctx=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>g:typeof k==='string'&&/^[a-z]/i.test(k)?()=>{}:undefined,
    set:(t,k,v)=>{if(k==='fillStyle'&&typeof v==='string')log.fills.push(v);return true}});
  const ce=document.createElement;document.createElement=(tag)=>tag==='canvas'?{width:0,height:0,getContext:()=>ctx,toDataURL:()=>'data:x'}:ce.call(document,tag);
  return {log,restore:()=>{document.createElement=ce}};})()`;
  const D = hist(1600, 'peasant');
  const fills = (season, age = 35) =>
    JSON.parse(
      D.run(
        `seasonOverride34='${season}';var f=${FAKE};portraitDressV27=dressStyle27(dressYear27());portraitEstateV32=estateClass32();paintPortraitV11(s.appearance,${age},null,0);portraitDressV27=null;portraitEstateV32=null;f.restore();JSON.stringify(f.log.fills)`,
      ),
    );
  assert.ok(fills('winter').includes('#e9eff3'), 'verschneite Hügel');
  assert.ok(fills('herbst').includes('#c19a56'), 'Herbstlaub');
  assert.ok(fills('sommer').includes('#8fae7a'));
  assert.ok(fills('winter').includes('#ffffffd9'), 'Schneeflocken');
  assert.ok(!fills('sommer').includes('#ffffffd9'));
  // Bildspeicher wird beim Wechsel der Jahreszeit geleert
  D.run(
    "seasonOverride34='sommer';portrait(s.appearance,30);portraitCacheV11.set('alt','x');seasonOverride34='winter';portrait(s.appearance,30)",
  );
  assert.equal(D.run("portraitCacheV11.has('alt')"), false);
}

console.log('PASS: Version 34 Etappe 1 – Residenzbild, Jahreszeiten, Ereignisbilder, Animationen.');
