// Version 27 · Etappe 2: Geschichten im Abenteuermodus – Weggefährten mit Charakter, Rivale, Intrigen,
// Ereignisketten mit späten Folgen. Der Normalmodus bleibt unberührt.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = (storage) => {
  const D = device(storage),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const start = (id, storage) => {
  const D = dev(storage);
  assert.ok(D.run(`advStart27('${id}','Jakob','','m')`), id + ' startet');
  D.run('render();s.event=null;s.eventQueue=[];forceClose();globalThis.__rnd=Math.random');
  return D;
};
// Zufall festlegen (nur in diesem Gerät) und wieder zurücksetzen
const luck = (D, v) => D.run(v === null ? 'Math.random=__rnd' : `Math.random=()=>${v}`);
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.02, msg + ': ' + a + ' ≠ ' + b);
const clear = (D) => D.run('s.event=null;s.eventQueue=[]');
const ev = (D) => J(D, 's.event');
const answer = (D, label) => {
  const e = ev(D);
  assert.ok(e && e.kind === 'adv28', 'Geschichte erwartet, gefunden: ' + JSON.stringify(e?.title));
  const i = e.opts.findIndex((o) => o.label.startsWith(label));
  assert.ok(i >= 0, 'Antwort "' + label + '" in ' + e.title + ': ' + e.opts.map((o) => o.label).join(' | '));
  D.run(`resolveEvent(${i})`);
  return e;
};
const show = (D, k) => D.run(`s.event=null;s.eventQueue=[];advQueue28(s, ADV_STARTS28.${k}(s))`);

// --- 1. Normalmodus: keine Geschichten, keine Figuren ---
{
  const D = dev();
  D.run("s=newLife({name:'Lea Normal',country:'DE',city:'Berlin',cash:0,age:18,gender:'w'});render()");
  for (let i = 0; i < 25; i++) {
    D.run('yearAdvance(s)');
    assert.ok(
      !J(D, '[s.event,...(s.eventQueue||[])]').some((e) => e && e.kind === 'adv28'),
      'keine Abenteuer-Geschichte im Normalmodus',
    );
    clear(D);
  }
  assert.equal(D.run('s.adv27'), undefined);
}

// --- 2. Figuren: ein Freund mit Charakter und ein Rivale mit Namen ---
for (const id of ['bauer', 'fuerst', 'hanse', 'krieg', 'million']) {
  const D = start(id);
  D.run('advCastInit28(s)');
  luck(D, 0.99); // keine Ereignisse im ersten Jahr
  D.run('yearAdvance(s)');
  luck(D, null);
  clear(D);
  const cast = J(D, 's.adv27.story.cast');
  const f = cast.find((c) => c.k === 'friend'),
    r = cast.find((c) => c.k === 'rival');
  assert.ok(f && r, id + ': Freund und Rivale');
  assert.ok(['treu', 'klug', 'ehrgeizig', 'leichtsinnig'].includes(f.trait), id + ' Charakter');
  assert.ok(['gerissen', 'skrupellos', 'stolz'].includes(r.trait), id + ' Rivalen-Charakter');
  const last = (n) => n.split(' ').pop();
  assert.notEqual(last(f.name), last(D.run('s.name')), id + ': anderer Familienname als du');
  assert.notEqual(last(f.name), last(r.name), id + ': Freund und Rivale verschieden');
  assert.ok(r.role && f.role, id + ': Rollen');
  // Die Übersicht zeigt beide
  D.run('advModal27()');
  const html = D.dialog();
  assert.ok(html.includes('Weggefährten und Rivalen') && html.includes(f.name) && html.includes(r.name), id);
  D.run('forceClose()');
}

