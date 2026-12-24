// Version 34, Etappe 3: Private Universität, Bauwerke als Erbe, Hofjagd, Turnier ausrichten, Ahnengalerie
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const fresh = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (c) => run('{' + c + '\n}');
  return D;
};
const ruler = (age = 38, birth = 1665) => {
  const D = fresh();
  D.run(
    `histCreating26={birth:${birth},estate:'ruler',terr:'wernigerode',house:'Stolberg'};s=newLife({name:'Moritz von Germanien',country:'DE',city:'W',cash:0,age:${age},gender:'m'});histCreating26=null;ensureLife(s);s.event=null;s.eventQueue=[];forceClose();s.cash=price(s,3000000);main30(s).tr=1e7;`,
  );
  return D;
};
const normal = () => {
  const D = fresh();
  D.run(
    "s=newLife({name:'Heute Test',country:'DE',city:'X',cash:5000,age:40,gender:'w'});ensureLife(s);forceClose();s.cash=2e6",
  );
  return D;
};
const dlg = (D) => D.run("document.querySelector('#dialogs').innerHTML");
const year = (D, n = 1) =>
  D.run(`for(let i=0;i<${n}&&s.alive;i++){s.used={};yearAdvance(s);s.event=null;s.eventQueue=[]}`);
const kid = (D, id, age, edu) =>
  D.run(
    `s.family.push({id:'${id}',name:'Kind ${id} von Germanien',role:'child',gender:'${age % 2 ? 'm' : 'w'}',age:${age},alive:true,education23:${edu}})`,
  );
const edu = (D, id) => D.run(`s.family.find(p=>p.id==='${id}').education23`);

// --- Private Universität ---
{
  const D = ruler();
  kid(D, 'a', 8, 50);
  kid(D, 'b', 12, 50);
  kid(D, 'c', 20, 60);
  assert.equal(D.run('acadName34(s)'), 'Hofuniversität');
  assert.match(D.run('eduGroup28()'), /Hofuniversität bauen/);
  // vor dem Bau kein Bildungsweg „eigene Universität“
  assert.equal(
    D.run("EDU28.filter(e=>eduOpen28(s,s.family.find(p=>p.id==='a'),e)).some(e=>e.id==='akad34')"),
    false,
  );
  const cash = D.run('s.cash'),
    cost = D.run('price(s,ACAD_BUILD34)');
  D.run('acadBuild34()');
  assert.ok(Math.abs(D.run('s.cash') - (cash - cost)) < 1, 'Baukosten bezahlt');
  assert.equal(D.run('acad34(s).lv'), 1);
  assert.ok(D.run('s.hist26.acad34'), 'im historischen Modus im Haus gespeichert');
  // Kinder im Schulalter sind gleich angemeldet, die erwachsene Tochter nicht
  assert.equal(D.run("s.family.find(p=>p.id==='a').edu28.id"), 'akad34');
  assert.equal(D.run("s.family.find(p=>p.id==='c').acad34||0"), 0);
  assert.ok(D.run("EDU28.filter(e=>eduOpen28(s,s.family.find(p=>p.id==='a'),e)).some(e=>e.id==='akad34')"));
  // Mehr Lehrkräfte: mehr Bildung, mehr Kosten
  D.run('acadLevelSet34(3)');
  assert.equal(D.run('acadGain34(s)'), 8);
  D.run("acadEnroll34('c',true)");
  D.run('globalThis.SP34=[];const sp0=spend;spend=function(l,a,r){SP34.push([r,a]);return sp0.apply(this,arguments)}');
  const a0 = edu(D, 'a'),
    c0 = edu(D, 'c'),
    cash1 = D.run('s.cash'),
    pay = D.run('acadPay34(s)');
  year(D);
  assert.ok(edu(D, 'a') >= a0 + 8, 'Kind lernt +8 im Jahr: ' + a0 + ' → ' + edu(D, 'a'));
  assert.equal(edu(D, 'c'), c0 + 4, 'Erwachsene studieren mit halber Wirkung weiter');
  assert.ok(D.run(`SP34.some(([r,a])=>/Lehrkräfte/.test(r)&&a>=${pay}*0.9)`), "Lehrkräfte bezahlt");
  // Zu wenig Geld: Lehrkräfte werden weniger, bei 0 ruht die Universität
  D.run('s.cash=0;acadYear34(s)');
  assert.equal(D.run('acad34(s).lv'), 2);
  D.run('acadLevelSet34(0)');
  assert.equal(D.run("s.family.find(p=>p.id==='a').edu28"), null, 'ruhende Universität: Kinder abgemeldet');
  // Fenster
  D.run('acadLevelSet34(1)');
  D.run('acadModal34()');
  assert.match(dlg(D), /acad34-svg/);
  assert.match(dlg(D), /Hier lernen lassen|studiert hier/);
  // 18 geworden: studiert an der eigenen Universität weiter
  D.run("acadEnroll34('b',true);s.family.find(p=>p.id==='b').age=17");
  D.run('s.cash=1e9');
  year(D);
  assert.ok(D.run("s.family.find(p=>p.id==='b').acad34>0"), 'mit 18 Studium an der eigenen Universität');
  // Universität bleibt über Generationen (reist im Haus mit)
  D.run(
    "var heir=person(s,'child','m',20,'Erbe von Germanien');heir.id='heir';s.family.push(heir);s.alive=false;continueChild('heir')",
  );
  assert.ok(D.run('!!acad34(s)'), 'nächste Generation besitzt die Universität');
}
// Normaler Modus
{
  const D = normal();
  assert.equal(D.run('acadName34(s)'), 'Private Universität');
  D.run('acadBuild34()');
  assert.ok(D.run('!!s.acad34'));
  D.run(
    "var h=person(s,'child','m',20,'Erbe Test');h.id='h';s.family.push(h);s.alive=false;continueChild('h')",
  );
  assert.ok(D.run('!!s.acad34'), 'normaler Modus: Universität wird vererbt');
  // Zu jung oder zu arm
  const Y = normal();
  Y.run('s.age=22');
  assert.match(Y.run('acadLock34(s)'), /25/);
  Y.run('s.age=30;s.cash=0');
  assert.match(Y.run('acadLock34(s)'), /Baukosten/);
}

