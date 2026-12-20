// Automatischer Spieler: klickt sich mit festem Zufallsstartwert durch die echte Oberfläche.
//
//   node tests/automatischer-spieler.cjs                    # Rauchtest: viele Leben, keine Absturzfehler
//   node tests/automatischer-spieler.cjs --trace a.txt      # Protokoll schreiben (Verhaltensvergleich vor/nach Umbauten)
//   node tests/automatischer-spieler.cjs --steps 20000 --seeds 1,2,3 --dist pfad/zu/dist
//
// Jeder Schritt protokolliert die Aktion, einen eventuellen Fehler und eine Prüfsumme über
// Spielstand und angezeigtes HTML. Zwei Protokolle sind genau dann gleich, wenn sich das Spiel
// bei denselben Klicks identisch verhalten hat.
const fs = require('fs'),
  vm = require('vm'),
  path = require('path'),
  crypto = require('crypto');

const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 ? process.argv[i + 1] : def;
};
const DIST = path.resolve(arg('dist', path.join(__dirname, '../dist')));
const STEPS = Number(arg('steps', 4000));
const SEEDS = arg('seeds', '1,2,3').split(',').map(Number);
const TRACE = arg('trace', null);

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Nachgebildetes DOM: Jedes Element merkt sich, was hineingeschrieben wird; unbekannte Eigenschaften
// und Methoden sind harmlose Platzhalter.
function makeDom() {
  const nodes = new Map();
  const noop = () => {};
  const element = (sel) => {
    const el = {
      sel,
      innerHTML: '',
      textContent: '',
      checked: false,
      hidden: false,
      disabled: false,
      dataset: {},
      style: {},
      scrollTop: 0,
      scrollHeight: 0,
      clientHeight: 0,
      classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
      children: [],
      options: [],
      setAttribute: noop,
      getAttribute: () => null,
      removeAttribute: noop,
      addEventListener: noop,
      removeEventListener: noop,
      insertAdjacentHTML(pos, html) {
        this.innerHTML += html;
      },
      appendChild(c) {
        return c;
      },
      remove: noop,
      focus: noop,
      blur: noop,
      click: noop,
      scrollIntoView: noop,
      scrollTo: noop,
      select: noop,
      querySelector: (q) => doc.querySelector(q),
      querySelectorAll: () => [],
      closest: () => null,
      getContext: () => null,
      getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0 }),
    };
    el.parentElement = { querySelectorAll: () => [], querySelector: () => null, classList: el.classList };
    // Wie im Browser: Ohne gesetzten Wert liefert ein Feld den Wert aus dem angezeigten HTML
    // (Eingabefeld: value-Attribut, Auswahlliste: ausgewählte bzw. erste Option).
    let ownValue;
    Object.defineProperty(el, 'value', {
      enumerable: true,
      get() {
        return ownValue !== undefined ? ownValue : htmlValue(el);
      },
      set(v) {
        ownValue = String(v);
      },
    });
    return el;
  };
  const firstOption = (html) => {
    const opts = [...String(html).matchAll(/<option\b([^>]*)>([^<]*)/g)];
    const chosen = opts.find((o) => /\sselected\b/.test(o[1])) || opts[0];
    if (!chosen) return null;
    const v = chosen[1].match(/\svalue="([^"]*)"/);
    return unescapeAttr(v ? v[1] : chosen[2]);
  };
  const htmlValue = (el) => {
    const own = firstOption(el.innerHTML);
    if (own !== null) return own;
    const id = /^#([\w-]+)$/.exec(el.sel)?.[1];
    if (!id) return '';
    for (const n of [doc.querySelector('#dialogs'), ...nodes.values()]) {
      const html = n.innerHTML;
      const at = html.indexOf('id="' + id + '"');
      if (at < 0) continue;
      const start = html.lastIndexOf('<', at),
        tag = html.slice(start, html.indexOf('>', at) + 1);
      if (tag.startsWith('<select')) return firstOption(html.slice(at, html.indexOf('</select>', at))) ?? '';
      if (tag.startsWith('<textarea'))
        return unescapeAttr(html.slice(html.indexOf('>', at) + 1, html.indexOf('</textarea>', at)));
      const v = tag.match(/\svalue="([^"]*)"/);
      return v ? unescapeAttr(v[1]) : '';
    }
    return '';
  };
  const doc = {
    nodes,
    documentElement: element('html'),
    body: element('body'),
    querySelector(q) {
      if (!nodes.has(q)) nodes.set(q, element(q));
      return nodes.get(q);
    },
    getElementById(id) {
      return doc.querySelector('#' + id);
    },
    querySelectorAll: () => [],
    createElement: (t) => element(t),
    addEventListener: noop,
    removeEventListener: noop,
    activeElement: null,
  };
  return doc;
}

const unescapeAttr = (v) =>
  v
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
// Nur anklickbare, nicht deaktivierte Elemente.
const clickables = (html) =>
  [...String(html).matchAll(/<[a-z]+\b[^>]*?onclick="([^"]*)"[^>]*>/g)]
    .filter((m) => !/\sdisabled(?=[\s>=])/.test(m[0]))
    .map((m) => unescapeAttr(m[1]));
