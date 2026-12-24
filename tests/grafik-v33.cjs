// Version 33: neue Porträtgrafik (Gesichter, Hintergründe, Perücke) und übersichtlicher Flaggen-Designer
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(new Map()),
    run = D.run;
  run("seasonOverride34 = 'sommer'");
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const hist = (birth, estate, terr = 'saxony', age = 35, gender = 'm') => {
  const D = fresh();
  D.run(
    `histCreating26={birth:${birth},estate:'${estate}',terr:'${terr}',house:'Test'};s=newLife({name:'Test Person',country:'DE',city:'X',cash:0,age:${age},gender:'${gender}'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();`,
  );
  return D;
};
// Leinwand-Attrappe: zählt Zeichenbefehle und merkt sich Farben
const FAKE = `(()=>{const log={calls:0,fills:[],errors:0};const g={addColorStop(){}};
  const ctx=new Proxy({},{get:(t,k)=>k==='__log'?log:k==='createLinearGradient'||k==='createRadialGradient'?()=>g:typeof k==='string'&&/^[a-z]/i.test(k)?(...a)=>{log.calls++;}:undefined,
    set:(t,k,v)=>{if(k==='fillStyle'&&typeof v==='string')log.fills.push(v);return true}});
  const ce=document.createElement;document.createElement=(tag)=>tag==='canvas'?{width:0,height:0,getContext:()=>ctx,toDataURL:()=>'data:image/webp;base64,TEST'}:ce.call(document,tag);
  return {log,restore:()=>{document.createElement=ce}};})()`;

// --- Porträtstil: neu als Standard, klassisch umschaltbar ---
{
  const D = fresh();
  assert.equal(D.run('portraitClassic33()'), false);
  D.run("portraitCacheV11.set('x','y');setPortraitStyle33('klassisch')");
  assert.equal(D.run('portraitClassic33()'), true);
  assert.equal(D.run('portraitCacheV11.size'), 0, 'Cache wird beim Umschalten geleert');
  // Klassisch: der alte Maler wird benutzt (erkennbar am hellen Lichtkreis im Hintergrund)
  const classicFills = () =>
    JSON.parse(
      D.run(
        'var k33=' +
          FAKE +
          ";paintPortraitV11(validAppearance({},'m'),30,null,0);k33.restore();JSON.stringify(k33.log.fills)",
      ),
    );
  assert.ok(classicFills().includes('#eff9ef30'));
  D.run("setPortraitStyle33('neu')");
  assert.equal(D.run('portraitClassic33()'), false);
  assert.ok(!classicFills().includes('#eff9ef30'), 'neuer Maler');
  // Einstellung in den Einstellungen
  D.run('settingsModal()');
  const html = D.run("document.querySelector('#dialogs').innerHTML");
  assert.match(html, /portrait-style33/);
  assert.match(html, /Klassisch/);
}

// --- Neuer Maler zeichnet jede Kombination ohne Fehler ---
{
  const D = fresh();
  D.run('var fake33=' + FAKE);
  const res = JSON.parse(
    D.run(`(()=>{let n=0,bad=[];const A=APPEARANCE;
      const ages=[1,4,9,16,30,50,70,85];
      for(const st of A.styles.map(x=>x[0]))for(const age of [ages[n++%ages.length],30]){
        const g=n%2?'w':'m';
        const a=validAppearance({styles:st,beard:A.beard[n%A.beard.length][0],glasses:A.glasses[n%A.glasses.length][0],
          face:A.face[n%A.face.length][0],eyeShape:A.eyeShape[n%3][0],brows:A.brows[n%A.brows.length][0],mouth:A.mouth[n%3][0],
          nose:A.nose[n%4][0],details:A.details[n%4][0],skin:A.skin[n%A.skin.length][0],hair:A.hair[n%A.hair.length][0],eyes:A.eyes[n%A.eyes.length][0]},g);
        portraitSexV27=g;
        try{const url=paintPortraitV11(a,age,n%7===0?0:n%9===0?3:null,0);if(url!=='data:image/webp;base64,TEST')bad.push(st+':'+url)}catch(e){bad.push(st+' '+age+': '+e.message)}
        portraitSexV27=null;}
      return JSON.stringify({bad,calls:fake33.log.calls})})()`),
  );
  assert.deepEqual(res.bad, [], 'alle Frisuren, Bärte, Brillen und Alter');
  assert.ok(res.calls > 30000, 'viele Zeichenbefehle (' + res.calls + ')');
}

