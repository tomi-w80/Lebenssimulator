// Wirtschaft und Finanzen (js/38-wirtschaft-und-finanzen.js): Kreditverträge, Bonität, Sondertilgung,
// Hypothek beim Immobilienkauf und -verkauf, Sparpläne, Nettovermögen, Währungsreform, Krisen,
// Hyperinflation, Konkurrenz, Übernahmen, Anzeige und alte Spielstände.
const assert = require('assert');
const { device } = require('./hilfen/geraet.cjs');

const life = (D, cfg = {}) =>
  D.run(
    (cfg.startYear ? `eraSetupStart25=${cfg.startYear};eraStartChoice=${cfg.startYear};` : '') +
      `s=newLife(${JSON.stringify({ name: 'Test', country: 'DE', city: 'Berlin', cash: 0, age: 30, gender: 'w', ...cfg })});` +
      `eraSetupStart25=null;eraStartChoice=null;ensureLife(s);s.event=null;s.eventQueue=[];render();`,
  );
const years = (D, n) =>
  D.run(`for(let i=0;i<${n};i++){s.event=null;s.eventQueue=[];yearAdvance(s,{events:false});}render();`);
const job = (D) => D.run('s.job={id:"engineer",level:1,salary:salary(s,60000),performance:70,years:2};');
const fixed = (D, value, code) =>
  D.run(`(()=>{const r=Math.random;Math.random=()=>${value};try{return ${code}}finally{Math.random=r}})()`);

// --- Ratenkredit: Bonität, Auszahlung, Annuität, Sondertilgung, Abzahlung ---
const P = device();
life(P, { cash: 50000 });
assert.match(P.run('takeLoan25(s,"credit",1000,5)'), /Einkommen/, 'ohne Einkommen kein Kredit');
job(P);
assert.match(P.run('takeLoan25(s,"credit",10000000,5)'), /ohne Sicherheit/, 'Kreditgrenze');
const nw0 = P.run('netWorth(s)'),
  cash0 = P.run('s.cash');
const loan = JSON.parse(P.run('JSON.stringify(takeLoan25(s,"credit",10000,5))'));
assert.equal(loan.balance, 10000);
assert.equal(P.run('s.cash'), cash0 + 10000, 'Auszahlung aufs Konto');
assert.equal(P.run('netWorth(s)'), nw0, 'Kredit ändert das Nettovermögen nicht');
const annuity = Math.round((10000 * (loan.rate / 100)) / (1 - Math.pow(1 + loan.rate / 100, -5)));
assert.equal(loan.payment, annuity, 'Annuität');
assert.equal(P.run('financeSnapshot(s).debts'), 10000);
assert.equal(P.run('repayLoan25(s,"k1",2000)'), null);
assert.equal(P.run('s.finance25.loans[0].balance'), 8000, 'Sondertilgung');
years(P, 6);
assert.equal(P.run('s.finance25.loans.length'), 0, 'nach der Laufzeit abbezahlt');
assert.ok(P.run('s.log.some(x=>/vollständig abbezahlt/.test(x.text))'));

// --- Bonität: Raten höchstens 40 % des Nettoeinkommens ---
const net = P.run('financeSnapshot(s).net');
assert.match(P.run(`takeLoan25(s,"credit",${Math.round(net * 2.9)},1)`), /zu hoch/);

// --- Hypothek beim Immobilienkauf, Verkauf löst sie ab ---
const H = device();
life(H, { cash: 0 });
job(H);
H.run('s.cash=price(s,PROPERTIES[0].price);buyAsset("shop",0,true);');
assert.equal(H.run('s.loan'), 0, 'Finanzierung landet nicht im Dispo');
assert.equal(H.run('s.finance25.loans.length'), 1);
assert.equal(H.run('s.finance25.loans[0].kind'), 'mortgage');
assert.equal(H.run('s.finance25.loans[0].years'), 25);
assert.equal(H.run('s.finance25.loans[0].asset'), H.run('s.assets[0].id'));
assert.equal(
  H.run('s.finance25.loans[0].balance'),
  H.run('price(s,PROPERTIES[0].price)-Math.round(price(s,PROPERTIES[0].price)*0.2)'),
);
assert.match(
  H.run('repayLoan25(s,"k1",1000)===null && s.log[0].text'),
  /Gebühr/,
  'Vorfälligkeitsgebühr in der Zinsbindung',
);
years(H, 2);
H.run('sellAsset(s.assets[0].id)');
assert.equal(H.run('s.finance25.loans.length'), 0, 'Verkauf löst die Hypothek ab');
assert.ok(H.run('s.log.some(x=>/löst deine Hypothek ab/.test(x.text))'));
// Hypothek auf eine schuldenfreie Immobilie: höchstens 80 %
H.run('s.cash=price(s,PROPERTIES[0].price)*2;buyAsset("shop",0,false);');
const value = H.run('s.assets[0].value');
assert.match(H.run(`takeLoan25(s,"mortgage",${value},20,s.assets[0].id)`), /80 %/);
assert.equal(
  typeof JSON.parse(
    H.run(`JSON.stringify(takeLoan25(s,"mortgage",${Math.floor(value * 0.3)},20,s.assets[0].id))`),
  ),
  'object',
);
assert.match(H.run('takeLoan25(s,"mortgage",1000,20,"gibtsnicht")'), /Immobilie/);

