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
const cfg={name:'Karl Test',country:'DE',city:'Quedlinburg',cash:1e9,age:40,gender:'m'};
s=newLife(cfg);ensureLife(s);const son=person(s,'child','m',24,'Paul',0);s.family.push(son);assert(familyMarriage20(s,son.id));const wife=marriagePartner20(s,son);assert.equal(wife.gender,'w');assert.equal(wife.role,'inlaw');assert(son.marriage20);assert(!familyMarriage20(s,son.id));assert(bornGrandchild20(s,son,wife));const kid=childrenOf20(s,son.id)[0];assert.equal(kid.parent20,wife.id);assert.equal(kid.role,'grandchild');
assert(simpleFamily().includes('Heiraten &amp; Enkelkinder'));familyHouseholdsModal20();assert(document.querySelector('.modal').innerHTML.includes('Paul'));assert(document.querySelector('.modal').innerHTML.includes(wife.name));
s.alive=false;continueChild(son.id);assert.equal(s.name,'Paul');assert(s.married);assert.equal(currentPartner(s).name,wife.name);assert(s.family.some(x=>x.id===kid.id&&x.role==='child'));
s=newLife({...cfg,royalMode:'monarch'});ensureLife(s);assert.equal(royalTitle(s),'König von Sachsen-Anhalt');
const a=person(s,'child','m',29,'Alexander',0),b=person(s,'child','m',27,'Benjamin',0),c=person(s,'child','m',25,'Christian',0);s.family.push(a,b,c);ensureLife(s);s.royal.heirId18=c.id;
assert.equal(royalHeir(s).id,c.id);assert(!foreignEligible20(s,c,'BY'));assert(foreignEligible20(s,a,'SN'));assert(familyMarriage20(s,a.id,'SN','co'));assert.equal(a.marriage20.phase,'pending');assert.equal(royalHeir(s).id,c.id);assert(!heirChoices18(s).some(x=>x.id===a.id));assert(!designateHeir18(a.id));assert(!foreignEligible20(s,b,'SN'));
s.family20.courts.BY=rulerNpc16('BY',28);s.family20.courts.BY.gender='w';s.family20.courts.BY.name='Königin Maria';assert(familyMarriage20(s,b.id,'BY','consort'));assert(role(b).includes('Königsgemahl von Bayern'));assert.equal(royalHeir(s).id,c.id);assert.equal(homeHeirs20(s).length,1);assert(!foreignEligible20(s,c,'BE'));assert(familyMarriage20(s,c.id));assert.equal(royalHeir(s).id,c.id);
a.marriage20.coronationYear=birthYear(s);advanceForeignClaims20(s);assert.equal(a.marriage20.phase,'sovereign');assert(role(a).includes('König von Sachsen'));assert.equal(s.family20.courts.SN.id,a.id);assert(bornGrandchild20(s,a,marriagePartner20(s,a)));const grand=childrenOf20(s,a.id)[0];ensureLife(s);assert.equal(grand.region16,'SN');assert.equal(a.royalRank,0);
assert(imperialInit16(s,'ST'));s.royal.imperial.emperor={state:'HH',name:'Test',gender:'m',player:false,since:2026,until:2200};syncForeignCourts20(s);assert.equal(s.royal.imperial.rulers.SN.id,a.id);assert.equal(s.royal.imperial.rulers.BY.id,marriagePartner20(s,b).id);
s.alive=false;continueChild(a.id);assert.equal(s.name,'Alexander');assert.equal(royalTitle(s),'König von Sachsen');assert.equal(s.royal.imperial.state,'SN');assert.equal(s.royal.imperial.rulers.ST.id,c.id);assert(s.married);assert(s.family.some(x=>x.id===grand.id&&x.role==='child'));
s=newLife(cfg);ensureLife(s);delete s.family20;ensureLife(s);assert(s.family20);assert.equal(s.version,3);
const boy=person(s,'child','m',24,'Elias',0);s.family.push(boy);const previousRandom=Math.random;Math.random=()=>0.01;advanceFamilies20(s);assert(boy.marriage20);boy.marriage20.year=birthYear(s)-1;advanceFamilies20(s);assert(childrenOf20(s,boy.id).length>0);Math.random=previousRandom;
console.log('PASS: V20 normal and royal marriages, grandchildren, designated heir, court titles, foreign ruler, generational continuation, automatic marriage and legacy save.');
`);