// --- Hintergründe nach Stand und Epoche ---
{
  const scene = (D) =>
    D.run(
      'portraitDressV27=dressStyle27(dressYear27());portraitEstateV32=estateClass32();const x=portraitScene33(s.appearance);portraitDressV27=null;portraitEstateV32=null;x',
    );
  assert.equal(scene(hist(1700, 'ruler', 'wernigerode')), 'saal');
  assert.equal(scene(hist(1700, 'burgher')), 'stube');
  assert.equal(scene(hist(1600, 'peasant')), 'land');
  const N = fresh();
  N.run(
    "s=newLife({name:'Heute Test',country:'DE',city:'X',cash:0,age:30,gender:'m'});ensureLife(s);forceClose()",
  );
  assert.match(scene(N), /^studio-/, 'normaler Modus: Studio');
  // verschiedene Personen bekommen verschiedene Studiofarben
  const studios = new Set(
    JSON.parse(
      N.run(
        "JSON.stringify(Array.from({length:30},(_,i)=>portraitScene33(validAppearance({skin:APPEARANCE.skin[i%12][0],hair:APPEARANCE.hair[i%18][0],eyes:APPEARANCE.eyes[i%13][0]},'m'))))",
      ),
    ),
  );
  assert.ok(studios.size >= 3, 'mehrere Hintergründe');
  // Szene färbt den Hintergrund: Saal tiefrot, Land mit Himmel
  const fills = (D) =>
    JSON.parse(
      D.run(
        'var f33=' +
          FAKE +
          ';portraitDressV27=dressStyle27(dressYear27());portraitEstateV32=estateClass32();paintPortraitV11(s.appearance,35,null,0);portraitDressV27=null;portraitEstateV32=null;f33.restore();JSON.stringify(f33.log.fills)',
      ),
    );
  assert.ok(fills(hist(1700, 'ruler', 'wernigerode')).includes('#e8c065'), 'Kordel am Vorhang im Saal');
  assert.ok(fills(hist(1600, 'peasant')).includes('#8fae7a'), 'Hügel im Land-Hintergrund');
  assert.ok(fills(hist(1700, 'burgher')).includes('#4a321e'), 'Fensterkreuz in der Stube');
}

// --- Perücke im neuen Stil: weiter gepudert erkennbar ---
{
  const D = hist(1730, 'ruler', 'wernigerode');
  D.run('var w33=' + FAKE);
  D.run("wig32(document.createElement('canvas').getContext('2d'),s.appearance,1730,false);w33.restore()");
  assert.ok(JSON.parse(D.run('JSON.stringify(w33.log.fills)')).includes('#ece7dc'));
}

