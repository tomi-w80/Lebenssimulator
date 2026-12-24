// Version 34, Etappe 4: Gezeichnete Symbole, Klänge, Musik nach Epoche und Spielbalance
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

// Nachgebautes WebAudio: zählt Töne (Oszillatoren) und ihre Frequenzen
function fakeAudio(ctx) {
  const log = (ctx.__tones = []);
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  ctx.AudioContext = class {
    constructor() {
      this.currentTime = 0;
      this.state = 'running';
      this.destination = {};
    }
    createGain() {
      return { gain: param(), connect() {}, disconnect() {} };
    }
    createOscillator() {
      const o = { type: 'sine', frequency: param(), connect() {}, start() {}, stop() {} };
      log.push(o);
      return o;
    }
  };
  ctx.__intervals = [];
  ctx.setInterval = (fn, ms) => (ctx.__intervals.push({ fn, ms }), ctx.__intervals.length);
  ctx.clearInterval = (id) => (ctx.__intervals[id - 1] = null);
}
const fresh = (audio = true) => {
  const D = device(new Map()),
    run = D.run;
  if (audio) fakeAudio(D.ctx);
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const life = (D, start) => D.run(start + ';ensureLife(s);s.event=null;s.eventQueue=[];forceClose();render()');
const NORMAL = "s=newLife({name:'Heute Test',country:'DE',city:'X',cash:5000,age:30,gender:'w'})";
const hist = (birth, estate, age = 0) =>
  `histCreating26={birth:${birth},estate:'${estate}',terr:'sachsen'};s=newLife({name:'Hans Test',country:'DE',city:'Dresden',cash:0,age:${age},gender:'m'});histCreating26=null`;
const dlg = (D) => D.run("document.querySelector('#dialogs').innerHTML");
const tones = (D) => D.ctx.__tones.length;

// --- 1. Gezeichnete Symbole ---
{
  const D = fresh();
  life(D, NORMAL);
  assert.equal(D.run('sym34()'), true, 'Symbole sind standardmäßig gezeichnet');
  const item = D.run("simpleItem('🏠','Zuhause','','x()')");
  assert.match(
    item,
    /<span class="simple-icon" aria-hidden="true"><svg class="sym34"/,
    'Menüpunkt mit Symbol',
  );
  assert.doesNotMatch(item, /🏠/);
  assert.match(D.run("simpleItem('🦄','Einhorn','','x()')"), /🦄/, 'Unbekanntes Emoji bleibt');
  assert.match(
    D.run("simpleItem('🏛️','Säulen','','x()')"),
    /svg class="sym34"/,
    'Variantenzeichen werden erkannt',
  );
  const nav = D.run('mobileNavHTML()');
  assert.ok((nav.match(/svg class="sym34"/g) || []).length >= 5, 'untere Leiste gezeichnet');
  assert.doesNotMatch(nav, /🏠|💰|🎯/);
  const head = D.run('headerPanel()');
  assert.match(head, /settings-trigger[^>]*><svg class="sym34 sym34-head"/, 'Einstellungen-Knopf gezeichnet');
  assert.match(head, /aria-label="Spielhilfe"><svg/, 'Hilfe-Knopf gezeichnet');
  // Jedes zugeordnete Emoji hat eine Zeichnung
  assert.equal(
    D.run('Object.values(EMOJI_ICON34).filter(n=>!ICONS34[n]).length'),
    0,
    'keine fehlende Zeichnung',
  );
  // Umschalten auf Emoji
  D.run('setSym34(false)');
  assert.match(D.run("simpleItem('🏠','Zuhause','','x()')"), /🏠/, 'Emoji-Einstellung');
  assert.match(D.run('mobileNavHTML()'), /🏠/);
  assert.match(D.run('headerPanel()'), /settings-trigger[^>]*>⚙/);
  D.run('setSym34(true)');
}

// --- 2. Klänge ---
{
  const D = fresh();
  life(D, NORMAL);
  assert.equal(D.run('soundOn34()'), true, 'Klänge standardmäßig an');
  assert.equal(D.run("sound34('wedding')"), true);
  assert.ok(tones(D) >= 12, 'Hochzeitsglocken: mehrere Töne mit Obertönen');
  for (const k of ['year', 'achievement', 'fanfare', 'birth', 'death', 'letter', 'coin']) {
    const n = tones(D);
    assert.equal(D.run(`sound34('${k}')`), true, k);
    assert.ok(tones(D) > n, 'Klang ' + k + ' erzeugt Töne');
  }
  assert.equal(D.run("sound34('gibtsnicht')"), false);
  // Jahreswechsel
  D.run('lastSound34=null;s.used={};yearAdvance(s);s.event=null;s.eventQueue=[];forceClose();render()');
  assert.ok(['year', 'letter'].includes(D.run('lastSound34')), 'Ton beim Jahreswechsel');
  // Ereignisse nach Bild
  D.run(
    "lastSound34=null;modal('Hochzeit','<p>Ihr habt geheiratet. Die Hochzeit war wunderschön.</p>',{locked:true});forceClose()",
  );
  assert.equal(D.run('lastSound34'), 'wedding', 'Glocken bei Hochzeit');
  D.run(
    "lastSound34=null;modal('Trauer','<p>Deine Mutter ist gestorben. Die Beerdigung findet statt.</p>',{locked:true});forceClose()",
  );
  assert.equal(D.run('lastSound34'), 'death', 'Trauerklang');
  D.run("lastSound34=null;modal('Info','<p>Nichts Besonderes.</p>');forceClose()");
  assert.equal(D.run('lastSound34'), null, 'normale Fenster bleiben still');
  // Ausschalten
  D.run('setSound34(false)');
  const n = tones(D);
  assert.equal(D.run("sound34('wedding')"), false);
  assert.equal(tones(D), n, 'ausgeschaltet: keine Töne');
}
// Ohne WebAudio (alte Browser): kein Fehler
{
  const D = fresh(false);
  life(D, NORMAL);
  assert.equal(D.run("sound34('wedding')"), false);
  assert.equal(D.run('startMusic34()'), false);
}

// --- 3. Musik ---
{
  const D = fresh();
  life(D, hist(1380, 'burgher', 20));
  assert.equal(D.run('musicStyle34()'), 'mittelalter');
  // Spieljahr = Geburtsjahr + Alter
  const style = (y) =>
    D.run(`(()=>{const a=s.age;s.age=${y}-1380;const r=musicStyle34();s.age=a;return r})()`);
  assert.equal(style(1650), 'barock');
  assert.equal(style(1850), 'romantik');
  assert.equal(style(1960), 'moderne');
  assert.equal(D.run('musicOn34()'), false, 'Musik standardmäßig aus');
  assert.equal(D.run('startMusic34()'), false, 'aus: startet nicht');
  D.run('setMusic34(true)');
  assert.ok(D.run('!!music34.timer'), 'Musik läuft');
  assert.equal(D.run('music34.style'), 'mittelalter');
  const n = tones(D);
  D.ctx.__intervals.filter(Boolean)[0].fn();
  assert.ok(tones(D) > n, 'jeder Takt spielt Töne');
  assert.equal(D.run('music34.bar'), 2);
  // Epochenwechsel: neuer Stil
  D.run('s.age=320;musicFollow34();s.age=20');
  assert.equal(D.run('music34.style'), 'barock', 'Stil folgt der Epoche');
  D.run('setMusic34(false)');
  assert.equal(D.run('music34.timer'), null, 'Musik aus');
  // Alle Stile spielen ohne Fehler
  for (const st of ['mittelalter', 'barock', 'romantik', 'moderne']) {
    const k = tones(D);
    D.run(`music34.style='${st}';music34.bus={connect(){}};playBar34()`);
    assert.ok(tones(D) > k, st);
  }
}

// --- 4. Einstellungen ---
{
  const D = fresh();
  life(D, NORMAL);
  D.run('settingsModal()');
  const h = dlg(D);
  assert.match(h, /Klänge, Musik und Symbole/);
  assert.match(h, /setSound34\(false\)/);
  assert.match(h, /setMusic34\(true\)/);
  assert.match(h, /setSym34\(false\)/);
  assert.equal((h.match(/prefs34"/g) || []).length, 1, 'nur einmal');
  D.run('setMusic34(true);prefsRefresh34()');
  assert.equal(D.storage.get('lebensmanager-musik'), 'an');
  assert.match(dlg(D), /✓ An/);
}

// --- 5. Spielbalance ---
{
  // Familienvermögen passt zum Stand
  const avg = (estate) => {
    let sum = 0;
    for (let i = 0; i < 6; i++) {
      const D = fresh(false);
      life(D, hist(1680, estate));
      assert.equal(D.run('s.balance34'), estate, 'Ausgleich angewandt: ' + estate);
      sum += D.run(
        "s.family.filter(p=>['mother','father','gmom','gdad'].includes(p.role)).reduce((a,p)=>a+p.wealth,0)/price(s,1000)",
      );
    }
    return sum / 6;
  };
  const peasant = avg('peasant'),
    burgher = avg('burgher'),
    gentry = avg('gentry');
  assert.ok(
    peasant < burgher && burgher < gentry,
    'Bauer < Bürger < Landadel: ' + [peasant, burgher, gentry].map(Math.round),
  );
  assert.ok(gentry > 5 * peasant, 'Landadel deutlich reicher als Bauern');
  // Normales Leben bleibt unverändert
  const N = fresh(false);
  life(N, NORMAL);
  assert.equal(N.run('s.balance34 || null'), null);
  // Alte Spielstände werden nicht nachträglich verändert
  const O = fresh(false);
  life(O, hist(1680, 'peasant'));
  const w = O.run('s.family[0].wealth');
  O.run('estateBalance34(s,"peasant")');
  assert.equal(O.run('s.family[0].wealth'), w, 'nur einmal');

  // Ohne Arbeit wird man nicht reicher
  const B = fresh(false);
  life(B, hist(1480, 'peasant', 30));
  B.run(
    "s.family.forEach(p=>{if(['mother','father'].includes(p.role))p.alive=false});s.job=null;s.housing='Elternhaus';s.study=null;s.parttime=null",
  );
  B.run(
    'globalThis.EA=[];const e0=earn;earn=function(l,a,w){EA.push([w,a]);return e0.apply(this,arguments)}',
  );
  B.run('s.used={};yearAdvance(s)');
  const help = B.run('JSON.stringify(EA.find(([w])=>/Gemeinde|Basisunterstützung/.test(w)))');
  assert.match(help, /Hilfe von Verwandten und Gemeinde/, 'vor 1883 keine Basisunterstützung');
  assert.ok(
    Math.abs(JSON.parse(help)[1] - B.run('price(s,3400*0.75)')) < 0.02,
    'deckt nur einen Teil der Lebenskosten',
  );
  const M = fresh(false);
  life(M, NORMAL);
  M.run(
    "s.family.forEach(p=>{if(['mother','father'].includes(p.role))p.alive=false});s.job=null;s.company=null;s.housing='Elternhaus';s.study=null;s.parttime=null",
  );
  M.run(
    'globalThis.EA=[];const e0=earn;earn=function(l,a,w){EA.push([w,a]);return e0.apply(this,arguments)}',
  );
  M.run('s.used={};yearAdvance(s)');
  assert.ok(
    M.run("EA.some(([w,a])=>w==='Basisunterstützung im Spiel'&&Math.abs(a-price(s,3400))<0.02)"),
    'heute: Unterstützung in Höhe der Lebenskosten im Elternhaus',
  );
}

console.log('PASS: Version 34 Etappe 4 – Symbole, Klänge, Musik und Spielbalance.');