// --- 3. Ein Fremder an der Tür: Jahre später kommt die Güte zurück ---
{
  const D = start('hanse');
  D.run('advCastInit28(s)');
  show(D, 'fremder');
  const cash0 = D.run('s.cash');
  answer(D, 'Aufnehmen');
  assert.ok(D.run('s.cash') < cash0, 'Aufnehmen kostet etwas');
  const ch = J(D, 's.adv27.story.chains.find(c=>c.k==="fremder2")');
  assert.ok(ch && ch.due > D.run('eraYear(s)') + 7, 'Fortsetzung erst Jahre später');
  // Fällig machen, Zufall günstig
  D.run('s.adv27.story.chains.find(c=>c.k==="fremder2").due=eraYear(s)+1');
  luck(D, 0.01);
  D.run('s.adv27.story.cast.filter(c=>c.k==="rival").forEach(c=>c.truce=true)');
  D.run('yearAdvance(s)');
  luck(D, null);
  // Die Fortsetzung steht vorne in der Warteschlange
  const e = ev(D);
  assert.equal(e.title, 'Ein Wiedersehen');
  const c1 = D.run('s.cash');
  answer(D, 'Ein Geschenk');
  assert.ok(D.run('s.cash') > c1, 'Geschenk bringt Geld');
  assert.ok(!J(D, 's.adv27.story.chains').some((c) => c.k === 'fremder2'), 'Kette erledigt');
}
// ... oder es war ein Dieb – erst die Antwort kostet das Geld
{
  const D = start('hanse');
  D.run('advCastInit28(s);s.cash=advMoney27(s,40000)');
  D.run('s.adv27.story.chains.push({k:"fremder2",due:eraYear(s),d:{how:"arbeit"}})');
  luck(D, 0.99);
  D.run('advQueue28(s, ADV_FOLLOW28.fremder2(s,{how:"arbeit"}))');
  luck(D, null);
  const before = D.run('s.cash'),
    e = ev(D);
  assert.equal(e.title, 'Bestohlen!');
  assert.equal(D.run('s.cash'), before, 'Geld verschwindet erst mit der Antwort');
  answer(D, 'Es dabei');
  near(D.run('s.cash'), before - e.d.lost, 'Diebstahl abgezogen');
}

