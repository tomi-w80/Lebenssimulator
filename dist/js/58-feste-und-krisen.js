/* V28 Etappe 3: Feste sowie Missernten und Seuchen mit Entscheidungen (beide Modi).
   - Feste (einmal im Jahr): Geburtstagsfeier, runder Geburtstag oder Thronjubiläum, Hochzeitsfest, Krönungsfeier und
     Volksfest (Herrscher). Drei Größen; Wirkung auf Zufriedenheit, Familie, Ansehen, Untertanen und Nachbarhöfe.
   - Krisen: Missernten und Seuchen passend zur Epoche (Pest, Cholera, Spanische Grippe, Grippewellen). Du entscheidest:
     Vorräte anlegen, sparen oder helfen; Stadt abriegeln, fliehen oder bleiben und helfen. Vor 1950 können
     Angehörige sterben – je nach Entscheidung seltener oder häufiger.
   Geldwerte sind Spielwerte in heutigen Euro und werden mit price() in die Währung der Epoche umgerechnet. */

const y28 = (l) => (typeof eraYear === 'function' ? eraYear(l) : new Date().getFullYear());
const ruler28 = (l) => typeof iRule26 === 'function' && iRule26(l) && !l.hist26.regent;
const myState28 = (l) => (ruler28(l) ? l.hist26.w.t[myTerr26(l).id] : null);
const noble28 = (l) => ruler28(l) || !!l.royal || ['noble', 'heir', 'child'].includes(l.hist26?.role);
const rankBase28 = (l) => (ruler28(l) ? 2 : noble28(l) ? 1 : 0);

// ---------- Feste ----------
const FEAST_SIZES28 = [
  ['klein', 'Im kleinen Kreis', 1],
  ['gross', 'Großes Fest', 3],
  ['prunk', 'Prunkvoll', 8],
];
function recentWedding28(l) {
  const y = y28(l),
    kid = (l.family || [])
      .filter(
        (p) =>
          p.alive && p.role === 'child' && p.marriage20?.phase === 'married' && p.marriage20.year >= y - 1,
      )
      .sort((a, b) => b.marriage20.year - a.marriage20.year)[0];
  return kid || null;
}
function feasts28(l) {
  const y = y28(l),
    st = myState28(l),
    reign = st ? y - (st.since ?? y) : -1,
    list = [['geburtstag', '🎂', 'Geburtstagsfeier', 'Freunde und Familie feiern mit dir.']];
  if (l.age >= 30 && l.age % 10 === 0)
    list.push([
      'jubilaeum',
      '🎖️',
      l.age + '. Geburtstag',
      'Ein runder Geburtstag – ein Fest, an das man sich erinnert.',
    ]);
  if (st && reign > 0 && reign % 5 === 0)
    list.push([
      'thron',
      '🎖️',
      'Thronjubiläum (' + reign + ' Jahre)',
      'Hof und Untertanen feiern deine Regierung.',
    ]);
  const kid = recentWedding28(l);
  if (kid)
    list.push([
      'hochzeit',
      '💒',
      'Hochzeitsfest für ' + kid.name.split(' ')[0],
      'Die Familie feiert das junge Paar.',
    ]);
  else if (l.married) list.push(['hochzeit', '💒', 'Hochzeitstag', 'Ein Fest für deine Ehe.']);
  if (st && reign <= 1 && l.hist26.crowned28 !== st.since)
    list.push([
      'kroenung',
      '👑',
      'Krönungsfeier',
      'Die feierliche Amtsübernahme mit Gästen aus anderen Höfen.',
    ]);
  if (st)
    list.push([
      'volksfest',
      '🎪',
      'Volksfest',
      'Ein Fest für alle Untertanen – bezahlt aus der Staatskasse.',
    ]);
  return list;
}
const stateFeast28 = (k) => ['kroenung', 'volksfest'].includes(k);
function feastCost28(l, k, m) {
  const y = y28(l),
    r = rankBase28(l);
  if (stateFeast28(k)) {
    const st = myState28(l);
    return st ? Math.round(terrIncome26(st, myTerr26(l), y) * (k === 'kroenung' ? 0.08 : 0.04) * m) : 0;
  }
  return price(l, (y < 1900 ? [2000, 20000, 60000] : [500, 5000, 20000])[r] * m);
}
const feastCostLabel28 = (l, k, c) => (stateFeast28(k) ? fmt(price(l, c)) + ' aus der Staatskasse' : fmt(c));
function canPayFeast28(l, k, c) {
  return stateFeast28(k) ? (myState28(l)?.tr ?? 0) >= c : l.cash >= c;
}

