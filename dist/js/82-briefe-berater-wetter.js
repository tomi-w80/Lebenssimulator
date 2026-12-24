/* Version 34, Etappe 2: Briefe, Berater mit Gesicht, Wetter und Ernten.
 *  - Wetter: Jedes Jahr ein Wetterbericht (gutes Erntejahr, strenger Winter, Dürre …). Er wirkt auf die
 *    Einnahmen und die Zufriedenheit der eigenen Länder, auf Gesundheit und Laune und bei Bauern auf den Ertrag.
 *  - Berater mit Gesicht: Minister (Modul 69) und Hofstaat (Modul 44) bekommen Porträts, altern und gehen in den
 *    Ruhestand. Im „Rat der Berater“ gibt jeder einen Ratschlag zur Lage, mit Knopf zur passenden Stelle.
 *  - Briefe: Herrscher, Untertanen, Verwandte und Freunde schreiben – Bitten um Kredite, Drohungen,
 *    Einladungen, Handels- und Heiratsangebote, Bittschriften, Geldsorgen, Geschenke. Du antwortest mit einer
 *    Auswahl. Unbeantwortete Bitten und Drohungen verfallen zum Jahreswechsel (mit kleinen Folgen). */

// Testgerät: ältere Tests mit festen Erwartungen schalten Wetter, neue Briefe und Ruhestand ab
var worldQuiet34 = false;
const hist34 = (l) => typeof isHist26 === 'function' && isHist26(l);
const hash34 = (str) => {
  let h = 2166136261;
  for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
};

// ---------- Wetter und Ernten ----------
const WEATHER34 = [
  { k: 'mild', i: '🌤️', n: 'Ein gewöhnliches Jahr', d: 'Das Wetter machte keine Sorgen.', w: 40, inc: 0 },
  {
    k: 'gut',
    i: '🌾',
    n: 'Gutes Erntejahr',
    nNow: 'Ein schöner Sommer',
    d: 'Ein warmer Frühling und ein sonniger Sommer – die Scheunen sind voll.',
    dNow: 'Viel Sonne, laue Abende – das Jahr tat allen gut.',
    w: 16,
    inc: 0.08,
    sat: 3,
    happy: 2,
  },
  {
    k: 'kalt',
    i: '❄️',
    n: 'Strenger Winter',
    d: 'Die Flüsse froren zu, Brennholz wurde knapp.',
    dNow: 'Wochenlanger Frost, hohe Heizkosten.',
    w: 12,
    inc: -0.04,
    sat: -2,
    health: -1,
    old: -3,
    cost: 400,
  },
  {
    k: 'nass',
    i: '🌧️',
    n: 'Verregneter Sommer',
    d: 'Das Korn verfaulte auf den Feldern.',
    dNow: 'Ein grauer, nasser Sommer.',
    w: 11,
    inc: -0.06,
    sat: -2,
    happy: -1,
  },
  {
    k: 'duerre',
    i: '☀️',
    n: 'Dürresommer',
    nNow: 'Trockener Sommer',
    d: 'Brunnen fielen trocken, die Ernte blieb mager.',
    dNow: 'Monatelang kaum Regen, die Wiesen wurden braun.',
    w: 9,
    inc: -0.1,
    sat: -4,
    health: -1,
  },
  {
    k: 'hitze',
    i: '🔥',
    n: 'Hitzesommer',
    d: 'Schwüle Wochen machten Alten und Kranken zu schaffen.',
    w: 6,
    inc: -0.02,
    old: -3,
  },
  {
    k: 'sturm',
    i: '🌪️',
    n: 'Schwere Unwetter',
    d: 'Stürme deckten Dächer ab und rissen Brücken fort.',
    w: 6,
    inc: -0.05,
    sat: -1,
    cost: 900,
  },
];
const weatherOf34 = (k) => WEATHER34.find((w) => w.k === k) || WEATHER34[0];
function rollWeather34() {
  let r = Math.random() * WEATHER34.reduce((n, w) => n + w.w, 0);
  for (const w of WEATHER34) if ((r -= w.w) < 0) return w;
  return WEATHER34[0];
}
function weatherText34(l, w) {
  const now = !hist34(l) && !(typeof isHistoric === 'function' && isHistoric(l));
  return { n: (now && w.nNow) || w.n, d: (now && w.dNow) || w.d };
}
function weatherYear34(l, w = worldQuiet34 ? WEATHER34[0] : rollWeather34()) {
  const y = eraYear(l),
    fx = [];
  l.weather34 = { y, k: w.k };
  if (hist34(l) && typeof myLands26 === 'function') {
    // Eigene Länder: Ernte wirkt auf Staatskasse und Stimmung
    let sum = 0;
    for (const tid of myLands26(l)) {
      const st = l.hist26.w.t[tid],
        t = terrAt26(tid, histYear26(l));
      if (!st || !t) continue;
      if (w.inc) sum += Math.round(terrIncome26(st, t, y) * w.inc);
      if (w.sat) st.sat = clamp(st.sat + w.sat);
    }
    // Gebucht wird nur in die gemeinsame Staatskasse (Kassen vereinter Länder fließen dort hinein)
    const main = typeof main30 === 'function' ? main30(l) : null;
    if (sum && main) main.tr = Math.round((main.tr || 0) + sum);
    else sum = 0;
    if (sum) fx.push('Staatskasse ' + (sum > 0 ? '+' : '−') + money26(Math.abs(sum)));
    if (w.sat && myLands26(l).length) fx.push('Zufriedenheit ' + (w.sat > 0 ? '+' : '') + w.sat);
    // Bauern spüren die Ernte im eigenen Beutel
    if (l.hist26.estate === 'peasant' && !myLands26(l).length && w.inc) {
      const a = Math.round(price(l, 20000) * Math.abs(w.inc) * 100) / 100;
      if (w.inc > 0) earn(l, a, 'Ernte');
      else spend(l, Math.min(a, Math.max(0, l.cash)), 'Missernte');
      fx.push('Ernte ' + (w.inc > 0 ? '+' : '−') + fmt(a));
    }
  } else if (
    w.cost &&
    l.age >= 18 &&
    (l.assets || []).some((a) => /wohnung|haus|villa/i.test(a.name || ''))
  ) {
    const a = Math.min(price(l, w.cost), Math.max(0, l.cash));
    if (a > 0) {
      spend(l, a, w.k === 'kalt' ? 'Heizkosten' : 'Sturmschäden');
      fx.push((w.k === 'kalt' ? 'Heizkosten ' : 'Reparaturen ') + fmt(a));
    }
  }
  if (w.health) l.health = clamp(l.health + w.health);
  if (w.old && l.age >= 60) l.health = clamp(l.health + w.old);
  if (w.happy) l.happy = clamp(l.happy + w.happy);
  if (w.k !== 'mild') {
    const t = weatherText34(l, w);
    addLog(
      l,
      w.i + ' ' + t.n + ': ' + t.d + (fx.length ? ' (' + fx.join(', ') + ')' : ''),
      'Wetter',
      w.inc > 0 || w.happy > 0 ? 'good' : 'bad',
    );
  }
  return w;
}
function weatherLine34(l = s) {
  if (!l?.weather34 || l.weather34.y !== eraYear(l)) return '';
  const w = weatherOf34(l.weather34.k),
    t = weatherText34(l, w),
    eff = hist34(l) && w.inc && typeof myLands26 === 'function' && myLands26(l).length;
  return (
    '<div class="weather34 weather34-' +
    w.k +
    '"><span aria-hidden="true">' +
    w.i +
    '</span><span><b>' +
    esc(t.n) +
    '</b> ' +
    esc(t.d) +
    (eff ? ' <em>Einnahmen ' + (w.inc > 0 ? '+' : '−') + Math.round(Math.abs(w.inc) * 100) + ' %</em>' : '') +
    '</span></div>'
  );
}
if (typeof residenceCard34 === 'function') {
  const residenceCardW34 = residenceCard34;
  residenceCard34 = function (l = s) {
    const h = residenceCardW34(l),
      w = weatherLine34(l);
    return w && h ? h.replace(/<\/section>$/, w + '</section>') : h;
  };
}