// --- 4. Darlehen an einen Freund: Charakter entscheidet ---
{
  const D = start('hanse');
  D.run('advCastInit28(s);s.cash=advMoney27(s,80000)');
  D.run('const f=s.adv27.story.cast.find(c=>c.k==="friend");f.trait="klug";f.rel=60');
  show(D, 'darlehen');
  const e = ev(D),
    cost = D.run(`advMoney27(s, ${e.opts[0].cost})`),
    c0 = D.run('s.cash');
  answer(D, 'Das Geld leihen');
  near(D.run('s.cash'), c0 - cost, 'Darlehen ausgezahlt');
  const ch = J(D, 's.adv27.story.chains.find(c=>c.k==="darlehen2")');
  assert.ok(ch && Math.abs(ch.d.amt - cost) < 0.02, 'Rückzahlung vorgemerkt');
  luck(D, 0.01);
  D.run('advQueue28(s, ADV_FOLLOW28.darlehen2(s, s.adv27.story.chains.find(c=>c.k==="darlehen2").d))');
  luck(D, null);
  const c1 = D.run('s.cash');
  assert.match(ev(D).title, /zahlt zurück/);
  answer(D, 'Schön');
  near(D.run('s.cash'), c1 + cost * 1.5, 'kluger Freund zahlt mit Zinsen zurück');
  // Leichtsinniger Freund kann nicht zahlen – erlassen stärkt die Freundschaft
  D.run('s.adv27.story.cast.find(c=>c.k==="friend").trait="leichtsinnig"');
  luck(D, 0.99);
  D.run(
    'advQueue28(s, ADV_FOLLOW28.darlehen2(s, {c:s.adv27.story.cast.find(c=>c.k==="friend").id, amt:1000}))',
  );
  luck(D, null);
  const rel = D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel'),
    rep = D.run('s.adv27.rep');
  answer(D, 'Die Schuld erlassen');
  assert.equal(D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel'), Math.min(100, rel + 20));
  assert.equal(D.run('s.adv27.rep'), Math.min(100, rep + 2));
  // Ablehnen kränkt
  show(D, 'darlehen');
  const rel2 = D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel');
  answer(D, 'Ablehnen');
  assert.equal(D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel'), Math.max(0, rel2 - 15));
}

// --- 5. Intrigen: Warnung durch Freunde, Schaden je Szenario ---
{
  const D = start('bauer');
  D.run('advCastInit28(s);s.adv27.rep=40');
  D.run('const f=s.adv27.story.cast.find(c=>c.k==="friend");f.trait="treu";f.rel=80');
  D.run('advQueue28(s, advIntrigue28(s))');
  let e = ev(D);
  assert.ok(e.text.includes('gewarnt'), 'treuer Freund warnt');
  assert.ok(e.opts[0].label.startsWith('Mit '), 'Vorbeugen mit dem Freund');
  answer(D, 'Ignorieren');
  const rep = D.run('s.adv27.rep');
  assert.ok(rep < 40 && rep >= 34, 'Ignorieren kostet Ansehen: ' + rep);
  // Ohne guten Freund keine Warnung
  D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel=30');
  D.run('advQueue28(s, advIntrigue28(s))');
  e = ev(D);
  assert.ok(!e.text.includes('gewarnt') && !e.opts[0].label.startsWith('Mit '));
  clear(D);
}
{
  // Am Fürstenhof: Hofintrige trifft die Zufriedenheit im Land
  const D = start('fuerst');
  D.run('advCastInit28(s)');
  D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel=20');
  const sat = D.run('advState27(s).sat');
  D.run('advQueue28(s, advIntrigue28(s))');
  assert.equal(ev(D).title, 'Intrige am Hof');
  assert.match(ev(D).text, /^Hofintrige/);
  answer(D, 'Ignorieren');
  assert.ok(D.run('advState27(s).sat') < sat, 'Zufriedenheit sinkt');
  // Häufigkeit: bei hohem Ansehen selten, bei mächtigem Rivalen öfter
  const rate = (power, rep) => {
    let n = 0;
    for (let i = 0; i < 400; i++) {
      D.run(
        `const r=s.adv27.story.cast.find(c=>c.k==='rival');Object.assign(r,{alive:true,fallen:false,age:40,power:${power},truce:false,trait:'stolz'});s.adv27.story.cast=s.adv27.story.cast.filter(c=>c===r||c.k==='friend');s.adv27.rep=${rep};s.adv27.story.chains=[];s.adv27.story.seen={fremder:1,darlehen:1,geheimnis:1,schuetzling:1,unglueck:1};s.adv27.story.cast.filter(c=>c.k==='friend').forEach(c=>c.alive=false);s.event=null;s.eventQueue=[];advStoryYear28(s, eraYear(s))`,
      );
      if (D.run('s.event?.title==="Intrige am Hof"')) n++;
    }
    return n / 400;
  };
  const hi = rate(85, 0),
    lo = rate(30, 80);
  assert.ok(hi > 0.17 && hi < 0.33, 'mächtiger Rivale intrigiert öfter: ' + hi);
  assert.ok(lo < 0.09, 'bei hohem Ansehen selten: ' + lo);
}

// --- 6. Rivale: Beweise, Bloßstellung, Nachfolger; Versöhnung ---
{
  const D = start('hanse');
  D.run('advCastInit28(s);s.cash=advMoney27(s,90000)');
  const name = D.run('advRival28(s).name');
  D.run('advProof28()');
  const p1 = D.run('advRival28(s).proof');
  assert.ok(p1 >= 15 && p1 <= 30);
  D.run('advProof28()');
  assert.equal(D.run('advRival28(s).proof'), p1, 'Beweise nur einmal im Jahr');
  D.run('advExpose28()');
  assert.ok(D.run('!!advRival28(s)'), 'ohne volle Beweise keine Bloßstellung');
  D.run('advRival28(s).proof=100;s.adv27.rep=20');
  D.run('advModal27()');
  assert.ok(D.dialog().includes('Bloßstellen'));
  D.run('forceClose();advExpose28()');
  assert.equal(D.run('advRival28(s)'), undefined, 'Rivale gestürzt');
  assert.equal(D.run('s.adv27.rep'), 30, 'Ansehen +10');
  assert.ok(J(D, 's.log').some((x) => x.text.includes(name) && x.text.includes('Einfluss')));
  const ch = J(D, 's.adv27.story.chains.find(c=>c.k==="neuerRivale")');
  assert.ok(ch, 'ein neuer Rivale wird kommen');
  D.run('advQueue28(s, ADV_FOLLOW28.neuerRivale(s,{}))');
  assert.equal(ev(D).title, 'Ein neuer Rivale');
  assert.ok(D.run('!!advRival28(s)') && D.run('advRival28(s).name') !== name);
  answer(D, 'Wachsam');
  // Versöhnung: ein stolzer Rivale lässt sich eher versöhnen; danach keine Intrigen mehr
  D.run('advRival28(s).trait="stolz";s.used={}');
  luck(D, 0.01);
  D.run('advPeace28()');
  luck(D, null);
  assert.ok(D.run('advRival28(s).truce'), 'versöhnt');
  for (let i = 0; i < 40; i++) {
    D.run('s.event=null;s.eventQueue=[];advStoryYear28(s, eraYear(s))');
    assert.ok(!D.run('/Intrige/.test(s.event?.title||"")'), 'keine Intrige nach Versöhnung');
  }
  clear(D);
}

// --- 7. Geheimnis des Rivalen ---
{
  const D = start('million');
  D.run('advCastInit28(s);s.cash=advMoney27(s,10000);s.adv27.rep=0');
  show(D, 'geheimnis');
  assert.match(ev(D).text, /Bilanzen/);
  luck(D, 0.99);
  answer(D, 'Sofort');
  luck(D, null);
  assert.ok(D.run('!!advRival28(s)'), 'ohne Beweise gescheitert');
  assert.equal(D.run('s.adv27.rep'), 0);
  show(D, 'geheimnis');
  luck(D, 0.01);
  answer(D, 'Sofort');
  luck(D, null);
  assert.ok(!D.run('!!advRival28(s)'), 'mit Glück gestürzt');
}

// --- 8. Freunde mit Charakter ---
{
  const D = start('hanse');
  D.run('advCastInit28(s);s.cash=advMoney27(s,50000);s.adv27.st.cap=advMoney27(s,20000)');
  const set = (t) => D.run(`const f=s.adv27.story.cast.find(c=>c.k==="friend");f.trait="${t}";f.rel=60`);
  set('ehrgeizig');
  show(D, 'freund');
  assert.match(ev(D).title, /Teilhaber/);
  const cap = D.run('s.adv27.st.cap');
  answer(D, 'Einverstanden');
  assert.ok(D.run('s.adv27.st.cap') > cap, 'mehr Kapital');
  assert.ok(
    J(D, 's.adv27.story.chains').some((c) => c.k === 'teilhaber2'),
    'Folgen später',
  );
  set('leichtsinnig');
  show(D, 'freund');
  assert.match(ev(D).title, /Fest/);
  const happy = D.run('s.happy');
  answer(D, 'Mitfeiern');
  assert.ok(D.run('s.happy') >= Math.min(100, happy + 8) - 0);
  set('klug');
  show(D, 'freund');
  assert.match(ev(D).title, /Rat/);
  answer(D, 'Gut zuhören');
  assert.ok(D.run('s.adv27.st.tip28'), 'Rat gemerkt');
  D.run('s.used={}');
  const c0 = D.run('s.cash');
  luck(D, 0.9);
  D.run('advVenture27("bergen",0.3)');
  luck(D, null);
  assert.ok(!D.run('s.adv27.st.tip28'), 'Rat verbraucht');
  assert.ok(D.run('s.cash') !== c0);
  set('treu');
  show(D, 'freund');
  assert.match(ev(D).title, /steht dir bei/);
  answer(D, 'Dankbar');
  // Zeit verbringen: einmal im Jahr
  const f = J(D, 's.adv27.story.cast.find(c=>c.k==="friend")');
  D.run(`advMeet28('${f.id}')`);
  D.run(`advMeet28('${f.id}')`);
  assert.equal(D.run('s.adv27.story.cast.find(c=>c.k==="friend").rel'), Math.min(100, f.rel + 8));
  D.run('forceClose()');
}

// --- 9. Schützling und Hilfe nach einem Unglück kehren Jahre später zurück ---
{
  const D = start('bauer');
  D.run('advCastInit28(s);s.cash=advMoney27(s,30000)');
  show(D, 'schuetzling');
  answer(D, 'Ausbildung bezahlen');
  const d = J(D, 's.adv27.story.chains.find(c=>c.k==="schuetzling2").d');
  D.run(`advQueue28(s, ADV_FOLLOW28.schuetzling2(s, ${JSON.stringify(d)}))`);
  const n0 = D.run('s.adv27.story.cast.length'),
    rep = D.run('s.adv27.rep');
  answer(D, 'Willkommen');
  assert.equal(D.run('s.adv27.story.cast.length'), n0 + 1, 'Schützling wird Weggefährte');
  assert.equal(D.run('s.adv27.rep'), rep + 5);
  show(D, 'unglueck');
  answer(D, 'Großzügig');
  D.run('advQueue28(s, ADV_FOLLOW28.dank2(s, {big:true}))');
  const cash = D.run('s.cash');
  answer(D, 'Gerührt');
  assert.ok(D.run('s.cash') > cash, 'Dank der Nachbarschaft');
}

// --- 10. Darstellung: Kosten, nicht leistbare Antworten gesperrt ---
{
  const D = start('bauer');
  D.run('advCastInit28(s);s.cash=0');
  show(D, 'unglueck');
  D.run('eventModal()');
  const html = D.dialog();
  assert.ok(html.includes('Abenteuer · Geschichte') && html.includes('adv28-opt'));
  assert.ok(html.includes('Nicht genug Geld'));
  assert.match(html, /<button class="option adv28-opt" onclick="resolveEvent\(0\)" disabled/);
  D.run('resolveEvent(0)');
  assert.equal(ev(D).title, 'Ein Unglück in der Nachbarschaft', 'gesperrte Antwort wirkt nicht');
  answer(D, 'Dich heraushalten');
  assert.equal(D.run('s.event'), null);
}

// --- 11. "Wenige Ereignisse" verschluckt keine Geschichten ---
{
  const D = start('hanse');
  D.run('advCastInit28(s);preferences.events="few";ageLastClick=0');
  D.run('s.adv27.story.chains.push({k:"dank2",due:eraYear(s)+1,d:{}})');
  D.run('advanceYearNow()');
  const all = J(D, '[s.event,...(s.eventQueue||[])].filter(Boolean).map(e=>e.title)');
  assert.ok(all.includes('Man vergisst es dir nicht'), 'Geschichte bleibt: ' + all.join(' | '));
  D.run('preferences.events="many"');
}

// --- 12. Speichern und Laden, Ende des Abenteuers ---
{
  const store = new Map(),
    D = start('hanse', store);
  D.run('advCastInit28(s);s.adv27.story.chains.push({k:"dank2",due:eraYear(s)+3,d:{}});save()');
  const D2 = dev(store);
  D2.run('render()');
  assert.equal(D2.run('s.adv27.story.cast.length'), 2, 'Figuren gespeichert');
  assert.ok(
    J(D2, 's.adv27.story.chains').some((c) => c.k === 'dank2'),
    'Ketten gespeichert',
  );
  // Nach dem Ende des Abenteuers keine Geschichten mehr
  D2.run('s.adv27.end={stars:1,y:eraYear(s),why:"win"};s.adv27.showEnd=false');
  for (let i = 0; i < 20; i++) {
    D2.run('s.event=null;s.eventQueue=[];if(s.alive)yearAdvance(s)');
    assert.ok(!J(D2, '[s.event,...(s.eventQueue||[])]').some((e) => e && e.kind === 'adv28'));
  }
}

// --- 13. Langer Lauf: alle Szenarien, zufällige Antworten, keine Fehler ---
for (const id of ['bauer', 'fuerst', 'hanse', 'krieg', 'million']) {
  const D = start(id);
  let stories = 0;
  const titles = [];
  for (let y = 0; y < 45 && D.run('s.alive && !s.adv27.end'); y++) {
    D.run('yearAdvance(s)');
    for (let n = 0; n < 12 && D.run('!!s.event'); n++) {
      if (D.run('s.event.kind==="adv28"')) {
        stories++;
        titles.push(D.run('s.event.title'));
        D.run('eventModal()');
        D.run(
          'const ok=s.event.opts.map((o,i)=>[o,i]).filter(([o])=>advCostOk28(s,o));resolveEvent(ok.length?ok[Math.floor(Math.random()*ok.length)][1]:s.event.opts.length-1)',
        );
      } else D.run('s.event=s.eventQueue.shift()||null');
    }
    clear(D);
    D.run('forceClose()');
  }
  assert.ok(stories >= 3, id + ': Geschichten im Lauf: ' + stories);
  for (const t of ['Ein Fremder an der Tür', 'Ein Talent fällt dir auf', 'Ein Unglück in der Nachbarschaft'])
    assert.ok(titles.filter((x) => x === t).length <= 1, id + ': nur einmal pro Abenteuer: ' + t);
  const st = J(D, 's.adv27.story');
  for (const c of st.cast) {
    if (c.k === 'friend') assert.ok(c.rel >= 0 && c.rel <= 100);
    else assert.ok(c.power >= 0 && c.power <= 100 && c.proof >= 0 && c.proof <= 100);
  }
  assert.ok(Number.isFinite(D.run('s.cash')), id + ': Geld bleibt eine Zahl');
}

console.log('Abenteuer-Geschichten: alle Prüfungen bestanden');