function feastModal28() {
  if (!s?.alive || s.age < 16) return toast('Feste richtest du ab 16 Jahren aus.');
  if (s.used.fest28) return toast('Dieses Jahr hast du schon gefeiert.');
  modal(
    '🎉 Fest ausrichten',
    '<p class="small">Einmal im Jahr. Je größer das Fest, desto mehr Freude, Ansehen und Kontakte' +
      (ruler28(s) ? ' – große Feste laden auch Nachbarhöfe ein.' : '.') +
      '</p><div class="list26">' +
      feasts28(s)
        .map(
          ([k, i, n, d]) =>
            '<div class="detail-card"><b>' +
            i +
            ' ' +
            esc(n) +
            '</b><p class="small">' +
            esc(d) +
            '</p><div class="button-row">' +
            FEAST_SIZES28.map(([sz, label, m]) => {
              const c = feastCost28(s, k, m);
              return btn(
                label + ' · ' + feastCostLabel28(s, k, c),
                "feast28('" + k + "','" + sz + "')",
                sz === 'klein' ? 'secondary' : 'primary',
                !canPayFeast28(s, k, c),
              );
            }).join('') +
            '</div></div>',
        )
        .join('') +
      '</div>',
  );
}
function feast28(k, size) {
  const f = feasts28(s).find((x) => x[0] === k),
    sz = FEAST_SIZES28.find((x) => x[0] === size);
  if (!f || !sz || s.used.fest28 || !s.alive) return;
  const m = sz[2],
    c = feastCost28(s, k, m),
    st = myState28(s);
  if (!canPayFeast28(s, k, c))
    return toast(stateFeast28(k) ? 'Die Staatskasse reicht nicht.' : 'Dafür fehlt dir das Geld.');
  if (stateFeast28(k)) st.tr -= c;
  else spend(s, c, f[2]);
  s.used.fest28 = true;
  const w = Math.min(3, Math.ceil(m / 3)); // 1, 1, 3 – prunkvoll wirkt am stärksten
  s.happy = clamp(s.happy + 3 + 3 * w);
  for (const p of s.family.filter((p) => p.alive && typeof p.relation === 'number'))
    p.relation = clamp(p.relation + (k === 'hochzeit' && p === recentWedding28(s) ? 6 : 1) * w + 1);
  if (typeof advLive28 === 'function' && advLive28(s)) advRep27(s, 2 * w, f[2]);
  else if (s.age >= 18) s.fame = clamp((s.fame || 0) + w);
  const notes = [];
  if (st) {
    const sat = { volksfest: 4, kroenung: 3, thron: 3 }[k] ?? 1;
    st.sat = clamp(st.sat + sat * w);
    if (k === 'kroenung') s.hist26.crowned28 = st.since;
    if (m >= 3) {
      const guests = Object.keys(s.hist26.w.t)
        .filter(
          (id) => id !== s.hist26.terr && notable26(s, id) && s.hist26.w.t[id].r && !s.hist26.w.t[id].r.me,
        )
        .sort(() => Math.random() - 0.5)
        .slice(0, m >= 8 ? 4 : 2);
      for (const id of guests) s.hist26.w.t[id].rel = clamp(s.hist26.w.t[id].rel + 2 * w, -100, 100);
      if (guests.length)
        notes.push('Gäste aus ' + guests.map((id) => shortName26(HIST_DEF26[id]?.n || id)).join(', ') + '.');
    }
    chron26(
      s,
      f[1],
      f[2] + ' ' + inTerr26(myTerr26(s).n) + (m >= 8 ? ' – ein prunkvolles Fest.' : '.'),
      true,
    );
  } else addLog(s, f[1] + ' ' + f[2] + (m >= 8 ? ': ein prunkvolles Fest.' : '.'), 'Familie', 'good');
  forceClose();
  finish(f[2] + ' gefeiert.' + (notes.length ? ' ' + notes.join(' ') : ''));
}

