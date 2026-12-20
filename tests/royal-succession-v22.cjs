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
run(`
finish=function(){save()};modal=function(t,h){document.querySelector('.modal').innerHTML=h;};toast=function(){};forceClose=function(){};
const cfg={name:'Aljoschka Test',country:'DE',city:'Quedlinburg',cash:1e9,age:30,gender:'m',royalMode:'heir'};
function wed(k,rank){const p=person(s,'partner','w',30,'Maria Test',5000000,{originHouse19:k,originRank21:rank,royalRank:rank,region16:k,relation:90,income:0});s.family.push(p);s.partner=p.id;s.engaged=true;completeWedding(0);assert(s.married);return p;}
s=newLife(cfg);ensureLife(s);
const parents=s.family.filter(isHomeParent22),former={...s.family20.courts.BY};
assert(parents.length===2);const princess=wed('BY',1);
assert.equal(royalTitle(s),'König von Sachsen-Anhalt und Bayern');assert.equal(s.royal.rank,0);assert(!s.royal.succession);
assert(parents.every(p=>p.alive&&p.retiredCrown22&&p.royalRank===1));
const retired=getPerson20(s,former.id);assert(retired?.alive&&retired.retiredCrown22.realm==='BY');
assert.equal(s.royal.handover22.year,birthYear(s));assert.equal(s.royal.handover22.homeParents.length,2);
assert.equal(s.family20.courts.BY.id,princess.id);assert(s.log.some(x=>x.text.includes('freiwillig ihre Kronen')));
s=JSON.parse(JSON.stringify(s));ensureLife(s);assert.equal(royalTitle(s),'König von Sachsen-Anhalt und Bayern');assert(getPerson20(s,former.id).alive);
s=newLife(cfg);ensureLife(s);const parent=getPerson20(s,s.royal.parentId);const bankBefore=s.royal.crownBudget;
royalDateMenu21();assert(document.querySelector('.modal').innerHTML.includes('Herzoginnen &amp; Herzöge'));
duchyMenu22();assert(document.querySelector('.modal').innerHTML.includes('Magdeburg'));duchyCandidates22('Magdeburg');assert.equal(dates[0].ducalPlace22,'Magdeburg');
datePerson(0);dateResult(0,0);s.engaged=true;completeWedding(0);const duchess=currentPartner(s);assert(s.married);
assert.equal(s.royal.rank,1);assert.equal(s.royal.parentId,parent.id);assert(s.royal.succession&&parent.alive);assert.equal(s.royal.crownBudget,bankBefore);assert(!s.royal.handover22);
assert.equal(royalTitle(s),'Prinz von Sachsen-Anhalt');assert(role(duchess).includes('Herzogin von Magdeburg'));assert.equal(duchess.royalRank,2);
s=JSON.parse(JSON.stringify(s));ensureLife(s);assert.equal(currentPartner(s).royalRank,2);
inherit(s,getPerson20(s,s.royal.parentId));const oldAge=s.age;const mr=Math.random;Math.random=()=>.91;yearAdvance(s,{events:false});Math.random=mr;
assert.equal(s.age,oldAge+1);assert.equal(royalTitle(s),'König von Sachsen-Anhalt');assert(role(currentPartner(s)).includes('Königsgemahlin von Sachsen-Anhalt'));assert(!s.royal.succession);
s=newLife(cfg);ensureLife(s);wed('HE',2);assert.equal(royalTitle(s),'Prinz von Sachsen-Anhalt');assert(s.royal.succession);assert.equal(currentPartner(s).job,'Herzogin von Hessen');
s=newLife(cfg);ensureLife(s);wed('HE',0);assert.equal(royalTitle(s),'Königsgemahl von Hessen');assert(!s.royal.handover22);assert(s.royal.succession);
s=newLife({...cfg,royalMode:'monarch',age:58});ensureLife(s);assert(imperialInit16(s,'ST'));
const c=person(s,'child','m',26,'Alexander',0),other=person(s,'child','w',24,'Anna',0);s.family.push(c,other);ensureLife(s);assert(designateHeir18(c.id));assert(childUnionEligible22(s,c,'BY'));assert(!childUnionEligible22(s,other,'BY'));
familyMarriageModal20(c.id);assert(document.querySelector('.modal').innerHTML.includes('Kronenübergabe bei der Hochzeit'));
const before=s.cash;assert(childUnion22(s,c.id,'BY'));assert.equal(s.cash,before);assert.equal(s.royal.rank,1);assert(royalTitle(s).includes('Ehem. König von Sachsen-Anhalt'));assert(c.alive&&c.royalRank===0);assert(role(c).includes('König von Sachsen-Anhalt und Bayern'));const sp=marriagePartner20(s,c);assert(sp.alive&&sp.royalRank===0);assert(role(sp).includes('Königin von Sachsen-Anhalt und Bayern'));assert.equal(s.royal.imperial.rulers.ST.id,c.id);assert.equal(s.royal.imperial.rulers.BY.id,sp.id);assert.equal(Object.keys(s.royal.imperial.rulers).length,16);
ensureLife(s);assert.equal(s.royal.imperial.rulers.ST.id,c.id);assert.equal(s.royal.imperial.rulers.BY.id,sp.id);
s.alive=false;continueChild(c.id);assert.equal(s.name,'Alexander');assert.equal(royalTitle(s),'König von Sachsen-Anhalt und Bayern');assert(s.married);assert.equal(currentPartner(s).id,sp.id);assert.equal(s.royal.imperial.rulers.BY.id,sp.id);
breakUp();assert.equal(royalTitle(s),'König von Sachsen-Anhalt');
console.log('PASS: V22 immediate parental abdication and alive former rulers, Magdeburg duchy and normal succession, consort, royal heir wedding, continued generation and divorce.');
`);
