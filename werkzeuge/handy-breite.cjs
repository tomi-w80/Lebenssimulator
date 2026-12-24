// Prüft, ob auf schmalen Handys etwas seitlich übersteht (man müsste sonst hin- und herwischen).
// Nutzung (braucht Playwright mit Chromium und den laufenden Server):
//   PORT=8768 node server/server.js &
//   URL=http://127.0.0.1:8768/ VW=360 node werkzeuge/handy-breite.cjs
// VW = Bildschirmbreite in Pixeln (z. B. 320, 360, 393); VIEWS = Ansichten, durch Komma getrennt.
// Öffnet für ein normales Leben, ein Königshaus-Leben und einen historischen Herrscher jede Ansicht und jeden
// Eintrag darin und meldet alles, was breiter als der Bildschirm ist.
const { chromium, devices } = require('playwright');
const SETUPS = {
  normal:
    "s=newLife({name:'Anna Berger',country:'DE',city:'Berlin',cash:250000,age:35,gender:'w'});ensureLife(s);s.cash=123456789;",
  koenig:
    "s=newLife({name:'Ludwig Wittelsbach',country:'DE',city:'München',cash:0,age:40,gender:'m',royalMode:'monarch',royalLand:'BY'});ensureLife(s);",
  hist: "histCreating26={birth:1665,estate:'ruler',terr:'wernigerode',house:'Stolberg'};s=newLife({name:'Moritz von Germanien',country:'DE',city:'W',cash:0,age:40,gender:'m'});histCreating26=null;ensureLife(s);",
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    ...devices['Pixel 7'],
    viewport: { width: Number(process.env.VW || 360), height: 780 },
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(process.env.URL || 'http://127.0.0.1:8768/');
  await p.waitForTimeout(1000);

  let clicks = 0,
    seen = [];
  const W = await p.evaluate(() => innerWidth);
  const report = new Map();
  const check = async (where) => {
    const r = await p.evaluate((W) => {
      document.querySelectorAll('.confetti34,.toast').forEach((e) => e.remove());
      const out = [];
      const root = document.querySelector('.modal') || document.body;
      const docOv = document.documentElement.scrollWidth - W;
      const modalOv = document.querySelector('.modal')
        ? document.querySelector('.modal').scrollWidth - document.querySelector('.modal').clientWidth
        : 0;
      if (docOv > 1 || modalOv > 1) {
        for (const e of root.querySelectorAll('*')) {
          const rc = e.getBoundingClientRect();
          if (rc.width === 0) continue;
          let sc = false;
          for (let a = e.parentElement; a; a = a.parentElement) {
            const ox = getComputedStyle(a).overflowX;
            if ((ox === 'auto' || ox === 'scroll') && a !== root && a !== document.body) {
              sc = true;
              break;
            }
          }
          if (sc) continue;
          if (rc.right > W + 1 && !(e.parentElement && e.parentElement.getBoundingClientRect().right > W + 1))
            out.push(
              (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName) +
                ' ' +
                Math.round(rc.right - W) +
                'px «' +
                (e.textContent || '').trim().slice(0, 40) +
                '»',
            );
        }
      }
      return { docOv, modalOv, out: out.slice(0, 4) };
    }, W);
    if (r.docOv > 1 || r.modalOv > 1) report.set(where, r);
  };
  for (const [name, code] of Object.entries(SETUPS)) {
    await p.evaluate((c) => {
      localStorage.clear();
      eval(c);
      s.event = null;
      s.eventQueue = [];
      save();
      forceClose();
    }, code);
    const base = await p.evaluate(() => JSON.stringify(s));
    const views = (
      process.env.VIEWS || 'home,career,money,family,activity,politics,realm,school,health'
    ).split(',');
    for (const v of views) {
      await p.evaluate(
        ([b, v]) => {
          s = JSON.parse(b);
          ensureLife(s);
          forceClose();
          try {
            go(v);
          } catch (e) {}
        },
        [base, v],
      );
      await p.waitForTimeout(120);
      const cur = await p.evaluate(() => view);
      if (cur !== v && v !== 'home') continue;
      seen.push(name + ':' + v);
      await check(name + ' / ' + v);
      const n = await p.evaluate(
        () =>
          document.querySelectorAll('main [onclick], #app .simple-item[onclick], #app button[onclick]')
            .length,
      );
      for (let i = 0; i < Math.min(n, 60); i++) {
        const label = await p.evaluate(
          ([b, v, i]) => {
            s = JSON.parse(b);
            ensureLife(s);
            forceClose();
            go(v, '', false);
            const el = [
              ...document.querySelectorAll(
                'main [onclick], #app .simple-item[onclick], #app button[onclick]',
              ),
            ][i];
            if (!el) return null;
            const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
            if (/Jahr älter|Neues Leben|Löschen|Zurücksetzen|herunterladen|Datei/i.test(t)) return null;
            try {
              el.click();
            } catch (e) {}
            return t;
          },
          [base, v, i],
        );
        if (!label) continue;
        clicks++;
        await p.waitForTimeout(80);
        await check(name + ' / ' + v + ' → ' + label);
      }
    }
  }
  for (const [k, r] of report)
    console.log(k, '| Seite', r.docOv, '| Dialog', r.modalOv, '\n   ', r.out.join('\n    '));
  console.log('Ansichten:', seen.join(' '), 'Klicks:', clicks);
  console.log('Treffer:', report.size);
  process.exitCode = report.size ? 1 : 0;
  await b.close();
})();