// ---------- Missernten und Seuchen ----------
function plague28(y) {
  if (y >= 1347 && y <= 1352) return ['Der Schwarze Tod', 'an der Pest', 0.5];
  if (y < 1720) return ['Die Pest', 'an der Pest', 0.03];
  if (y < 1830) return ['Die Pocken', 'an den Pocken', 0.02];
  if (y < 1900) return ['Die Cholera', 'an der Cholera', 0.025];
  if (y === 1918 || y === 1919) return ['Die Spanische Grippe', 'an der Spanischen Grippe', 0.6];
  if (y < 1950) return ['Eine Grippewelle', 'an einer Grippe', 0.01];
  if (y === 2020 || y === 2021) return ['Eine Pandemie', 'an einem neuen Virus', 0.5];
  return ['Eine Grippewelle', 'an einer Grippe', 0.006];
}
const harvestChance28 = (y) => (y < 1800 ? 0.06 : y < 1900 ? 0.04 : y < 1950 ? 0.02 : 0.008);
const deadly28 = (y) => y < 1950;

function crisisEvent28(l, k) {
  const y = y28(l),
    r = ruler28(l),
    st = myState28(l),
    inc = st ? terrIncome26(st, myTerr26(l), y) : 0,
    land = r ? inTerr26(myTerr26(l).n) : 'in deiner Gegend',
    small = (eur) => price(l, (y < 1900 ? 1 : 0.25) * eur);
  if (k === 'ernte') {
    const modern = y >= 1950;
    return {
      kind: 'crisis28',
      k,
      icon: modern ? '☀️' : '🌾',
      title: modern ? 'Dürresommer' : 'Missernte',
      text: modern
        ? 'Ein Dürresommer lässt die Preise für Lebensmittel steigen. Viele Familien ' +
          land +
          ' kommen kaum über die Runden.'
        : 'Regen und Hagel haben die Ernte ' +
          land +
          ' vernichtet. Brot wird knapp und teuer – der Winter wird hart.',
      opts: [
        r
          ? {
              label: 'Vorräte aus der Staatskasse kaufen',
              desc: 'Die Speicher füllen – die Untertanen hungern nicht',
              fx: 'vorrat',
              state: Math.round(inc * 0.15),
            }
          : {
              label: 'Vorräte zukaufen',
              desc: 'Teuer, aber die Familie bleibt satt',
              fx: 'vorrat',
              cost: small(4000),
            },
        {
          label: 'Den Gürtel enger schnallen',
          desc: 'Kostet nichts, aber Hunger schwächt alle',
          fx: 'sparen',
        },
        r
          ? {
              label: 'Steuern erlassen und Speicher öffnen',
              desc: 'Großzügig – die Staatskasse leidet',
              fx: 'erlass',
              state: Math.round(inc * 0.25),
            }
          : {
              label: 'Nachbarn mit Brot helfen',
              desc: 'Du teilst, was du hast – man wird es dir danken',
              fx: 'teilen',
              cost: small(1500),
            },
      ],
    };
  }
  const [title, what] = plague28(y),
    old = deadly28(y);
  return {
    kind: 'crisis28',
    k,
    icon: old ? '☠️' : '🦠',
    title,
    what,
    text:
      title +
      ' bricht ' +
      (r ? inTerr26(myTerr26(l).n) : 'in deiner Stadt') +
      ' aus. ' +
      (old ? 'Ganze Straßen erkranken, viele sterben.' : 'Viele werden krank, Krankenhäuser sind voll.') +
      ' Was tust du?',
    opts: [
      r
        ? {
            label: 'Die Stadt abriegeln',
            desc: 'Tore schließen, Handel ruht – die Seuche breitet sich langsamer aus',
            fx: 'abriegeln',
            state: Math.round(inc * 0.1),
          }
        : {
            label: old ? 'Das Haus nicht verlassen' : 'Zu Hause bleiben',
            desc: 'Weniger Ansteckung, aber weniger Einnahmen',
            fx: 'abriegeln',
          },
      {
        label: old ? 'Aufs Land fliehen' : 'Aufs Land ausweichen',
        desc: 'Das sicherste für die Familie – andere bleiben zurück',
        fx: 'fliehen',
        cost: small(r ? 60000 : noble28(l) ? 20000 : 2500),
      },
      {
        label: 'Bleiben und Kranken helfen',
        desc: 'Gefährlich – aber die Leute vergessen das nie',
        fx: 'helfen',
      },
    ],
  };
}
const crisisRisk28 = {
  vorrat: 0,
  sparen: 0.03,
  erlass: 0,
  teilen: 0.01,
  abriegeln: 0.04,
  fliehen: 0.01,
  helfen: 0.08,
};
// Angehörige können sterben (vor 1950); Kleinkinder und Alte trifft es öfter.
function crisisDeaths28(l, risk, cause) {
  if (!risk || !deadly28(y28(l))) return [];
  const dead = [];
  for (const p of l.family.filter(
    (p) => p.alive && ['child', 'sibling', 'mother', 'father', 'gmom', 'gdad', 'grandchild'].includes(p.role),
  )) {
    const f = p.age < 5 || p.age >= 65 ? 2 : 1;
    if (Math.random() < risk * f) {
      p.cause27 = cause;
      inherit(l, p);
      if (!p.alive) dead.push(p);
    }
  }
  return dead;
}
function crisisPay28(l, o) {
  if (o.state != null) {
    const st = myState28(l);
    if (!st || st.tr < o.state) return false;
    st.tr -= o.state;
    return true;
  }
  if (o.cost) {
    if (l.cash < o.cost) return false;
    spend(l, o.cost, o.label);
  }
  return true;
}
const crisisOk28 = (l, o) =>
  o.state != null ? (myState28(l)?.tr ?? 0) >= o.state : !o.cost || l.cash >= o.cost;

