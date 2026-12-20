// Version 27.2: Einkommensübersicht (js/52-einkommen.js) – Beruf + Herrschaft (Zivilliste, Kammergut, Lehen)
// = eigenes Jahresbrutto; + Einkommen des Partners = Jahres-Gesamtbrutto des Haushalts.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const J = (D, code) => JSON.parse(D.run('JSON.stringify(' + code + ')'));
const dev = () => {
  const D = device(new Map()),
    run = D.run;
  D.run = (code) => run('{' + code + '\n}');
  return D;
};
const text = (D) =>
  D.dialog()
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.02, why + ': ' + a + ' ≠ ' + b);

// --- 1. Normalmodus: Beruf und Partner ---
let D = dev();
D.run("s=newLife({name:'Lena Berg',country:'DE',city:'Berlin',gender:'w',age:30});ensureLife(s)");
const job = J(
  D,
  "(()=>{const j=JOBS.find(j=>!j.requires&&!j.investment);s.job={id:j.id,level:0,performance:60,salary:salary(s,j.salary),years:0,employer:'Berlin Gruppe'};return {name:jobInfo(s).name}})()",
);
D.run('render();forceClose()');
assert.ok(D.run('!!s.job'), 'echter Beruf bleibt nach dem Zeichnen');
let x = J(D, 'incomeParts27(s)');
assert.equal(x.own.length, 1, 'nur Beruf');
assert.ok(x.own[0].n.startsWith('Beruf: ' + job.name), x.own[0].n);
near(x.ownSum, D.run('grossPay(s)'), 'Beruf = grossPay');
assert.equal(x.partner, null, 'ohne Partner');
near(x.total, x.ownSum, 'Gesamt = eigenes Einkommen');
// Partner kommt dazu
D.run(
  "(()=>{const p=person(s,'partner','m',32);p.income=salary(s,40000);p.job='Lehrkraft';s.family.push(p);s.partner=p.id;s.married=true})()",
);
x = J(D, 'incomeParts27(s)');
assert.ok(x.partner, 'Partner erfasst');
assert.match(x.partner.n, /^Ehemann .* · Lehrkraft$/);
near(x.partner.v, D.run('partnerGrossV11(s,currentPartner(s))'), 'Partnereinkommen');
near(x.total, x.ownSum + x.partner.v, 'Haushalt = eigenes + Partner');
// Ansicht
D.run('incomeModal27()');
let t = text(D);
assert.ok(t.includes('Beruf: ' + job.name), 'Berufsname angezeigt');
assert.match(t, /Dein Jahresbruttoeinkommen/);
assert.match(t, /Ehemann/);
assert.match(t, /Jahres-Gesamtbruttoeinkommen \(Haushalt\)/);
const f = (code) => D.run('fmt(' + code + ')').replace(/\s+/g, ' ');
assert.ok(t.includes(f(x.total)), 'Summe angezeigt');
assert.ok(t.includes(f(x.total + '/12')), 'Monatsdurchschnitt angezeigt');
D.run('forceClose()');
// Vermögen-Bildschirm und Finanzbericht
const money = D.run('simpleMoney()');
assert.match(money, /Einkommen im Jahr/);
assert.ok(money.indexOf('Einkommen im Jahr') < money.indexOf('Finanzbericht'), 'vor dem Finanzbericht');
D.run('financialReport()');
t = text(D);
assert.match(t, /Jahres-Gesamtbrutto Haushalt/);
D.run('forceClose()');
// Getrennt: Partner zählt nicht mehr
D.run('s.partner=null;s.married=false');
assert.equal(J(D, 'incomeParts27(s)').partner, null);
// Kinder zählen nicht als Partner, Minderjährige ohne Partnerzeile
D.run('s.age=16');
assert.equal(J(D, 'incomeParts27(s)').partner, null);

// --- 2. Abenteuer: Graf mit Grafschaft, Beruf und Ehefrau ---
D = dev();
assert.ok(D.run("advStart27('bauer','Jakob','','m')"));
D.run('render();s.event=null;s.eventQueue=[];forceClose()');
D.run('s.age=30;s.adv27.rep=100;s.cash=advMoney27(s,1e7)');
for (const k of ['buerger', 'adel', 'gut', 'frei', 'graf']) D.run(`advClimb27('${k}')`);
// Reichsgraf ohne Grafschaft: Lehen
x = J(D, 'incomeParts27(s)');
const lehen = x.own.find((r) => r.n === 'Güter und Lehen');
assert.ok(lehen && lehen.est, 'Lehen als Schätzwert');
near(lehen.v, D.run('price(s,lehenEur27(s))'), 'Lehen');
D.run('advBuyCounty27(advCounties27(s)[0].t.id);forceClose()');
const job2 = J(
  D,
  "(()=>{const j=JOBS.find(j=>!j.requires&&!j.investment);s.job={id:j.id,level:0,performance:60,salary:salary(s,j.salary),years:0,employer:'Stolberg'};return jobInfo(s).name})()",
);
D.run('render();forceClose()');
D.run(
  "(()=>{const p=person(s,'partner','w',27);p.income=salary(s,20000);s.family.push(p);s.partner=p.id;s.married=true})()",
);
x = J(D, 'incomeParts27(s)');
const names = x.own.map((r) => r.n);
assert.ok(names[0].startsWith('Beruf: ' + job2), names[0]);
assert.ok(D.run('grossPay(s)') > 0, 'Beruf bringt Gehalt');
assert.ok(
  names.some((n) => /^Zivilliste · /.test(n)),
  'Zivilliste',
);
assert.ok(
  names.some((n) => /^Kammergut · /.test(n)),
  'Kammergut',
);
assert.ok(!names.includes('Güter und Lehen'), 'mit Grafschaft keine Lehen');
const inc = D.run('terrIncome26(s.hist26.w.t[s.hist26.terr],myTerr26(s),eraYear(s))');
near(
  x.own.find((r) => /^Kammergut/.test(r.n)).v,
  D.run('price(s,' + Math.round(inc * 0.25) + ')'),
  'Kammergut 25 %',
);
near(
  x.own.find((r) => /^Zivilliste/.test(r.n)).v,
  D.run('price(s,' + Math.round(inc * 0.04) + ')'),
  'Zivilliste 4 %',
);
near(
  x.ownSum,
  x.own.reduce((n, r) => n + r.v, 0),
  'eigene Summe',
);
assert.match(x.partner.n, /^Ehefrau /);
near(x.total, x.ownSum + x.partner.v, 'Haushalt');
assert.ok(x.ownSum > D.run('grossPay(s)') * 5, 'Herrschaft ein Vielfaches des Gehalts');
// Abenteuer-Karte zeigt das Einkommen
const card = D.run('advCard27(s)');
assert.match(card, /Einkommen im Jahr: <b>/);
assert.match(card, /incomeModal27\(\)/);
D.run('incomeModal27()');
assert.match(text(D), /Kammergut · .*\(geschätzt\)/);
D.run('forceClose()');

// --- 3. Abenteuer ohne Herrschaft: keine Zeile auf der Karte ---
D = dev();
D.run("advStart27('hanse','Jakob','','m');render();forceClose()");
assert.doesNotMatch(D.run('advCard27(s)'), /Einkommen im Jahr/);

console.log('Einkommen: alle Prüfungen bestanden');
