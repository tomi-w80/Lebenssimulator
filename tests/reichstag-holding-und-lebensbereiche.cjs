const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert'),
  path = require('path');
const nodes = new Map();
const mk = () => ({
  innerHTML: '',
  textContent: '',
  dataset: {},
  style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  insertAdjacentHTML(pos, html) {
    this.innerHTML += html;
  },
  addEventListener() {},
  setAttribute() {},
  getContext() {
    return null;
  },
});
const document = {
  documentElement: mk(),
  body: mk(),
  querySelector(q) {
    if (!nodes.has(q)) nodes.set(q, mk());
    return nodes.get(q);
  },
  createElement() {
    return mk();
  },
  addEventListener() {},
};
const storage = new Map();
const context = vm.createContext({
  document,
  window: {
    addEventListener() {},
    scrollTo() {},
    matchMedia() {
      return { matches: false };
    },
  },
  navigator: {},
  localStorage: {
    getItem: (k) => storage.get(k) || null,
    setItem: (k, v) => storage.set(k, v),
    removeItem: (k) => storage.delete(k),
  },
  setTimeout() {},
  clearTimeout() {},
  console,
  Intl,
  Math,
  Date,
  JSON,
  assert,
});
const dir = process.argv[2] || path.resolve(__dirname, '../dist');
const index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const m of index.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)) {
  try {
    vm.runInContext(fs.readFileSync(path.join(dir, m[1]), 'utf8'), context, { filename: m[1] });
  } catch (e) {
    console.error(m[1], e);
    process.exit(1);
  }
}
const run = (code) => vm.runInContext(code, context);
run(`{
finish=function(){save()};modal=function(t,h){document.querySelector('.modal').innerHTML=h;};toast=function(){};forceClose=function(){};go=function(){};
const cfg={name:'Karl Test',country:'DE',city:'Quedlinburg',cash:1e9,age:30,gender:'m',royalMode:'normal'};
s=newLife(cfg);ensureLife(s);
assert(JOBS.some(j=>j.id==='dentist23'));assert(STUDIES.some(j=>j.id==='vet23'));assert(TRAINING.some(j=>j.id==='train23'));
const cash=s.cash,a=holdingFound23(s,'tech','Test Software',1000000),b=holdingFound23(s,'property23','Test Immobilien',1000000);
assert(a&&b&&a.id!==b.id);assert.equal(s.cash,cash-2000000);assert.equal(companies23(s).length,2);assert(netWorth(s)>=s.cash);
holdingMenu23();assert(document.querySelector('.modal').innerHTML.includes('Test Software'));
activateFirm23(a.id);assert.equal(s.company.id,a.id);assert.equal(holding23(s).companies[0].id,b.id);
activateFirm23(b.id);assert.equal(s.company.id,b.id);assert.equal(holding23(s).companies[0].id,a.id);
yearAdvance(s,{events:false});assert(a.reports.length&&b.reports.length);assert.equal(companies23(s).length,2);
assert(Number.isFinite(a.cash)&&Number.isFinite(b.cash));assert(Number.isFinite(netWorth(s)));
const next=person(s,'child','m',18,'Peter Test',0);s.family.push(next);s.alive=false;continueChild(next.id);assert.equal(s.name,'Peter Test');assert(companies23(s).length>=1);assert(Number.isFinite(netWorth(s)));
s=newLife(cfg);ensureLife(s);const house={id:'house23',kind:'house',name:'Testhaus',value:100000,rental:true,lastRent:10000};s.assets.push(house);rentalStrategy23(house.id,'stable');assert.equal(house.rentalStrategy23,'stable');const beforeRent=s.cash;rentalAdjust23(s);assert.equal(house.lastRent,9400);assert.equal(s.cash,beforeRent-600);
s=newLife({...cfg,royalMode:'monarch'});ensureLife(s);imperialInit16(s,'ST');s.royal.imperial.emperor={state:'ST',player:true,name:s.name,gender:s.gender,since:birthYear(s),until:null};
assert(canReign23(s));const w=reich23(s),budget=w.budget,personal=s.cash,random=Math.random;Math.random=()=>.01;const vote=enactReichLaw23(s,0,0);Math.random=random;
assert(vote&&vote.passed);assert.equal(vote.votes.length,16);assert.equal(new Set(vote.votes.map(v=>v.state)).size,16);assert.equal(w.budget,budget-REICH_LAWS23[0][3]);assert.equal(s.cash,personal);assert(!enactReichLaw23(s,1,0));
reichstagModal23();assert(document.querySelector('.modal').innerHTML.includes('9 von 16'));
ministerCandidates23(0);appointMinister23(0,0);assert(w.cabinet.Finanzen);const treatyKey=Object.keys(COUNTRIES).find(k=>k!=='DE');signTreaty23(treatyKey,0);assert(w.treaties[treatyKey]);assert.equal(w.budget,budget-REICH_LAWS23[0][3]-5000000);
courtEvent23(0);assert(s.royal.coronation23);assert(s.cash<personal);
s=newLife({...cfg,age:17});ensureLife(s);
const own=s.cash;switchSchool23(2);assert.equal(life23(s).school.type,'Internat');assert.equal(s.cash,own);assert(life23(s).school.fees[0].amount>0);
const f=subjectList(s)[0];tutor23(f.id);assert(s.used.tutor23);assert.equal(s.cash,own);
for(const subject of subjectList(s))s.school.scores[subject.id]=95;
examStart23();for(let i=0;i<3;i++){const q=schoolSubject(exam23.ids[exam23.answers.length]);examAnswer23(q.q[2]);}assert.equal(life23(s).school.exam.correct,3);assert(life23(s).school.exam.score>=90);
yearAdvance(s,{events:false});assert.equal(s.age,18);assert.equal(s.edu,life23(s).school.exam.score);
s.study={id:'biology23',kind:'university',progress:0};scholarship23();assert(life23(s).school.scholarship.annual>0);
s=newLife(cfg);ensureLife(s);const partner=person(s,'partner','w',30,'Maria Test',50000,{relation:95,income:35000});s.family.push(partner);s.partner=partner.id;s.engaged=true;completeWedding(0);assert(s.married);
const kid=person(s,'child','m',17,'Max Test',0,{coParent:partner.id});s.family.push(kid);breakUp();assert(!s.married);assert(life23(s).custody[kid.id]);custodySet23(kid.id,1);assert.equal(life23(s).custody[kid.id].mode,CUSTODY23[1]);kid.age=18;careersFamily23(s);assert(kid.career23&&kid.job);
const first=person(s,'child','w',0,'Testbaby',0,{coParent:partner.id});s.family.push(first);const second=twins23(s,first,{partner:partner.id});assert(first.twinOf23===second.id&&second.twinOf23===first.id);
familyGather23();assert(life23(s).familyEvents.length>=2);interviewAnswer23(0);assert(life23(s).fans>0);assert(life23(s).press.length);
const cash2=s.cash,inherit=s.inherited;s.event={title:'Erbe',text:'Test',opts:[{label:'Annehmen',inherit23:20000,desc:'Erbe erhalten.'}]};applyEvent(s,0);assert.equal(s.cash,cash2+20000);assert.equal(s.inherited,inherit+20000);
save();s=JSON.parse(JSON.stringify(s));ensureLife(s);assert(life23(s).press.length&&life23(s).custody[kid.id]);
}`);
console.log(
  'Version 23: Unternehmen, Immobilien, Reichstag, Bildung, Familie, Medien und Speicherstand getestet.',
);