// ---------- Berater mit Gesicht ----------
function personLook34(p, fallbackAge = 45) {
  const y = eraYear(s);
  if (p.g == null) p.g = HIST_NAMES26?.w?.includes(String(p.n || '').split(' ')[0]) ? 'w' : 'm';
  if (p.b == null) p.b = y - (fallbackAge + (hash34(p.n) % 18) - 6);
  return {
    id: 'adv' + hash34(p.n + '|' + p.b),
    name: p.n,
    gender: p.g,
    age: Math.max(18, y - p.b),
    alive: true,
  };
}
const advPortrait34 = (p) => portraitFor(personLook34(p));
// Ratgeber: Minister (Staatskasse) und Hofstaat (privat)
const COUNCIL34 = [
  ['min', 'kanzler', 'Ordnung und Diplomatie'],
  ['min', 'kaemmerer', 'Finanzen'],
  ['min', 'marschall', 'Ruhe und Sicherheit'],
  ['court', 'adviser', 'Diplomatie'],
  ['court', 'treasurer', 'Finanzen'],
  ['court', 'marshal', 'Ansehen des Hofes'],
  ['court', 'tutor', 'Bildung der Kinder'],
  ['court', 'steward', 'Schloss und Besitz'],
];
function councilMembers34(l = s) {
  if (!hist34(l)) return [];
  const y = eraYear(l),
    min = l.hist26.min30 || {},
    court = typeof court26 === 'function' ? court26(l) : {};
  const out = [];
  for (const [src, k, topic] of COUNCIL34) {
    const p = src === 'min' ? min[k] : court[k];
    if (!p) continue;
    const title =
      src === 'min'
        ? typeof offName30 === 'function'
          ? offName30(k, y)
          : k
        : COURT26.find((r) => r.k === k)?.n(histYear26(l)) || k;
    out.push({ src, k, p, title, topic, skill: src === 'min' ? p.skill : p.c });
  }
  return out;
}
function advice34(l, m) {
  const y = eraYear(l),
    st = typeof main30 === 'function' ? main30(l) : null,
    t = typeof myTerr26 === 'function' ? myTerr26(l) : null,
    inc = st && t ? terrIncome26(st, t, y) : 0,
    w = l.weather34?.y === y ? weatherOf34(l.weather34.k) : null;
  const topic = {
    kanzler: 'dip',
    adviser: 'dip',
    kaemmerer: 'fin',
    treasurer: 'fin',
    marschall: 'calm',
    marshal: 'pres',
    tutor: 'edu',
    steward: 'home',
  }[m.k];
  let a = null;
  if (topic === 'fin' && st) {
    if (st.tr < inc * 0.5)
      a = {
        x: 'Die Staatskasse ist fast leer (' + money26(st.tr) + '). Höhere Steuern oder Sparen wären klug.',
        b: ['Steuern', 'taxModal30()'],
      };
    else if (w && w.inc < 0)
      a = {
        x: 'Nach dem ' + w.n + ' fehlen Einnahmen. Haltet die Ausgaben klein.',
        b: ['Haushalt', 'budgetModal30()'],
      };
    else if (st.tr > inc * 4)
      a = {
        x:
          'Die Kasse ist gut gefüllt (' +
          money26(st.tr) +
          '). Baut in der Residenzstadt – das bringt dauerhaft mehr.',
        b: ['Residenzstadt', 'resModal28()'],
      };
    else a = { x: 'Die Finanzen sind in Ordnung. Einnahmen etwa ' + money26(inc) + ' im Jahr.' };
  } else if (topic === 'fin') {
    a =
      l.cash < price(l, 2000)
        ? { x: 'Euer Privatvermögen ist knapp. Spart bei Hof und Festen.', b: ['Hofstaat', 'courtModal26()'] }
        : { x: 'Euer Vermögen ist sicher verwahrt.' };
  } else if (topic === 'dip') {
    const mine = typeof myLands26 === 'function' ? myLands26(l) : [];
    let worst = null;
    for (const [tid, x] of Object.entries(l.hist26.w?.t || {})) {
      if (mine.includes(tid) || !terrAt26(tid, histYear26(l)) || x.rel == null) continue;
      if (!worst || x.rel < worst.rel) worst = { tid, rel: x.rel };
    }
    if (worst && worst.rel < -10 && mine.length)
      a = {
        x:
          'Die Beziehung zu ' +
          shortName26(terrName26(worst.tid, histYear26(l))) +
          ' ist angespannt (' +
          worst.rel +
          '). Ein Staatsbesuch oder Geschenk würde helfen.',
        b: ['Diplomatie', 'diplomacyModal26()'],
      };
    else if (st && st.sat < 45)
      a = {
        x: 'Das Volk ist unzufrieden (' + st.sat + ' %). Ein Steuernachlass würde die Lage beruhigen.',
        b: ['Steuern', 'taxModal30()'],
      };
    else a = { x: 'Mit den Nachbarn steht es gut. Pflegt die Freundschaften.' };
  } else if (topic === 'calm') {
    a =
      st && st.sat < 40
        ? {
            x: 'Es gärt im Land (' + st.sat + ' % zufrieden). Seid wachsam und gerecht.',
            b: ['Steuern', 'taxModal30()'],
          }
        : { x: 'Im Land herrscht Ruhe.' };
  } else if (topic === 'pres') {
    const pr = typeof prestige26 === 'function' ? prestige26(l) : 50;
    a =
      pr < 35 && !l.used?.fest28
        ? {
            x: 'Der Hof wirkt bescheiden. Ein Fest würde das Ansehen heben.',
            b: ['Fest ausrichten', 'feastModal28()'],
          }
        : { x: 'Der Hof genießt Ansehen.' };
  } else if (topic === 'edu') {
    const kid = (typeof kids28 === 'function' ? kids28(l) : []).find(
      (k) => k.age >= 4 && k.age < 18 && (k.education23 ?? 50) < 65,
    );
    a = kid
      ? {
          x:
            kid.name.split(' ')[0] +
            ' (' +
            kid.age +
            ') sollte mehr lernen. Gebt dem Kind einen Lehrer oder eine Schule.',
          b: ['Erziehung', "eduModal28('" + kid.id + "')"],
        }
      : { x: 'Eure Kinder lernen fleißig.' };
  } else if (topic === 'home') {
    const r = typeof residence26 === 'function' ? residence26(l) : null;
    a =
      r && r.cond < 60
        ? {
            x: 'Das Schloss verfällt (Zustand ' + r.cond + ' %). Eine Renovierung lohnt sich.',
            b: ['Schlösser', 'castlesModal26()'],
          }
        : { x: 'Schloss und Güter sind gut in Schuss.' };
  }
  if (!a) a = { x: 'Ich habe nichts zu berichten.' };
  // Unfähige Ratgeber reden manchmal am Thema vorbei
  if (m.skill < 40 && hash34(m.p.n + y) % 3 === 0)
    a = { x: 'Ich … hm. Vielleicht sollten wir einfach abwarten.', vague: true };
  return a;
}
function councilModal34() {
  const l = s;
  if (!hist34(l)) return toast('Berater gibt es im historischen Modus.');
  const list = councilMembers34(l);
  modal(
    '🧭 Rat der Berater',
    (list.length
      ? '<p class="small">Deine Minister und Räte berichten zur Lage im Jahr ' +
        eraYear(l) +
        '. Fähige Berater geben bessere Ratschläge.</p>' +
        list
          .map((m) => {
            const a = advice34(l, m);
            return (
              '<div class="council34' +
              (a.vague ? ' vague' : '') +
              '">' +
              advPortrait34(m.p) +
              '<div><b>' +
              esc(m.p.n) +
              '</b><span class="small">' +
              esc(m.title) +
              ' · ' +
              Math.max(18, eraYear(l) - m.p.b) +
              ' Jahre · Fähigkeit ' +
              m.skill +
              '</span><p>„' +
              esc(a.x) +
              '“</p>' +
              (a.b
                ? '<div class="button-row">' + btn(a.b[0], 'forceClose();' + a.b[1], 'secondary') + '</div>'
                : '') +
              '</div></div>'
            );
          })
          .join('')
      : '<p>Du hast noch keine Minister oder Räte. Ernenne sie, dann beraten sie dich jedes Jahr.</p>') +
      '<div class="button-row">' +
      (typeof ministersModal30 === 'function' && main30(l)
        ? btn('Minister und Räte', 'ministersModal30()', 'secondary')
        : '') +
      (typeof canKeepCourt26 === 'function' && canKeepCourt26(l)
        ? btn('Hofstaat', 'courtModal26()', 'secondary')
        : '') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
// Porträts in den Fenstern „Hofstaat“ und „Minister und Räte“
function injectPortraits34(marker, rows, cands) {
  const d = typeof $ === 'function' ? $('#dialogs') : null;
  if (!d?.innerHTML || d.innerHTML.includes('adv34')) return;
  const parts = d.innerHTML.split(marker);
  if (parts.length < 2) return;
  d.innerHTML =
    parts[0] +
    parts
      .slice(1)
      .map((part, i) => {
        const p = rows[i];
        return marker + (p ? '<span class="adv34">' + advPortrait34(p) + '</span>' : '') + part;
      })
      .join('');
}
if (typeof courtModal26 === 'function') {
  const courtModalAdv34 = courtModal26;
  courtModal26 = function (open) {
    const r = courtModalAdv34(open);
    if (s && hist34(s)) {
      const c = court26(s);
      injectPortraits34(
        '<div class="court26"><div>',
        COURT26.map((x) => c[x.k] || null),
      );
    }
    return r;
  };
}
if (typeof ministersModal30 === 'function') {
  const ministersModalAdv34 = ministersModal30;
  ministersModal30 = function (...args) {
    const r = ministersModalAdv34(...args);
    if (s && hist34(s)) {
      const m = s.hist26.min30 || {};
      injectPortraits34(
        '<div class="min30">',
        OFFICES30.map((o) => m[o.k] || null),
      );
    }
    return r;
  };
}
if (typeof candModal30 === 'function') {
  const candModalAdv34 = candModal30;
  candModal30 = function (k) {
    const r = candModalAdv34(k);
    if (s && hist34(s)) injectPortraits34('<div class="adv27-venture">', minCands30(s, k));
    return r;
  };
}
// Bewerber für den Hofstaat bekommen Geschlecht und Alter
if (typeof hireList26 === 'function') {
  const hireListAdv34 = hireList26;
  hireList26 = function (l, k) {
    const list = hireListAdv34(l, k);
    for (const p of list) personLook34(p, 34);
    return list;
  };
}

// ---------- Briefe ----------
const lettersOf34 = (l = s) => (l ? (l.letters34 ||= []) : []);
const unread34 = (l = s) => lettersOf34(l).filter((x) => x.ans == null && x.y === eraYear(l)).length;
function newLetter34(l, kind, from, title, text, opts, data = {}) {
  l.letterSeq34 = (l.letterSeq34 || 0) + 1;
  const x = { id: 'b' + l.letterSeq34, y: eraYear(l), kind, from, title, text, opts, data, ans: null };
  lettersOf34(l).unshift(x);
  if (l.letters34.length > 30) l.letters34.length = 30;
  return x;
}
const famSender34 = (p, role) => ({ n: p.name, g: p.gender, age: p.age, pid: p.id, role });
function foreignSender34(l, tid) {
  const r = rulerOf26(l, tid);
  return r && !r.me && !r.fam
    ? {
        n: r.npc ? r.npc.n + (r.npc.s ? ' ' + r.npc.s : '') : r.name,
        g: r.g || 'm',
        age: r.age,
        tid,
        role: shortName26(terrName26(tid, histYear26(l))) + (r.npc?.h ? ' · ' + houseLabel26(r.npc.h) : ''),
      }
    : null;
}
function foreignCandidates34(l) {
  const mine = myLands26(l),
    y = histYear26(l);
  return Object.entries(l.hist26.w?.t || {})
    .filter(([tid, st]) => !mine.includes(tid) && st.r && !st.r.me && !st.r.fam && terrAt26(tid, y))
    .map(([tid, st]) => ({ tid, st }));
}
function letterSenderPortrait34(l, f) {
  const p = f.pid ? l.family.find((x) => x.id === f.pid) : null;
  if (p) return portraitFor(p);
  return portraitFor({
    id: 'brief' + hash34(f.n + f.role),
    name: f.n,
    gender: f.g || 'm',
    age: f.age || 45,
    alive: true,
  });
}

// Briefvorlagen: build(l) liefert einen Brief oder null; run(l, x, i) wertet die Antwort aus
const LETTERS34 = {
  kredit: {
    build(l) {
      const st0 = main30(l);
      if (!st0 || !gov30(l)) return null;
      const c = pick(foreignCandidates34(l).filter((x) => x.st.rel > -20));
      const f = c && foreignSender34(l, c.tid);
      if (!f) return null;
      const amount = Math.max(1, Math.round(terrIncome26(st0, myTerr26(l), eraYear(l)) * 0.15));
      return newLetter34(
        l,
        'kredit',
        f,
        'Bitte um ein Darlehen',
        'Verehrter Nachbar, unsere Kassen sind nach schweren Jahren leer. Könnt Ihr uns ' +
          money26(amount) +
          ' leihen? Wir zahlen in wenigen Jahren mit Zinsen zurück.',
        ['Darlehen gewähren (' + money26(amount) + ')', 'Höflich ablehnen'],
        { amount },
      );
    },
    run(l, x, i) {
      const st = l.hist26.w.t[x.from.tid],
        mine = main30(l);
      if (i === 0) {
        if (!mine || mine.tr < x.data.amount) return { err: 'Die Staatskasse reicht dafür nicht.' };
        mine.tr = Math.round(mine.tr - x.data.amount);
        if (st) st.rel = clamp(st.rel + 8, -100, 100);
        (l.hist26.loans34 ||= []).push({
          tid: x.from.tid,
          n: x.from.n,
          a: Math.round(x.data.amount * 1.2),
          due: eraYear(l) + rand(3, 6),
        });
        return {
          t: 'Du leihst ' + money26(x.data.amount) + '. ' + x.from.n + ' ist dir dankbar (Beziehung +8).',
        };
      }
      if (st) st.rel = clamp(st.rel - 3, -100, 100);
      return { t: 'Du lehnst ab. Beziehung −3.' };
    },
    lapse: 1,
  },
  drohung: {
    build(l) {
      if (!main30(l) || !gov30(l)) return null;
      const c = pick(foreignCandidates34(l).filter((x) => x.st.rel < 10));
      const f = c && foreignSender34(l, c.tid);
      if (!f) return null;
      const gift = price(l, 1500 + rand(0, 1500)),
        allies = (l.hist26.allies26 || []).length;
      return newLetter34(
        l,
        'drohung',
        f,
        'Ein drohender Brief',
        'Eure Leute haben unsere Grenzsteine versetzt und unsere Händler belästigt. Stellt das ab – sonst sehen wir uns gezwungen zu handeln.',
        [
          'Ein Geschenk schicken (' + fmt(gift) + ')',
          'Standhaft antworten',
          ...(allies ? ['Verbündete um Beistand bitten'] : []),
        ],
        { gift, allies },
      );
    },
    run(l, x, i) {
      const st = l.hist26.w.t[x.from.tid];
      if (i === 0) {
        if (l.cash < x.data.gift) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.gift, 'Geschenk');
        if (st) st.rel = clamp(st.rel + 6, -100, 100);
        return { t: 'Das Geschenk besänftigt ' + x.from.n + '. Beziehung +6.' };
      }
      if (i === 1) {
        l.rep = clamp((l.rep || 0) + 2);
        if (st) st.rel = clamp(st.rel - 6, -100, 100);
        return { t: 'Du antwortest stolz. Dein Ansehen steigt (+2), die Beziehung leidet (−6).' };
      }
      for (const tid of l.hist26.allies26 || [])
        if (l.hist26.w.t[tid]) l.hist26.w.t[tid].rel = clamp(l.hist26.w.t[tid].rel + 1, -100, 100);
      if (st) st.rel = clamp(st.rel + 2, -100, 100);
      return { t: 'Deine Verbündeten stellen sich hinter dich. ' + x.from.n + ' lenkt ein.' };
    },
    lapse: 1,
  },
  einladung: {
    build(l) {
      if (!gov30(l)) return null;
      const c = pick(foreignCandidates34(l).filter((x) => x.st.rel >= 0));
      const f = c && foreignSender34(l, c.tid);
      if (!f) return null;
      const cost = price(l, 800 + rand(0, 800));
      return newLetter34(
        l,
        'einladung',
        f,
        'Einladung zum Fest',
        'Wir feiern die Hochzeit unseres Hauses mit Bankett, Musik und Feuerwerk. Es wäre uns eine Ehre, Euch an unserer Tafel zu sehen.',
        ['Annehmen (Reise ' + fmt(cost) + ')', 'Höflich absagen'],
        { cost },
      );
    },
    run(l, x, i) {
      const st = l.hist26.w.t[x.from.tid];
      if (i === 0) {
        if (l.cash < x.data.cost) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.cost, 'Reise');
        if (st) st.rel = clamp(st.rel + 6, -100, 100);
        l.happy = clamp(l.happy + 3);
        l.rep = clamp((l.rep || 0) + 1);
        return { t: 'Ein prächtiges Fest! Beziehung +6, Laune +3.' };
      }
      if (st) st.rel = clamp(st.rel - 1, -100, 100);
      return { t: 'Du sagst höflich ab.' };
    },
  },
  handel: {
    build(l) {
      if (!gov30(l)) return null;
      const c = pick(
        foreignCandidates34(l).filter((x) => !(l.hist26.trade26 || []).includes(x.tid) && x.st.rel > -10),
      );
      const f = c && foreignSender34(l, c.tid);
      return f
        ? newLetter34(
            l,
            'handel',
            f,
            'Ein Handelsvorschlag',
            'Unsere Kaufleute wünschen, frei in Euren Märkten zu handeln – und Eure in unseren. Schließen wir ein Abkommen? Beide Kassen würden profitieren.',
            ['Abkommen schließen', 'Ablehnen'],
          )
        : null;
    },
    run(l, x, i) {
      const st = l.hist26.w.t[x.from.tid];
      if (i === 0) {
        const tr = (l.hist26.trade26 ||= []);
        if (!tr.includes(x.from.tid)) tr.push(x.from.tid);
        if (st) {
          st.trade26 = true;
          st.rel = clamp(st.rel + 4, -100, 100);
        }
        return { t: 'Das Handelsabkommen gilt ab sofort. Jedes Jahr fließen Zölle in die Staatskasse.' };
      }
      return { t: 'Du lehnst ab.' };
    },
  },
  heirat: {
    build(l) {
      if (!gov30(l) || typeof myMatchKid26 !== 'function') return null;
      const c = pick(foreignCandidates34(l).filter((x) => x.st.rel > -10 && myMatchKid26(l, x.tid)));
      const f = c && foreignSender34(l, c.tid);
      if (!f) return null;
      const m = myMatchKid26(l, c.tid),
        k = c.st.r.k[m.i];
      return newLetter34(
        l,
        'heirat',
        f,
        'Ein Heiratsangebot',
        'Unser Haus und das Eure würden durch eine Ehe enger verbunden. Wir schlagen eine Verbindung zwischen ' +
          (k?.n || 'unserem Kind') +
          ' und ' +
          m.c.name.split(' ')[0] +
          ' vor.',
        ['Zusagen', 'Ablehnen'],
        { cid: m.c.id },
      );
    },
    run(l, x, i) {
      const st = l.hist26.w.t[x.from.tid];
      if (i === 1) {
        if (st) st.rel = clamp(st.rel - 2, -100, 100);
        return { t: 'Du lehnst das Angebot ab.' };
      }
      if (!myMatchKid26(l, x.from.tid)) return { err: 'Die Verbindung ist nicht mehr möglich.' };
      const keep = { ...l.used };
      l.used.dip26 = 0;
      delete l.used['dip26_' + x.from.tid];
      const before = l.family.find((p) => p.id === x.data.cid)?.married26;
      diplomacy26(x.from.tid, 'marriage');
      const after = l.family.find((p) => p.id === x.data.cid)?.married26;
      l.used = { ...keep, dip26: keep.dip26 || 0 };
      return after && !before
        ? { t: 'Die Ehe ist beschlossen.' }
        : { t: 'Du sagst zu – die Verhandlungen laufen.' };
    },
  },
  bittschrift: {
    build(l) {
      const st = main30(l);
      if (!st || !gov30(l)) return null;
      const city = (typeof resCity28 === 'function' && resCity28(l)) || myTerr26(l)?.c || 'der Stadt',
        cause = pick([
          'Ein Feuer hat die halbe Gasse zerstört',
          'Das Hochwasser hat die Mühlen fortgerissen',
          'Eine Viehseuche hat die Ställe geleert',
          'Hagel hat die Felder zerschlagen',
        ]),
        amount = Math.max(1, Math.round(terrIncome26(st, myTerr26(l), eraYear(l)) * 0.05)),
        g = pick(['m', 'm', 'w']);
      return newLetter34(
        l,
        'bittschrift',
        {
          n: pick(HIST_NAMES26[g]) + ' ' + pick(HIST_BURGHERS26),
          g,
          age: rand(40, 66),
          role: (eraYear(l) < 1800 ? 'Schultheiß' : 'Bürgermeister') + ' in ' + city,
        },
        'Bittschrift der Untertanen',
        cause + '. Wir bitten Euch untertänigst um Hilfe, damit die Familien den Winter überstehen.',
        ['Hilfe schicken (' + money26(amount) + ')', 'Steuern für ein Jahr erlassen', 'Ablehnen'],
        { amount },
      );
    },
    run(l, x, i) {
      const st = main30(l);
      if (!st) return { t: 'Du regierst nicht mehr.' };
      if (i === 0) {
        if (st.tr < x.data.amount) return { err: 'Die Staatskasse reicht dafür nicht.' };
        st.tr = Math.round(st.tr - x.data.amount);
        st.sat = clamp(st.sat + 6);
        l.rep = clamp((l.rep || 0) + 1);
        return { t: 'Die Hilfe kommt an. Zufriedenheit +6.' };
      }
      if (i === 1) {
        st.tr = Math.round(st.tr - x.data.amount * 0.6);
        st.sat = clamp(st.sat + 4);
        return {
          t: 'Der Steuererlass kostet ' + money26(Math.round(x.data.amount * 0.6)) + '. Zufriedenheit +4.',
        };
      }
      st.sat = clamp(st.sat - 4);
      return { t: 'Du lehnst ab. Zufriedenheit −4.' };
    },
    lapse: 2,
  },
  geld: {
    build(l) {
      const p = pick(
        l.family.filter(
          (q) => q.alive && ['child', 'sibling'].includes(q.role) && q.age >= 18 && (q.relation ?? 60) > 20,
        ),
      );
      if (!p) return null;
      const amount = price(l, rand(3, 15) * 100),
        why = pick([
          'Mein Dach ist undicht und der Winter kommt',
          'Ich habe Schulden beim Händler',
          'Ich möchte eine eigene Werkstatt eröffnen',
          'Die Arztrechnung ist hoch',
        ]);
      return newLetter34(
        l,
        'geld',
        famSender34(p, role(p)),
        'Ein Brief von ' + p.name.split(' ')[0],
        why + '. Kannst du mir ' + fmt(amount) + ' leihen? Ich wäre dir sehr dankbar.',
        ['Geld schicken (' + fmt(amount) + ')', 'Ablehnen'],
        { amount },
      );
    },
    run(l, x, i) {
      const p = l.family.find((q) => q.id === x.from.pid);
      if (i === 0) {
        if (l.cash < x.data.amount) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.amount, 'Familie');
        if (p) p.relation = clamp((p.relation ?? 60) + 10);
        return { t: x.from.n.split(' ')[0] + ' ist überglücklich. Beziehung +10.' };
      }
      if (p) p.relation = clamp((p.relation ?? 60) - 6);
      return { t: 'Du lehnst ab. Beziehung −6.' };
    },
  },
  geschenk: {
    build(l) {
      const p = pick(
        l.family.filter((q) => q.alive && ['grandparent', 'parent'].includes(q.role) && q.age >= 55),
      );
      if (!p) return null;
      const amount = price(l, rand(2, 8) * 100);
      return newLetter34(
        l,
        'geschenk',
        famSender34(p, role(p)),
        'Post von ' + p.name.split(' ')[0],
        'Ich denke oft an dich. Anbei ein kleines Geschenk – mach etwas Schönes daraus. In Liebe.',
        ['Dankesbrief schreiben'],
        { amount },
      );
    },
    run(l, x) {
      earn(l, x.data.amount, 'Geschenk');
      const p = l.family.find((q) => q.id === x.from.pid);
      if (p) p.relation = clamp((p.relation ?? 60) + 3);
      return { t: 'Du bedankst dich herzlich. +' + fmt(x.data.amount) + '.' };
    },
  },
  freund: {
    build(l) {
      const p = pick(l.family.filter((q) => q.alive && q.role === 'friend'));
      if (!p) return null;
      const cost = price(l, rand(1, 4) * 100);
      return newLetter34(
        l,
        'freund',
        famSender34(p, 'Freund'),
        'Einladung von ' + p.name.split(' ')[0],
        hist34(l)
          ? 'Komm doch zu uns aufs Land! Wir feiern das Erntefest mit Musik und Tanz.'
          : 'Ich feiere meinen Geburtstag – mit Grillen, Musik und den alten Leuten von früher. Kommst du?',
        ['Hingehen (' + fmt(cost) + ')', 'Absagen'],
        { cost },
      );
    },
    run(l, x, i) {
      const p = l.family.find((q) => q.id === x.from.pid);
      if (i === 0) {
        if (l.cash < x.data.cost) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.cost, 'Freizeit');
        l.happy = clamp(l.happy + 4);
        if (p) p.relation = clamp((p.relation ?? 60) + 6);
        return { t: 'Ein schöner Abend! Laune +4, Freundschaft +6.' };
      }
      if (p) p.relation = clamp((p.relation ?? 60) - 3);
      return { t: 'Du sagst ab.' };
    },
  },
  klassentreffen: {
    build(l) {
      if (hist34(l) || l.age < 25 || l.age > 70) return null;
      return newLetter34(
        l,
        'klassentreffen',
        { n: 'Das Orga-Team', g: 'w', age: l.age, role: 'Deine alte Schule' },
        'Klassentreffen!',
        'Nach so vielen Jahren wollen wir uns alle wiedersehen. Es gibt Essen, alte Fotos und viele Geschichten.',
        ['Hingehen', 'Nicht hingehen'],
      );
    },
    run(l, x, i) {
      if (i === 0) {
        l.happy = clamp(l.happy + 3);
        return { t: 'Lustig, wer alles kam! Laune +3.' };
      }
      return { t: 'Du bleibst zu Hause.' };
    },
  },
  grundherr: {
    build(l) {
      if (!hist34(l) || l.hist26.estate !== 'peasant' || myLands26(l).length || l.age < 18) return null;
      const amount = price(l, rand(2, 5) * 100),
        g = 'm';
      return newLetter34(
        l,
        'grundherr',
        {
          n: pick(HIST_NAMES26[g]) + ' von ' + pick(HIST_NOBLE_FAMILIES26),
          g,
          age: rand(40, 65),
          role: 'Grundherr',
        },
        'Forderung des Grundherrn',
        'Für den Bau der neuen Mühle verlange ich von jedem Hof eine zusätzliche Abgabe von ' +
          fmt(amount) +
          '.',
        ['Zahlen (' + fmt(amount) + ')', 'Um Aufschub bitten'],
        { amount },
      );
    },
    run(l, x, i) {
      if (i === 0) {
        if (l.cash < x.data.amount) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.amount, 'Abgabe');
        return { t: 'Du zahlst. Der Grundherr ist zufrieden.' };
      }
      if (Math.random() < 0.5) return { t: 'Der Grundherr gewährt Aufschub bis nach der Ernte.' };
      l.happy = clamp(l.happy - 4);
      return { t: 'Der Grundherr ist verärgert – sein Vogt schaut nun öfter vorbei. Laune −4.' };
    },
  },
  zunft: {
    build(l) {
      if (!hist34(l) || l.hist26.estate !== 'burgher' || l.age < 22 || l.zunft34) return null;
      const amount = price(l, rand(4, 9) * 100),
        g = 'm';
      return newLetter34(
        l,
        'zunft',
        {
          n: pick(HIST_NAMES26[g]) + ' ' + pick(HIST_BURGHERS26),
          g,
          age: rand(45, 70),
          role: 'Zunftmeister',
        },
        'Einladung der Zunft',
        'Die Meister unserer Zunft haben von deinem Fleiß gehört. Gegen eine Aufnahmegebühr von ' +
          fmt(amount) +
          ' wärst du einer von uns.',
        ['Beitreten (' + fmt(amount) + ')', 'Ablehnen'],
        { amount },
      );
    },
    run(l, x, i) {
      if (i === 0) {
        if (l.cash < x.data.amount) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.amount, 'Zunft');
        l.zunft34 = eraYear(l);
        l.rep = clamp((l.rep || 0) + 3);
        return { t: 'Du bist jetzt Mitglied der Zunft. Ansehen +3.' };
      }
      return { t: 'Du bleibst unabhängig.' };
    },
  },
  // Nur aus anderen Ereignissen erzeugt
  rueckzahlung: {
    run(l, x, i) {
      const mine = main30(l),
        st = l.hist26.w.t[x.from.tid];
      if (x.data.ok) {
        if (mine) mine.tr = Math.round(mine.tr + x.data.a);
        return { t: money26(x.data.a) + ' fließen in die Staatskasse.' };
      }
      if (i === 0) {
        if (st) st.rel = clamp(st.rel + 6, -100, 100);
        return { t: 'Du erlässt die Schuld. ' + x.from.n + ' wird es dir nicht vergessen (Beziehung +6).' };
      }
      if (st) st.rel = clamp(st.rel - 8, -100, 100);
      if (Math.random() < 0.5 && mine) {
        mine.tr = Math.round(mine.tr + x.data.a / 2);
        return { t: 'Nach langem Drängen kommt die Hälfte zurück. Beziehung −8.' };
      }
      return { t: 'Es kommt nichts. Beziehung −8.' };
    },
  },
  abschied: {
    run(l, x, i) {
      if (i === 0 && x.data.pay) {
        if (l.cash < x.data.pay) return { err: 'Dafür fehlt dir das Geld.' };
        spend(l, x.data.pay, 'Ehrensold');
        l.rep = clamp((l.rep || 0) + 1);
        return { t: 'Ein großzügiger Abschied. Ansehen +1.' };
      }
      return { t: 'Du wünschst alles Gute.' };
    },
  },
};
function lettersYear34(l) {
  if (!l?.alive || l.age < 14) return;
  const y = eraYear(l);
  // Unbeantwortete Briefe verfallen
  for (const x of lettersOf34(l))
    if (x.ans == null && x.y < y) {
      const T = LETTERS34[x.kind];
      x.ans = -1;
      if (T?.lapse && x.opts.length) {
        try {
          const r = T.run(l, x, x.opts.length - 1);
          x.res = 'Unbeantwortet. ' + (r?.t || '');
        } catch (e) {
          x.res = 'Unbeantwortet.';
        }
      } else x.res = 'Unbeantwortet.';
    }
  // Fällige Darlehen
  if (hist34(l))
    for (const ln of [...(l.hist26.loans34 || [])])
      if (ln.due <= y) {
        l.hist26.loans34.splice(l.hist26.loans34.indexOf(ln), 1);
        const f = foreignSender34(l, ln.tid) || { n: ln.n, g: 'm', age: 50, tid: ln.tid, role: '' },
          ok = Math.random() < 0.75;
        newLetter34(
          l,
          'rueckzahlung',
          f,
          ok ? 'Das Darlehen kommt zurück' : 'Das Darlehen ist verloren?',
          ok
            ? 'Wie versprochen zahlen wir Euer Darlehen mit Zinsen zurück: ' +
                money26(ln.a) +
                '. Habt Dank für Eure Hilfe.'
            : 'Mit großem Bedauern müssen wir gestehen: Wir können das Darlehen über ' +
                money26(ln.a) +
                ' nicht zurückzahlen.',
          ok ? ['Danke'] : ['Schuld erlassen', 'Auf Zahlung bestehen'],
          { ok, a: ln.a },
        );
      }
  // Neue Briefe
  if (worldQuiet34) return;
  const pool =
    hist34(l) && typeof gov30 === 'function' && gov30(l)
      ? [
          'kredit',
          'drohung',
          'einladung',
          'handel',
          'heirat',
          'bittschrift',
          'bittschrift',
          'geld',
          'geschenk',
          'freund',
        ]
      : hist34(l)
        ? ['geld', 'geschenk', 'freund', 'grundherr', 'zunft', 'freund']
        : ['geld', 'geschenk', 'freund', 'freund', 'klassentreffen'];
  const n = Math.random() < 0.7 ? (Math.random() < 0.35 ? 2 : 1) : 0;
  for (let i = 0, tries = 0; i < n && tries < 8; tries++) {
    const k = pick(pool);
    if (lettersOf34(l).some((x) => x.y === y && x.kind === k)) continue;
    try {
      if (LETTERS34[k].build(l)) i++;
    } catch (e) {
      /* Brief passt nicht zur Lage */
    }
  }
}
function answerLetter34(id, i) {
  const l = s,
    x = lettersOf34(l).find((q) => q.id === id);
  if (!x || x.ans != null || !x.opts[i]) return;
  const r = LETTERS34[x.kind]?.run(l, x, i) || { t: '' };
  if (r.err) return toast(r.err);
  x.ans = i;
  x.res = r.t;
  addLog(l, '✉️ Antwort an ' + x.from.n + ': ' + x.opts[i] + '. ' + (r.t || ''), 'Briefe');
  lettersModal34(id);
  finish(r.t || 'Brief beantwortet.');
}
function lettersModal34(id) {
  const l = s;
  if (!l) return;
  const list = lettersOf34(l),
    hist = hist34(l) || (typeof isHistoric === 'function' && isHistoric(l));
  const x = id ? list.find((q) => q.id === id) : null;
  if (x) {
    const place = hist ? myTerr26?.(l)?.c || l.city || '' : '';
    modal(
      '✉️ ' + x.title,
      '<article class="letter34' +
        (hist ? ' parchment' : '') +
        '"><header>' +
        letterSenderPortrait34(l, x.from) +
        '<div><b>' +
        esc(x.from.n) +
        '</b><span>' +
        esc(x.from.role || '') +
        '</span><small>' +
        (place ? esc(place) + ', ' : '') +
        'im Jahr ' +
        x.y +
        '</small></div></header><p>' +
        esc(x.text) +
        '</p>' +
        (x.ans == null
          ? '<div class="letter34-opts">' +
            x.opts
              .map(
                (o, i) =>
                  '<button class="option" onclick="answerLetter34(\'' +
                  x.id +
                  "'," +
                  i +
                  ')">' +
                  esc(o) +
                  '</button>',
              )
              .join('') +
            '</div>'
          : '<p class="letter34-res">' +
            (x.ans >= 0 ? '<b>Deine Antwort:</b> ' + esc(x.opts[x.ans]) + '. ' : '') +
            esc(x.res || '') +
            '</p>') +
        '</article><div class="button-row">' +
        btn('Alle Briefe', 'lettersModal34()', 'secondary') +
        btn('Schließen', 'closeModal()') +
        '</div>',
    );
    return;
  }
  modal(
    '✉️ Briefe',
    (list.length
      ? '<div class="letters34-list">' +
        list
          .map(
            (q) =>
              '<button class="letters34-item' +
              (q.ans == null ? ' unread' : '') +
              '" onclick="lettersModal34(\'' +
              q.id +
              '\')">' +
              letterSenderPortrait34(l, q.from) +
              '<span><b>' +
              esc(q.title) +
              '</b><small>' +
              esc(q.from.n) +
              ' · ' +
              q.y +
              (q.ans == null ? ' · neu' : '') +
              '</small></span></button>',
          )
          .join('') +
        '</div>'
      : '<p class="empty">Noch keine Post.</p>') +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}
function lettersCard34(l = s) {
  const open = lettersOf34(l).filter((x) => x.ans == null && x.y === eraYear(l));
  if (!l?.alive || !open.length) return '';
  return (
    '<section class="card letters34-card"><div class="big27-head">✉️ ' +
    (open.length === 1 ? 'Ein neuer Brief' : open.length + ' neue Briefe') +
    '</div>' +
    open
      .map(
        (x) =>
          '<button class="letters34-item unread" onclick="lettersModal34(\'' +
          x.id +
          '\')">' +
          letterSenderPortrait34(l, x.from) +
          '<span><b>' +
          esc(x.title) +
          '</b><small>' +
          esc(x.from.n) +
          (x.from.role ? ' · ' + esc(x.from.role) : '') +
          '</small></span></button>',
      )
      .join('') +
    '</section>'
  );
}
const simpleHomeLetters34 = simpleHome;
simpleHome = function (...args) {
  return (s?.alive ? lettersCard34(s) : '') + simpleHomeLetters34(...args);
};
if (typeof achievementButton === 'function') {
  const achievementButtonLetters34 = achievementButton;
  achievementButton = function () {
    const n = s?.alive ? unread34(s) : 0;
    return (
      (s?.alive && lettersOf34(s).length
        ? '<button class="ghost achievement-trigger letters34-btn" onclick="lettersModal34()" aria-label="Briefe' +
          (n ? ': ' + n + ' neu' : '') +
          '" title="Briefe">✉️' +
          (n ? '<span>' + n + '</span>' : '') +
          '</button>'
        : '') + achievementButtonLetters34()
    );
  };
}
// Hof-Menü: Rat der Berater und Briefe
if (typeof dynHofItems26 === 'function') {
  const dynHofItemsAdv34 = dynHofItems26;
  dynHofItems26 = function () {
    let html = dynHofItemsAdv34();
    const n = councilMembers34(s).length;
    if (n || (typeof main30 === 'function' && main30(s)))
      html += simpleItem(
        '🧭',
        'Rat der Berater',
        n ? n + ' Berater geben Rat zur Lage' : 'Noch keine Berater ernannt',
        'councilModal34()',
      );
    return html;
  };
}

// ---------- Jahreswechsel ----------
const yearAdvance34 = yearAdvance;
yearAdvance = function (l, ...args) {
  const before = hist34(l) ? { ...(l.hist26.min30 || {}) } : {},
    courtBefore = hist34(l) && typeof court26 === 'function' ? { ...court26(l) } : {};
  const r = yearAdvance34(l, ...args);
  if (!l?.alive) return r;
  try {
    weatherYear34(l);
    if (hist34(l)) {
      const y = eraYear(l);
      // Hofstaat altert: Ruhestand ab 70
      const c = court26(l);
      for (const k of Object.keys(c)) {
        const p = c[k];
        personLook34(p);
        if (!worldQuiet34 && y - p.b >= 70 && Math.random() < 0.3) {
          delete c[k];
          const title = COURT26.find((q) => q.k === k)?.n(histYear26(l)) || '';
          chron26(l, '🧓', p.n + ' (' + title + ') geht in den Ruhestand.', true);
        }
      }
      // Abschiedsbriefe von Ministern und Hofstaat, die gegangen sind
      const gone = [
        ...Object.entries(before)
          .filter(([k]) => !l.hist26.min30?.[k])
          .map(([k, p]) => [p, offName30(k, y)]),
        ...Object.entries(courtBefore)
          .filter(([k]) => !court26(l)[k])
          .map(([k, p]) => [p, COURT26.find((q) => q.k === k)?.n(histYear26(l)) || '']),
      ];
      for (const [p, title] of gone.slice(0, 2)) {
        const f = { ...personLook34(p), n: p.n, g: p.g, role: 'ehemals ' + title },
          pay = price(l, 600);
        newLetter34(
          l,
          'abschied',
          { n: f.n, g: f.g, age: f.age, role: f.role },
          'Abschied von ' + p.n.split(' ')[0],
          'Ich danke Euch für die Jahre in Euren Diensten. Ich werde mich nun zurückziehen und Euch und Eurem Haus stets wohlgesonnen bleiben.',
          ['Ehrensold zahlen (' + fmt(pay) + ')', 'Alles Gute wünschen'],
          { pay },
        );
      }
    }
    lettersYear34(l);
  } catch (e) {
    console.warn('Version 34 Etappe 2', e);
  }
  return r;
};