// --- Sparpläne ---
const S = device();
life(S, { cash: 100000 });
assert.equal(S.run('typeof startPlan25(s,"bank",1000,3)'), 'object');
const bank0 = S.run('s.bank');
years(S, 1);
assert.equal(S.run('s.finance25.plans[0].balance'), 1000);
years(S, 3);
assert.equal(S.run('s.finance25.plans.length'), 0, 'Sparplan ausgelaufen');
assert.ok(S.run('s.bank') >= bank0 + 3000, 'Guthaben aufs Sparkonto');
S.run('startPlan25(s,"bank",500,10)');
years(S, 2);
const planBal = S.run('s.finance25.plans[0].balance');
assert.ok(
  Math.abs(
    S.run('financeSnapshot(s).total') -
      S.run('s.cash+s.bank+s.invest+s.assets.reduce((n,a)=>n+a.value,0)') -
      planBal,
  ) < 1,
);
S.run('endPlan25(s,s.finance25.plans[0].id)');
assert.equal(S.run('s.finance25.plans.length'), 0, 'kündbar');
assert.match(S.run('startPlan25(s,"bank",0,5)'), /Betrag/);

// --- Epochen: Namen, Zinsen, Verfügbarkeit, Währungsreform ---
const E = device();
life(E, { startYear: 1700, cash: 20000 });
assert.equal(E.run('loanName25(s,"credit")'), 'Privatdarlehen');
assert.equal(E.run('loanName25(s,"mortgage")'), 'Grundpfand-Darlehen');
assert.equal(E.run('lender25(s)'), 'Bankhaus');
assert.ok(E.run('offerRate25(s,"credit")') >= E.run('s.economy.loanRate') + 6, 'höhere Zinsen früher');
assert.match(E.run('startPlan25(s,"bank",1,5)'), /1778/);
assert.match(E.run('startPlan25(s,"fund",1,5)'), /1950/);
const R = device();
life(R, { startYear: 1946, cash: 200000 });
job(R);
R.run('takeLoan25(s,"credit",1000,10);startPlan25(s,"bank",100,10);');
const before = JSON.parse(R.run('JSON.stringify(s.finance25)'));
years(R, 2); // 1948: Währungsreform RM → DM
const after = JSON.parse(R.run('JSON.stringify(s.finance25)'));
assert.ok(after.loans[0].balance < before.loans[0].balance * 0.2, 'Kredit umgestellt');
assert.ok(after.plans[0].amount < before.plans[0].amount * 0.2, 'Sparrate umgestellt');

// --- Krisen: Weltwirtschaftskrise 1929 und Hyperinflation 1923 ---
const W = device();
life(W, { startYear: 1928, cash: 20000 });
W.run('s.invest=1000;');
years(W, 1);
assert.equal(W.run('birthYear(s)'), 1929);
assert.equal(W.run('s.crises25[0].title'), 'Weltwirtschaftskrise');
assert.ok(W.run('s.invest') < 1000, 'Kurssturz');
assert.equal(W.run('s.economy.cycle'), 'recession');
years(W, 2);
assert.equal(W.run('s.economy.cycle'), 'recession', 'Krise dauert an');
years(W, 2);
assert.ok(W.run('s.crisis25===null'), 'Krise vorbei');
assert.ok(W.run('s.log.some(x=>/überstanden/.test(x.text))'));
W.run('go("money","economy");render();');
assert.match(W.node('#gameContent').innerHTML, /Weltwirtschaftskrise/);
const X = device();
life(X, { startYear: 1922, cash: 20000 });
X.run('s.cash=20000;s.bank=1000;s.loan=500;'); // Startgeld fest setzen: Erbschaften im selben Jahr verfälschen sonst die Prüfung
const cashBefore = X.run('s.cash');
years(X, 1);
assert.equal(X.run('s.crises25[0].title'), 'Hyperinflation');
assert.ok(X.run('s.bank') < 50, 'Ersparnisse wertlos');
assert.ok(X.run('s.loan') < 20, 'Schulden wertlos');
assert.ok(X.run('s.cash') < cashBefore * 0.1);
// Krisen nur einmal und nur im richtigen Land
const F = device();
life(F, { startYear: 1922, cash: 20000, country: 'FR', city: 'Paris' });
years(F, 1);
assert.ok(!F.run('s.crises25.some(c=>c.title==="Hyperinflation")'), 'Hyperinflation nur in Deutschland');
// Nach der Gegenwart: zufällige Krisen aus der Zukunftsliste
const Z = device();
life(Z, { cash: 1000 });
fixed(Z, 0.001, 'crisisYear25(s)');
assert.equal(Z.run('s.crises25.length'), 1);
assert.ok(Z.run('FUTURE_CRISES25.some(c=>c[1]===s.crises25[0].title)'));
fixed(Z, 0.001, 'crisisYear25(s)');
assert.equal(Z.run('s.crises25.length'), 1, 'keine zweite Krise, solange eine läuft');