// --- Flaggen-Designer ---
{
  const D = hist(1700, 'ruler', 'wernigerode');
  assert.ok(
    D.run(
      "FLAGLAY292.some(x=>x[0]==='kanton')&&FLAGLAY292.some(x=>x[0]==='h5')&&FLAGLAY292.some(x=>x[0]==='scheibe')",
    ),
  );
  for (const lay of ['kanton', 'h5', 'scheibe'])
    assert.match(D.run(`flagField292(flagClean292({lay:'${lay}',c:['rot','weiss','blau']}))`), /<rect/);
  assert.match(
    D.run("flagField292(flagClean292({lay:'scheibe',c:['rot','weiss','blau']}))"),
    /<circle[^>]*#1f4e9c/,
  );
  // Jede Aufteilung hat beschriftete Farbfelder
  for (const lay of JSON.parse(D.run('JSON.stringify(FLAGLAY292.map(x=>x[0]))')))
    assert.ok(D.run(`FLAGSLOTS33['${lay}']?.length>=1`), 'Farbfelder für ' + lay);
  D.run('flagModal292()');
  let html = D.run("document.querySelector('#dialogs').innerHTML");
  assert.match(html, /flag33-slots/);
  assert.equal((html.match(/class="flag33-slot[ "]/g) || []).length, D.run('flagUses33(flagDraft292)'));
  assert.equal((html.match(/onclick="flagColor33\(/g) || []).length, 15, 'Palette mit allen Farben');
  assert.match(html, /Vorlagen/);
  // Dritte Farbe wählen
  D.run("flagLay33('h3');flagSlotSel33(2);flagColor33('gelb')");
  assert.equal(D.run('flagDraft292.c[2]'), 'gelb');
  assert.equal(D.run('flagDraft292.lay'), 'h3');
  D.run("flagSlotSel33(0);flagColor33('schwarz');flagSlotSel33(1);flagColor33('rot')");
  assert.equal(D.run("flagDraft292.c.join(',')"), 'schwarz,rot,gelb');
  // Aufteilung mit weniger Farben: Farbfeld springt zurück
  D.run("flagSlotSel33(2);flagLay33('h2')");
  assert.equal(D.run('flagSlot33'), 0);
  // Muster: eigenes Farbfeld
  D.run("flagPat33('rauten')");
  assert.equal(D.run('flagSlot33'), 'pc');
  D.run("flagColor33('blau')");
  assert.equal(D.run('flagDraft292.pc'), 'blau');
  assert.equal(
    D.run("flagDraft292.c.join(',')"),
    'schwarz,rot,gelb',
    'Musterfarbe ändert die Grundfarben nicht',
  );
  // Vorlage behält die Zeichen
  D.run("flagAdd292('stern5')");
  const nItems = D.run('flagDraft292.items.length');
  assert.ok(nItems >= 1);
  D.run('flagPreset33(0)');
  assert.equal(D.run("flagDraft292.c.join(',')"), 'schwarz,rot,gelb');
  assert.equal(D.run('flagDraft292.pat'), 'none');
  assert.equal(D.run('flagDraft292.items.length'), nItems, 'Zeichen bleiben');
  // Zufall: gültig, Zeichen bleiben, helle und dunkle Farben abwechselnd
  const light = new Set(['weiss', 'gelb', 'orange', 'hellblau', 'hellgruen', 'rosa']);
  for (let i = 0; i < 25; i++) {
    D.run('flagRandom33()');
    const c = JSON.parse(D.run('JSON.stringify(flagDraft292.c)'));
    assert.notEqual(light.has(c[0]), light.has(c[1]), 'Kontrast zwischen 1. und 2. Farbe');
    assert.equal(D.run('flagDraft292.items.length'), nItems);
  }
  // Ungültige Eingaben ändern nichts
  const before = D.run('JSON.stringify(flagDraft292)');
  D.run("flagColor33('lila<script>');flagLay33('unbekannt');flagPat33('x');flagPreset33(99)");
  assert.equal(D.run('JSON.stringify(flagDraft292)'), before);
  // Speichern
  D.run("flagLay33('h3');flagSlotSel33(2);flagColor33('gruen');flagSave292()");
  assert.equal(D.run('flagOf292(s).c[2]'), 'gruen');
  assert.equal(D.run('flagOf292(s).lay'), 'h3');
  // Neu öffnen: eigene Flagge, Farbfeld 1 aktiv
  D.run('flagModal292()');
  assert.equal(D.run('flagSlot33'), 0);
  html = D.run("document.querySelector('#dialogs').innerHTML");
  assert.match(html, /unten/);
}

console.log('PASS: Grafik Version 33 – Porträtmaler, Hintergründe, Porträtstil, Flaggen-Designer.');