function applyCrisis28(l, e, o) {
  const st = myState28(l),
    rep = (d) => {
      if (typeof advLive28 === 'function' && advLive28(l)) advRep27(l, d, e.title);
      else if (d > 0 && l.age >= 18) l.fame = clamp((l.fame || 0) + Math.ceil(d / 2));
    },
    sick = (chance, dmg) => {
      if (Math.random() < chance) {
        l.health = clamp(l.health - dmg);
        return true;
      }
      return false;
    },
    old = deadly28(y28(l));
  let text = '';
  if (e.k === 'ernte') {
    if (o.fx === 'vorrat') {
      if (st) st.sat = clamp(st.sat + 3);
      text = 'Die Vorräte reichen über den Winter.';
    } else if (o.fx === 'sparen') {
      l.health = clamp(l.health - 6);
      l.happy = clamp(l.happy - 6);
      if (st) st.sat = clamp(st.sat - 8);
      text = 'Ein harter Winter mit wenig Brot.';
    } else if (o.fx === 'erlass') {
      st.sat = clamp(st.sat + 10);
      rep(4);
      text = 'Die Untertanen loben deine Großzügigkeit.';
    } else {
      l.happy = clamp(l.happy + 3);
      rep(4);
      text = 'Die Nachbarn sind dir dankbar.';
    }
  } else {
    if (o.fx === 'abriegeln') {
      if (st) st.sat = clamp(st.sat - 2);
      else if (l.income > 0)
        spend(l, Math.min(l.cash, Math.round(l.income * 0.15)), 'Ausfall während der Seuche');
      text = sick(0.12, old ? 12 : 6)
        ? 'Trotz aller Vorsicht erkrankst du – und erholst dich langsam.'
        : 'Ihr übersteht die Seuche hinter verschlossenen Türen.';
    } else if (o.fx === 'fliehen') {
      if (st) st.sat = clamp(st.sat - 6);
      rep(-2);
      text = 'Auf dem Land seid ihr sicher. ' + (st ? 'Die Untertanen fühlen sich im Stich gelassen.' : '');
    } else {
      if (st) st.sat = clamp(st.sat + 6);
      rep(6);
      text = sick(old ? 0.45 : 0.3, old ? 18 : 8)
        ? 'Du pflegst Kranke und steckst dich an – du überlebst knapp. Die Leute vergessen das nie.'
        : 'Du pflegst Kranke und bleibst gesund. Die Leute vergessen das nie.';
    }
  }
  const dead = crisisDeaths28(
    l,
    crisisRisk28[o.fx],
    e.k === 'ernte' ? 'an Hunger und Entkräftung' : e.what || 'an der Seuche',
  );
  if (dead.length)
    text += ' ' + dead.map((p) => p.name).join(' und ') + (dead.length > 1 ? ' sterben.' : ' stirbt.');
  if (st) chron26(l, e.icon, e.title + ' ' + inTerr26(myTerr26(l).n) + ': ' + o.label + '.', true);
  else addLog(l, e.icon + ' ' + e.title + ': ' + text, 'Gesundheit', dead.length ? 'bad' : '');
  return text;
}