// Was gerade wirklich angezeigt wird: #app plus alle Bereiche, deren id im angezeigten HTML vorkommt.
function visibleHTML(doc) {
  let html = doc.querySelector('#app').innerHTML;
  const seen = new Set(['#app']);
  for (let changed = true; changed;) {
    changed = false;
    for (const n of doc.nodes.values())
      if (!seen.has(n.sel) && /^#[\w-]+$/.test(n.sel) && html.includes('id="' + n.sel.slice(1) + '"')) {
        seen.add(n.sel);
        html += n.innerHTML;
        changed = true;
      }
  }
  return html;
}

function play(seed) {
  const rng = mulberry32(seed);
  let now = Date.UTC(2026, 0, 1, 12);
  const timers = [];
  const doc = makeDom();
  const store = new Map();
  class FixedDate extends Date {
    constructor(...a) {
      super(...(a.length ? a : [now]));
    }
    static now() {
      return now;
    }
  }
  const mathObj = Object.create(Math);
  mathObj.random = rng;
  const ctx = {
    document: doc,
    navigator: { vibrate() {}, serviceWorker: undefined, clipboard: { writeText: async () => {} } },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    setTimeout: (fn, ms) => (timers.push(fn), timers.length),
    clearTimeout: (i) => {
      if (i) timers[i - 1] = null;
    },
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame: (fn) => (timers.push(fn), timers.length),
    cancelAnimationFrame() {},
    addEventListener() {},
    removeEventListener() {},
    scrollTo() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    alert() {},
    confirm: () => true,
    prompt: () => null,
    print() {},
    URL: Object.assign(Object.create(URL), { createObjectURL: () => 'blob:x', revokeObjectURL() {} }),
    Blob: class {},
    FileReader: class {
      readAsText() {}
    },
    Math: mathObj,
    Date: FixedDate,
    Intl,
    JSON,
    console: { log() {}, warn() {}, error() {}, info() {} },
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.innerWidth = 420;
  ctx.innerHeight = 880;
  vm.createContext(ctx);

  const index = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  for (const m of index.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g))
    vm.runInContext(fs.readFileSync(path.join(DIST, m[1]), 'utf8'), ctx, { filename: m[1] });
  const run = (code) => vm.runInContext(code, ctx);
  const flush = () => {
    for (let i = 0; i < 50 && timers.some(Boolean); i++) {
      const list = timers.splice(0);
      for (const fn of list)
        if (fn)
          try {
            fn();
          } catch (e) {}
    }
  };

  const COUNTRIES = run('Object.keys(COUNTRIES)');
  // Gründungsjahr je Land (Epochen-Modus); ohne Epochen-Daten gilt jedes Land immer.
  const FOUNDED = run(
    'typeof ERA_COUNTRIES==="undefined"?{}:Object.fromEntries(Object.entries(ERA_COUNTRIES).map(([k,v])=>[k,v.founded]))',
  );
  const HIST = run('typeof HIST_EPOCHS26!=="undefined"');
  // Historisches Leben (Version 26): Epoche, Stand und Herrschaft zufällig, wie im Startformular.
  const startHistLife = () => {
    const year = run('HIST_EPOCHS26.map(e=>e.year)').filter((y) => y < 2000),
      age = [0, 0, 6, 18, 30][Math.floor(rng() * 5)],
      at = year[Math.floor(rng() * year.length)],
      pickEstate = ['peasant', 'burgher', 'gentry', 'heir', 'ruler'][Math.floor(rng() * 5)],
      // Nach 1918 gibt es keine erblichen Herrschaften mehr.
      estate = at >= 1919 && (pickEstate === 'heir' || pickEstate === 'ruler') ? 'burgher' : pickEstate,
      ruling = estate === 'heir' || estate === 'ruler',
      terrs = run(
        `activeTerrs26(${at}).filter(id=>${ruling ? 'hereditary26(terrAt26(id,' + at + '))' : 'true'})`,
      ),
      terr = terrs[Math.floor(rng() * terrs.length)],
      cfg = {
        birth: at - (estate === 'ruler' ? Math.max(age, 18) : age),
        estate,
        terr,
        house: ruling ? run(`terrAt26(${JSON.stringify(terr)},${at}).h`) : 'Krämer',
        alt: rng() < 0.3,
      },
      life = {
        name: 'Testperson ' + Math.floor(rng() * 1000),
        country: 'DE',
        city: 'X',
        cash: 0,
        age: estate === 'ruler' ? Math.max(age, 18) : age,
        gender: ['m', 'w'][Math.floor(rng() * 2)],
      };
    ctx.__cfg = life;
    ctx.__hist = cfg;
    run(
      'histCreating26=__hist;try{s=newLife(__cfg)}finally{histCreating26=null}ensureLife(s);if(typeof shellMounted!=="undefined")shellMounted=false;view="home";tab="";forceClose();render();',
    );
    return 'NEUES HISTORISCHES LEBEN ' + JSON.stringify({ ...cfg, ...life });
  };
  // Abenteuermodus (Version 27): ein zufälliges Szenario.
  const ADV = run('typeof ADV27!=="undefined"?ADV27.map(x=>x.id):[]');
  const startAdvLife = () => {
    const id = ADV[Math.floor(rng() * ADV.length)],
      g = ['m', 'w'][Math.floor(rng() * 2)];
    run(
      `advStart27(${JSON.stringify(id)},'Testperson','',${JSON.stringify(g)});if(typeof shellMounted!=="undefined")shellMounted=false;view="home";tab="";forceClose();render();`,
    );
    return 'NEUES ABENTEUER ' + id + ' ' + g;
  };
  const startLife = () => {
    if (ADV.length && rng() < 0.2) return startAdvLife();
    if (HIST && rng() < 0.3) return startHistLife();
    const startYear = rng() < 0.6 ? [1500, 1700, 1800, 1900, 1950, 2000][Math.floor(rng() * 6)] : undefined;
    const countries = COUNTRIES.filter((k) => !startYear || (FOUNDED[k] || 0) <= startYear);
    const cfg = {
      name: 'Testperson ' + Math.floor(rng() * 1000),
      startYear,
      country: countries[Math.floor(rng() * countries.length)],
      gender: ['m', 'w', 'd'][Math.floor(rng() * 3)],
      age: [0, 0, 6, 18, 30][Math.floor(rng() * 5)],
      cash: [0, 5000, 1e6][Math.floor(rng() * 3)],
      royalMode: rng() < 0.4 ? ['heir', 'monarch'][Math.floor(rng() * 2)] : undefined,
    };
    ctx.__cfg = cfg;
    run(
      's=newLife(__cfg);ensureLife(s);if(typeof shellMounted!=="undefined")shellMounted=false;view="home";tab="";forceClose();render();',
    );
    return 'NEUES LEBEN ' + JSON.stringify(cfg);
  };

  const lines = [],
    errors = new Map(),
    tried = new Map();
  let lives = 0;
  run('render()');
  for (let step = 0; step < STEPS; step++) {
    now += 1000;
    let action,
      error = '';
    const alive = run('!!(s&&s.alive)');
    const dialogHTML = doc.querySelector('#dialogs').innerHTML;
    let options = clickables(dialogHTML);
    if (!options.length) options = clickables(visibleHTML(doc));
    options = [...new Set(options)].sort();
    const ageable = options.includes('nextYear()');
    if (!run('!!s') || (!alive && rng() < 0.3) || !options.length || rng() < 0.004) {
      action = startLife();
      lives++;
    } else if (ageable && !dialogHTML && rng() < 0.3) action = 'nextYear()';
    else {
      // Neugier: Selten geklickte Aktionen werden bevorzugt, damit möglichst viel vom Spiel erreicht wird.
      const kind = (o) => (o.match(/^[\w$.]+/) || [o])[0];
      const curious = rng() < 0.5;
      const weights = options.map((o) => (curious ? 1 / (1 + (tried.get(kind(o)) || 0)) : 1));
      let r = rng() * weights.reduce((a, b) => a + b, 0),
        i = 0;
      while (i < options.length - 1 && (r -= weights[i]) > 0) i++;
      action = options[i];
      tried.set(kind(action), (tried.get(kind(action)) || 0) + 1);
    }
    if (!action.startsWith('NEUES ')) {
      ctx.__code = action;
      try {
        run(
          '(function(event){' +
            action +
            '\n}).call(document.querySelector("#__this"),{target:document.querySelector("#__this"),preventDefault(){},stopPropagation(){},key:"Enter"})',
        );
      } catch (e) {
        error = String((e && e.message) || e);
        const k = error + ' ← ' + action.slice(0, 80);
        errors.set(k, (errors.get(k) || 0) + 1);
      }
      flush();
    }
    const state = run('JSON.stringify([s,view,tab,typeof dialogLocked==="undefined"?0:dialogLocked])');
    const screen = [...doc.nodes.values()]
      .map((n) => n.sel + '=' + n.innerHTML + '|' + n.textContent)
      .join('\n');
    const sum = crypto.createHash('sha1').update(state).update(screen).digest('hex').slice(0, 12);
    lines.push(
      step +
        '\t' +
        sum +
        '\t' +
        (error ? 'FEHLER ' + error + '\t' : '') +
        action.slice(0, 160).replace(/\s+/g, ' '),
    );
  }
  return { lines, errors, lives, age: run('s?s.age:0') };
}

let failed = false;
const all = [];
for (const seed of SEEDS) {
  const r = play(seed);
  all.push('# Startwert ' + seed, ...r.lines);
  console.log(`Startwert ${seed}: ${STEPS} Klicks, ${r.lives} Leben, ${r.errors.size} verschiedene Fehler`);
  for (const [k, n] of [...r.errors].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`  ${n}× ${k}`);
  if (r.errors.size) failed = true;
}
if (TRACE) {
  fs.writeFileSync(TRACE, all.join('\n') + '\n');
  console.log('Protokoll:', TRACE);
}
if (failed && !TRACE) process.exitCode = 1;
else
  console.log(failed ? 'Hinweis: Fehler gefunden (siehe oben).' : 'PASS: Automatischer Spieler ohne Fehler.');