// --- Bauwerke als Erbe ---
{
  const D = ruler();
  kid(D, 'k', 10, 50);
  D.run("legacyStart34('denkmal');legacyStart34('dom')");
  assert.equal(D.run('legacies34(s).length'), 2);
  D.run("legacyStart34('palast')");
  assert.equal(D.run('legacies34(s).length'), 2, 'höchstens zwei Baustellen');
  const tr = D.run('main30(s).tr'),
    c = D.run("legacyCost34(s,legacyOf34('denkmal'))+legacyCost34(s,legacyOf34('dom'))");
  D.run('legacyYear34(s)');
  assert.ok(Math.abs(D.run('main30(s).tr') - (tr - c)) <= 1, 'Bau kostet jedes Jahr aus der Staatskasse');
  year(D, 2);
  assert.ok(D.run("legacies34(s).find(b=>b.k==='denkmal').done"), 'Denkmal nach 3 Jahren fertig');
  assert.ok(
    D.run('s.hist26.chron.some(e=>/Denkmal.*vollendet/.test(e.t))'),
    'in der Chronik',
  );
  // Leere Kasse: Bau ruht
  // (direkt der Bauschritt – im Jahreswechsel kämen vorher die Einnahmen in die Kasse)
  D.run('main30(s).tr=0');
  const paid = D.run("legacies34(s).find(b=>b.k==='dom').paid");
  D.run('legacyYear34(s)');
  assert.equal(D.run("legacies34(s).find(b=>b.k==='dom').paid"), paid);
  assert.equal(D.run("legacies34(s).find(b=>b.k==='dom').stop"), 1);
  // Fertige Universität und Bibliothek: Kinder lernen mehr
  D.run(
    "main30(s).tr=1e9;legacies34(s).push({k:'uni',n:'Landesuniversität',done:1700,by:'X',yrs:8,paid:8},{k:'bibliothek',n:'Hofbibliothek',done:1700,by:'X',yrs:5,paid:5})",
  );
  const e0 = edu(D, 'k');
  D.run('legacyYear34(s)');
  assert.equal(edu(D, 'k'), e0 + 2);
  // Fenster und Bilder
  D.run('legacyModal34()');
  assert.match(dlg(D), /legacy34-svg/);
  assert.match(dlg(D), /legacy34-bar/);
  assert.match(D.run("legacySVG34('dom',0.5)"), /<line/, 'Baugerüst');
  assert.doesNotMatch(D.run("legacySVG34('dom',1)"), /<line/);
  // Bauwerke reisen mit dem Haus in die nächste Generation
  D.run(
    "var heir=person(s,'child','m',20,'Erbe von Germanien');heir.id='heir';s.family.push(heir);s.alive=false;continueChild('heir')",
  );
  assert.ok(D.run("legacies34(s).some(b=>b.k==='denkmal'&&b.done)"));
  // Normaler Modus: keine Bauwerke
  assert.equal(normal().run('legacies34(s).length'), 0);
}