const yearAdvanceCrisis28 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceCrisis28(l, ...args);
  if (!l?.alive || l.age < 16 || args[0]?.events === false) return r;
  const y = y28(l);
  if (y - (l.crisis28Y ?? -99) < 4) return r;
  let k = null;
  if (Math.random() < plague28(y)[2]) k = 'seuche';
  else if (Math.random() < harvestChance28(y)) k = 'ernte';
  if (!k) return r;
  l.crisis28Y = y;
  const e = crisisEvent28(l, k);
  // Krisen vor gewöhnlichen Ereignissen zeigen – nur Abenteuer-Geschichten bleiben davor
  const all = [l.event, ...(l.eventQueue || [])].filter(Boolean),
    at = all.findIndex((x) => x.kind !== 'adv28');
  all.splice(at < 0 ? all.length : at, 0, e);
  l.event = all.shift();
  l.eventQueue = all;
  return r;
};
const applyEventCrisis28 = applyEvent;
applyEvent = function (l, i) {
  const e = l?.event;
  if (e?.kind !== 'crisis28') return applyEventCrisis28(l, i);
  const o = e.opts?.[i];
  if (!o || !crisisOk28(l, o) || !crisisPay28(l, o)) return;
  e.result28 = applyCrisis28(l, e, o);
  l.event = l.eventQueue?.shift() || null;
};
const resolveEventCrisis28 = resolveEvent;
resolveEvent = function (i) {
  const e = s?.event;
  if (e?.kind !== 'crisis28') return resolveEventCrisis28(i);
  const o = e.opts?.[i];
  if (!o || !crisisOk28(s, o))
    return toast(o?.state != null ? 'Die Staatskasse reicht nicht.' : 'Dafür fehlt dir das Geld.');
  applyEvent(s, i);
  forceClose();
  finish(e.result28 || 'Deine Entscheidung wurde festgehalten.');
};
const eventModalCrisis28 = eventModal;
eventModal = function () {
  const e = s?.event;
  if (e?.kind !== 'crisis28') return eventModalCrisis28();
  modal(
    e.icon + ' ' + e.title,
    '<div class="event-kicker"><span class="pill red">Krise · ' +
      y28(s) +
      '</span><span class="small">' +
      s.age +
      ' Jahre' +
      (s.eventQueue?.length ? ' · ' + s.eventQueue.length + ' weitere' : '') +
      '</span></div><p class="event-story">' +
      esc(e.text) +
      '</p><div class="event-choices">' +
      e.opts
        .map((o, i) => {
          const ok = crisisOk28(s, o),
            c =
              o.state != null
                ? fmt(price(s, o.state)) + ' aus der Staatskasse · '
                : o.cost
                  ? fmt(o.cost) + ' · '
                  : '';
          return (
            '<button class="option adv28-opt" onclick="resolveEvent(' +
            i +
            ')"' +
            disabled(!ok) +
            '><b>' +
            esc(o.label) +
            '</b><small>' +
            esc(c) +
            esc(ok ? o.desc : o.state != null ? 'Die Staatskasse reicht nicht' : 'Nicht genug Geld') +
            '</small></button>'
          );
        })
        .join('') +
      '</div>',
    { locked: true },
  );
};
// Einstieg: Aktivitäten (mobil und Desktop)
const simpleActivitiesFeast28 = simpleActivities;
simpleActivities = function (...args) {
  const html = simpleActivitiesFeast28(...args);
  if (!s?.alive || s.age < 16) return html;
  return (
    html +
    simpleGroup('Feste', [
      simpleItem(
        '🎉',
        'Fest ausrichten',
        s.used.fest28
          ? 'Dieses Jahr schon gefeiert'
          : 'Geburtstag, Jubiläum, Hochzeit' + (ruler28(s) ? ', Krönung, Volksfest' : ''),
        'feastModal28()',
        !!s.used.fest28,
      ),
    ])
  );
};
const activityViewFeast28 = activityView;
activityView = function (...args) {
  const html = activityViewFeast28(...args);
  if (!s?.alive || s.age < 16 || (tab && !['menu', 'overview'].includes(tab))) return html;
  return (
    html +
    simpleGroup('Feste', [
      simpleItem(
        '🎉',
        'Fest ausrichten',
        s.used.fest28 ? 'Dieses Jahr schon gefeiert' : 'Einmal im Jahr feiern',
        'feastModal28()',
        !!s.used.fest28,
      ),
    ])
  );
};