// --- Konkurrenz und Übernahmen ---
const C = device();
life(C, { cash: 0 });
C.run(
  's.company={id:"c1",name:"Testfirma",industry:"restaurant",cash:price(s,5000000),sites:2,employees:20,wage:salary(s,30000),ceoPay:salary(s,40000),share:10000,morale:75,performance:68,demand:70,products:[newBusinessProduct(s,BUSINESS_INDUSTRIES[0],"A","A")],investors:[],reports:[],years:4,lastFundAge:-1,offerAge:-1,offers:[],teamAge:-1,bonusAge:-1,advisorAge:-1};',
);
assert.equal(C.run('rivals25(s).length'), 3, 'drei Konkurrenten');
assert.ok(C.run('rivals25(s).every(r=>r.name&&r.power>0&&r.sites>0)'));
C.run('go("career","company");render();');
assert.match(C.node('#gameContent').innerHTML, /Markt &amp; Konkurrenz|Markt & Konkurrenz/);
const r0 = JSON.parse(C.run('JSON.stringify(rivals25(s)[0])'));
const sites0 = C.run('s.company.sites');
C.run(`takeRival25(${JSON.stringify(r0.id)})`);
assert.equal(C.run('s.company.sites'), sites0 + r0.sites, 'Standorte übernommen');
assert.equal(C.run('rivals25(s).length'), 2);
assert.equal(C.run('s.used.takeover'), 1, 'einmal pro Jahr');
C.run(`takeRival25(rivals25(s)[0].id)`);
assert.equal(C.run('rivals25(s).length'), 2, 'zweite Übernahme im selben Jahr gesperrt');
// Pleite eines schwachen Konkurrenten
C.run('rivals25(s)[0].power=5;');
fixed(C, 0.99, 'rivalsYear25(s)');
assert.equal(C.run('rivals25(s).length'), 1);
assert.ok(C.run('s.log.some(x=>/ist pleite/.test(x.text))'));
// Übernahmeangebot: annehmen
C.run('rivals25(s).push({id:"rx",name:"Großkonzern AG",power:90,sites:9,since:2000});');
fixed(C, 0.001, 'rivalsYear25(s)');
assert.ok(C.run('!!s.company.bid25'), 'Angebot');
assert.match(C.run('s.log[0].text+s.log[1].text+s.log[2].text'), /bietet/);
C.run('bidModal25()');
assert.match(C.dialog(), /Übernahmeangebot/);
const price0 = C.run('s.company.bid25.price'),
  cashC = C.run('s.cash');
C.run('answerBid25(true)');
assert.equal(C.run('s.company'), null, 'verkauft');
assert.equal(C.run('s.cash'), cashC + price0);
assert.match(C.run('s.companyArchive[0].outcome'), /Übernommen von/);

// --- Anzeige ---
const U = device();
life(U, { cash: 10000 });
job(U);
U.run('takeLoan25(s,"credit",1000,2);startPlan25(s,"fund",100,5);go("money","credit25");render();');
const page = U.node('#gameContent').innerHTML;
assert.match(page, /Kredite &amp; Sparpläne|Kredite & Sparpläne/);
assert.match(page, /Ratenkredit/);
assert.match(page, /Fondssparplan/);
U.run('go("money");render();');
assert.match(U.node('#gameContent').innerHTML, /Kredite/);
U.run('loanModal25("k1")');
assert.match(U.dialog(), /Restschuld/);
U.run('closeModal();newLoanModal25("credit")');
assert.match(U.dialog(), /Zinsen pro Jahr/);
U.run('closeModal();newPlanModal25("bank")');
assert.match(U.dialog(), /Sparrate/);
U.run('closeModal()');

// --- Alter Spielstand ohne neue Felder ---
const old = JSON.parse(U.storage.get('lebenswege-v3'));
delete old.finance25;
delete old.crises25;
delete old.crisis25;
const O = device(new Map([['lebenswege-v3', JSON.stringify(old)]]));
assert.equal(O.run('s.cash'), old.cash);
O.run('go("money");render();go("money","credit25");render();');
years(O, 3);

console.log(
  'PASS: Wirtschaft & Finanzen – Kredit, Bonität, Sondertilgung, Hypothek bei Kauf/Verkauf, Sparpläne, Nettovermögen, Epochen, Währungsreform, Krisen, Hyperinflation, Konkurrenz, Übernahmen, Anzeige, alte Spielstände.',
);