// --- Hofjagd ---
{
  const D = ruler();
  assert.equal(D.run('huntLock34()'), '');
  const cash = D.run('s.cash');
  D.run('hunt34()');
  assert.ok(D.run('s.cash') < cash, 'Jagd kostet');
  assert.match(dlg(D), /Hofjagd/);
  assert.match(dlg(D), /eventart34-jagd/, 'eigenes Jagdbild');
  D.run('m29Pick(0)');
  D.run('m29Pick(1)');
  D.run('m29Pick(1)');
  assert.ok(D.run('MOMENT29.cur.done'), 'nach drei Runden fertig');
  assert.match(D.run('MOMENT29.cur.result'), /Strecke/);
  const g = D.run('MOMENT29.cur.guest&&MOMENT29.cur.guest.tid');
  if (g) assert.ok(D.run('MOMENT29.cur.relGain') >= 10, 'Gast bevorzugt und beschenkt: Beziehung steigt');
  D.run('m29Close()');
  assert.match(D.run('huntLock34()'), /schon/, 'einmal im Jahr');
  assert.match(normal().run('huntLock34()'), /historischen/);
}

// --- Turnier ausrichten ---
{
  const D = ruler();
  assert.equal(D.run('hostName34(s)'), 'Karussell und Ringstechen');
  const tr = D.run('main30(s).tr'),
    sat = D.run('main30(s).sat');
  D.run('hostModal34()');
  assert.match(dlg(D), /Prachtturnier/);
  D.run("hostRun34('pracht')");
  assert.ok(D.run('main30(s).tr') < tr);
  assert.equal(D.run('main30(s).sat'), Math.min(100, sat + 4));
  assert.match(D.run('hostLock34(s)'), /schon/);
  assert.match(dlg(D), /Selbst antreten/);
  const E = fresh();
  E.run(
    "histCreating26={birth:1400,estate:'ruler',terr:'wernigerode',house:'Stolberg'};s=newLife({name:'Ritter',country:'DE',city:'W',cash:0,age:38,gender:'m'});histCreating26=null;ensureLife(s);forceClose()",
  );
  assert.equal(E.run('hostName34(s)'), 'Ritterturnier');
}

// --- Ahnengalerie ---
{
  const D = ruler(60, 1640);
  assert.equal(D.run('galleryHtml34(s)'), '', 'erste Generation: keine Galerie');
  D.run(
    "var heir=person(s,'child','m',25,'Friedrich von Germanien');heir.id='heir';s.family.push(heir);s.alive=false;continueChild('heir')",
  );
  const h = D.run('galleryHtml34(s)');
  assert.equal((h.match(/gallery34-frame/g) || []).length, 2);
  assert.match(h, /Moritz von Germanien/);
  assert.match(h, /1640–1700/, 'Lebensdaten des Vorfahren');
  assert.match(h, /gallery34-frame ruler/);
  D.run('galleryModal30()');
  assert.match(dlg(D), /gallery34-wall/, 'vorhandene Ahnengalerie zeigt Gemälde');
  assert.equal((dlg(D).match(/<h2>🖼️ Ahnengalerie<\/h2>/g) || []).length, 1, 'keine doppelte Überschrift');
  D.run('go("family","tree")');
  assert.match(D.run('familyTree25()'), /gallery34/);
}

// --- Menü und viele Jahre ohne Fehler ---
{
  const D = ruler();
  const m = D.run('dynHofItems26()');
  for (const t of ['Hofjagd', 'ausrichten', 'Bauwerke für die Ewigkeit']) assert.match(m, new RegExp(t));
  assert.equal((m.match(/Ahnengalerie/g) || []).length, 1, 'nur ein Eintrag Ahnengalerie');
  D.run("acadBuild34();legacyStart34('uni')");
  year(D, 25);
  assert.ok(D.run('legacies34(s).length') >= 1);
}

console.log('PASS: Version 34 Etappe 3 – Private Universität, Bauwerke, Hofjagd, Turnier, Ahnengalerie.');
