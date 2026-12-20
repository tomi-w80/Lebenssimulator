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
const cfg={name:'Karl Test',country:'DE',city:'Quedlinburg',cash:1e9,age:30,gender:'m',royalMode:'heir'};
function marry21test(k,rank){ const p=person(s,'partner','w',30,'Maria Test',5000000,{originHouse19:k,originRank21:rank,royalRank:rank,region16:k,relation:90,income:0});s.family.push(p);s.partner=p.id;s.engaged=true;completeWedding(0);assert(s.married);return p; }
s=newLife(cfg);ensureLife(s);royalDateMenu21();assert(document.querySelector('.modal').innerHTML.includes('Bayern'));assert(document.querySelector('.modal').innerHTML.includes('Hessen'));assert(!document.querySelector('.modal').innerHTML.includes('Sachsen-Anhalt'));
const q=marry21test('HE',0);assert.equal(royalTitle(s),'Königsgemahl von Hessen');assert.equal(s.royal.rank,1);assert(s.royal.succession);assert.equal(q.royalRank,0);assert.equal(q.region16,'HE');assert.equal(s.family20.courts.HE.id,q.id);
s=JSON.parse(JSON.stringify(s));ensureLife(s);assert.equal(royalTitle(s),'Königsgemahl von Hessen');assert(s.jointAccount);breakUp();assert.equal(royalTitle(s),'Prinz von Sachsen-Anhalt');assert(!s.married);assert(!s.royal.marriage21);
s=newLife(cfg);ensureLife(s);royalDateMenu21();royalDateRealm21('BY');royalDateCandidates21('BY',1);assert(dates.length===3&&dates[0].originHouse19==='BY');datePerson(0);dateResult(0,0);assert.equal(currentPartner(s).originRank21,1);s.engaged=true;completeWedding(0);assert.equal(s.royal.rank,0);assert.equal(royalTitle(s),'König von Sachsen-Anhalt und Bayern');assert(role(currentPartner(s)).includes('Königin von Sachsen-Anhalt und Bayern'));assert(s.jointAccount);assert(s.royal.crownBudget>0);
const first=person(s,'child','m',25,'Paul',0),second=person(s,'child','w',24,'Anna',0);s.family.push(first,second);ensureLife(s);assert(role(first).includes('Prinz von Sachsen-Anhalt und Bayern'));assert(designateHeir18(second.id));assert(heirCrown18(s,second).includes('Sachsen-Anhalt und Bayern'));assert(!foreignEligible20(s,first,'BY'));assert(imperialInit16(s,'ST'));assert.equal(Object.keys(s.royal.imperial.rulers).length,16);assert.equal(s.royal.imperial.rulers.BY.id,currentPartner(s).id);s.royal.imperial.emperor=null;openElection16(s,'Test');assert(!s.royal.imperial.election.opponents.includes('BY'));assert(nominate16(s,true));s.royal.imperial.election.answers=[3,3,3,3];s.royal.imperial.election.question=4;const result=finishElection16(s);assert.equal(result.votes.length,16);assert.equal(new Set(result.votes.map(v=>v.state)).size,16);
s.alive=false;continueChild(second.id);assert.equal(s.name,'Anna');assert.equal(royalTitle(s),'Königin von Sachsen-Anhalt und Bayern');assert.equal(s.royal.imperial.rulers.BY.name,'Anna');assert(!emperor16(s));
s=newLife(cfg);ensureLife(s);const u=marry21test('BY',1);breakUp();assert.equal(royalTitle(s),'König von Sachsen-Anhalt');assert.equal(s.family20.courts.BY.id,u.id);assert(!s.royal.crowns21);
s=newLife(cfg);ensureLife(s);const v=marry21test('BY',1);inherit(s,v);assert.equal(royalTitle(s),'König von Sachsen-Anhalt und Bayern');assert(!s.married);
s=newLife({...cfg,royalMode:'normal'});ensureLife(s);const normal=marry21test('BY',1);assert(!s.royal);assert(s.married);
console.log('PASS: V21 real wedding flow, consort, royal partner chooser, union, titles and reload, children, inheritance, 16 votes, divorce, widowhood and normal marriage.');
`);
