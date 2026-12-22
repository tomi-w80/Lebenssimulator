/* Version 29.3 – Stammbaum über alle Generationen.
 *
 * Bisher merkte sich das Spiel von früheren Generationen nur die gespielte Person. Ab jetzt führt jeder Spielstand
 * ein Familienbuch `l.tree293`, in das jedes Jahr alle Verwandten mit Geburts- und Sterbejahr, Ehepartnern, Eltern,
 * Kindern und Titeln eingetragen werden. Beim Generationswechsel wird das Buch weitergegeben – so bleiben auch
 * Geschwister, Schwiegerkinder, Neffen und Nichten früherer Generationen erhalten.
 *
 *   l.tree293 = { v, p: { Schlüssel: Person }, a: { alte ID: Schlüssel }, cur }
 *   Person    = { n Name, g Geschlecht, b Geburtsjahr, d Sterbejahr, da Sterbealter, par [Eltern], sp [Ehepartner],
 *                 me (gespielt), heir (Nachfolger), ruler, t Titel, h Haus, co Firma, fid ID in der Familie, ex }
 *   Gespielte Personen haben den Schlüssel „self:<Generation>“.
 *
 * Ältere Spielstände: Aus der Ahnenliste (`l.dynasty`) und der heutigen Familie wird nachgebaut, was bekannt ist.
 */
const TREE_ROLES293 = new Set([
  'partner',
  'ex',
  'child',
  'grandchild',
  'inlaw',
  'sibling',
  'mother',
  'father',
  'gmom',
  'gdad',
  'nephew',
]);
function tree293(l) {
  if (!l.tree293 || typeof l.tree293 !== 'object' || !l.tree293.p) l.tree293 = { v: 1, p: {}, a: {} };
  if (!l.tree293.a) l.tree293.a = {};
  return l.tree293;
}
function treeKey293(t, id) {
  let k = id;
  for (let i = 0; i < 8 && t.a[k] && t.a[k] !== k; i++) k = t.a[k];
  return k;
}
function treeRec293(t, key) {
  const r = (t.p[key] ||= { par: [], sp: [] });
  if (!Array.isArray(r.par)) r.par = [];
  if (!Array.isArray(r.sp)) r.sp = [];
  return r;
}
const treeAdd293 = (arr, k) => {
  if (k && !arr.includes(k)) arr.push(k);
};
function treeMarry293(t, a, b) {
  if (!a || !b || a === b) return;
  treeAdd293(treeRec293(t, a).sp, b);
  treeAdd293(treeRec293(t, b).sp, a);
}
function treeParent293(t, child, parent) {
  if (!child || !parent || child === parent) return;
  treeAdd293(treeRec293(t, child).par, parent);
}
// Gespielte Person mit einem anderen Schlüssel zusammenführen (z. B. Kind → „self:3“)
function treeMerge293(t, from, to) {
  if (!from || from === to || !t.p[from]) {
    if (from && from !== to) t.a[from] = to;
    return;
  }
  const a = t.p[from],
    b = treeRec293(t, to);
  for (const [k, v] of Object.entries(a)) if (k !== 'par' && k !== 'sp' && b[k] == null) b[k] = v;
  for (const k of a.par) treeAdd293(b.par, k);
  for (const k of a.sp) treeAdd293(b.sp, k);
  delete t.p[from];
  t.a[from] = to;
  for (const r of Object.values(t.p)) {
    r.par = r.par.map((k) => (k === from ? to : k));
    r.sp = r.sp.map((k) => (k === from ? to : k));
  }
}
const treeYear293 = (l) => (typeof eraYear === 'function' ? eraYear(l) : new Date().getFullYear());
function treeTitleOf293(l) {
  try {
    return typeof reviewTitle27 === 'function' ? reviewTitle27(l) || '' : '';
  } catch (e) {
    return '';
  }
}
function treeIsRuler293(l) {
  if (l.royal) return true;
  try {
    return (
      typeof isHist26 === 'function' &&
      isHist26(l) &&
      (l.hist26.role === 'ruler' || (typeof unitedLands27 === 'function' && unitedLands27(l).length > 0))
    );
  } catch (e) {
    return false;
  }
}
// Wer ist gerade Thronfolger bzw. Erbe des Hauses?
function treeHeir293(l) {
  try {
    if (l.royal?.rank === 0 && typeof royalHeir === 'function') return royalHeir(l);
    if (
      typeof isHist26 === 'function' &&
      isHist26(l) &&
      treeIsRuler293(l) &&
      typeof myHeirs26 === 'function'
    ) {
      const top =
        (typeof unitedLands27 === 'function' && unitedLands27(l)[0]) ||
        terrAt26(l.hist26.terr, histYear26(l));
      return top ? myHeirs26(l, top)[0] || null : null;
    }
  } catch (e) {}
  return null;
}
function treeRoleParts293(p) {
  try {
    const r = typeof role === 'function' ? role(p) : '';
    const parts = String(r || '').split(' · ');
    return { rel: parts[0] || '', title: parts.slice(1).join(' · ') };
  } catch (e) {
    return { rel: '', title: '' };
  }
}

// Familienbuch mit dem heutigen Stand füllen
function treeSync293(l) {
  if (!l || !Array.isArray(l.family)) return null;
  const t = tree293(l),
    y = treeYear293(l),
    G = l.generation || 1,
    me = 'self:' + G;
  // Ahnenliste (auch aus älteren Spielständen) übernehmen – fehlende Angaben ergänzen, nichts überschreiben
  for (const d of l.dynasty || []) {
    if (!d || !(d.generation >= 1) || d.generation >= G) continue;
    const k = 'self:' + d.generation,
      r = treeRec293(t, k);
    // Die Ahnenliste ist maßgeblich für Name und Lebensdaten der gespielten Vorfahren
    if (d.name) r.n = d.name;
    if (d.ep) r.ep = d.ep; // V30: Beiname („der Reiche“)
    r.g = d.g || r.g || null;
    r.me = 1;
    if (Number.isFinite(d.year)) {
      r.d = d.year;
      r.b = d.year - (d.age || 0);
    }
    if (d.age != null) r.da = d.age;
    if (d.title) r.t ??= d.title;
    if (d.company) r.co ??= d.company;
    if (d.ruler) r.ruler = 1;
    if (d.generation > 1) {
      r.heir = 1;
      treeParent293(t, k, 'self:' + (d.generation - 1));
    }
  }
  if (G > 1 && t.p['self:' + (G - 1)]) treeParent293(t, me, 'self:' + (G - 1));
  // Du selbst
  const self = treeRec293(t, me);
  self.n = l.name;
  self.g = l.gender;
  self.me = 1;
  self.b ??= y - l.age;
  if (G > 1) self.heir = 1;
  if (l.alive) {
    self.d = null;
    self.da = null;
    const title = treeTitleOf293(l);
    if (title) self.t = title;
    if (treeIsRuler293(l)) self.ruler = 1;
    if (l.hist26?.house) self.h = l.hist26.house;
  } else {
    self.d ??= y;
    self.da = l.age;
  }
  // Schlüssel aller Verwandten
  const fam = l.family.filter((x) => x && TREE_ROLES293.has(x.role)),
    keyOf = new Map();
  for (const x of fam) {
    let k;
    if (String(x.id).startsWith('ancestor') && (x.role === 'mother' || x.role === 'father'))
      k = 'self:' + (G - 1);
    else if (String(x.id).startsWith('ancestor') && (x.role === 'gmom' || x.role === 'gdad'))
      k = 'self:' + (G - 2);
    if (k && G - (x.role === 'gmom' || x.role === 'gdad' ? 2 : 1) >= 1) t.a[x.id] = k;
    keyOf.set(x, treeKey293(t, x.id));
  }
  const K = (id) => (id == null ? null : treeKey293(t, id));
  const own = new Set(['self', 'child', 'grandchild', 'sibling', 'father']);
  for (const x of fam) {
    const k = keyOf.get(x),
      r = treeRec293(t, k),
      st = x.story25;
    r.n = x.name;
    r.g = x.gender;
    if (!k.startsWith('self:')) r.fid = x.id;
    if (r.b == null) r.b = Number.isFinite(st?.born) ? st.born : x.alive ? y - x.age : null;
    if (x.alive) {
      r.d = null;
      r.da = null;
    } else {
      r.da = x.deathAge ?? x.age;
      if (r.d == null) r.d = Number.isFinite(st?.died) ? st.died : r.b != null ? r.b + r.da : null;
    }
    if (x.house26) r.h = x.house26;
    else if (own.has(x.role) && l.hist26?.house && typeof noble26 === 'function' && noble26(l))
      r.h ??= l.hist26.house;
    if (x.alive && !k.startsWith('self:')) {
      const { title } = treeRoleParts293(x);
      if (title) r.t = title;
    }
    if (x.role === 'ex') r.ex = 1;
  }
  const parents = fam.filter((x) => x.role === 'father' || x.role === 'mother'),
    grand = fam.filter((x) => x.role === 'gmom' || x.role === 'gdad'),
    mainParent =
      parents.find((x) => String(x.id).startsWith('ancestor')) ||
      parents.find((x) => x.role === 'father') ||
      parents[0];
  for (const x of parents) treeParent293(t, me, keyOf.get(x));
  if (parents.length === 2) treeMarry293(t, keyOf.get(parents[0]), keyOf.get(parents[1]));
  // Großeltern paarweise: erstes Paar → Eltern des Vaters (bzw. des Elternteils aus der Stammlinie),
  // zweites Paar → Eltern des anderen Elternteils
  const gdads = grand.filter((x) => x.role === 'gdad'),
    gmoms = grand.filter((x) => x.role === 'gmom'),
    otherParent = parents.find((x) => x !== mainParent);
  for (let i = 0; i < Math.max(gdads.length, gmoms.length); i++) {
    const pair = [gdads[i], gmoms[i]].filter(Boolean),
      child = i === 0 ? mainParent : otherParent;
    if (pair.length === 2) treeMarry293(t, keyOf.get(pair[0]), keyOf.get(pair[1]));
    // Das Hauswappen trägt nur der Großvater aus der Stammlinie
    if (
      i === 0 &&
      gdads[0] &&
      mainParent?.role === 'father' &&
      l.hist26?.house &&
      typeof noble26 === 'function' &&
      noble26(l)
    )
      treeRec293(t, keyOf.get(gdads[0])).h ??= l.hist26.house;
    if (child) for (const x of pair) treeParent293(t, keyOf.get(child), keyOf.get(x));
  }
  for (const x of fam) {
    const k = keyOf.get(x);
    switch (x.role) {
      case 'partner':
      case 'ex':
        treeMarry293(t, me, k);
        break;
      case 'child':
        treeParent293(t, k, me);
        if (x.coParent) treeParent293(t, k, K(x.coParent));
        break;
      case 'grandchild':
      case 'nephew':
        if (x.parent || x.parent20) treeParent293(t, k, K(x.parent || x.parent20));
        if (x.coParent) treeParent293(t, k, K(x.coParent));
        break;
      case 'inlaw':
        if (x.spouseOf20) treeMarry293(t, k, K(x.spouseOf20));
        break;
      case 'sibling':
        for (const p of parents) treeParent293(t, k, keyOf.get(p));
        if (!parents.length && G > 1) treeParent293(t, k, 'self:' + (G - 1));
        break;
    }
    // Ehepartner, die nur in der Lebensgeschichte stehen (z. B. von Geschwistern)
    const ss = x.story25?.spouse;
    if (ss?.name && ['child', 'sibling', 'grandchild', 'nephew'].includes(x.role)) {
      const inFam = ss.id && l.family.some((p) => p.id === ss.id);
      const sk = inFam ? K(ss.id) : 'sp:' + k;
      if (!inFam) {
        const r = treeRec293(t, sk);
        r.n = ss.name;
        r.g ??= x.gender === 'w' ? 'm' : 'w';
        r.ext = 1;
        r.my ??= ss.y ?? null;
      }
      treeMarry293(t, k, sk);
    }
  }
  const h = treeHeir293(l);
  t.cur = h ? K(h.id) : null;
  return t;
}

// --- Generationen bestimmen ---
function treeGens293(t) {
  const gen = {};
  for (const [k, r] of Object.entries(t.p)) if (k.startsWith('self:')) gen[k] = Number(k.slice(5));
  if (!Object.keys(gen).length) return gen;
  const kids = {};
  for (const [k, r] of Object.entries(t.p)) for (const p of r.par) (kids[treeKey293(t, p)] ||= []).push(k);
  for (let pass = 0; pass < 40; pass++) {
    let changed = false;
    for (const [k, r] of Object.entries(t.p)) {
      if (gen[k] != null) continue;
      const pg = r.par.map((p) => gen[treeKey293(t, p)]).filter((v) => v != null),
        sg = r.sp.map((p) => gen[treeKey293(t, p)]).filter((v) => v != null),
        cg = (kids[k] || []).map((c) => gen[c]).filter((v) => v != null);
      const v = pg.length ? Math.max(...pg) + 1 : sg.length ? sg[0] : cg.length ? Math.min(...cg) - 1 : null;
      if (v != null) {
        gen[k] = v;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return gen;
}
const treeYears293 = (r) =>
  r.b != null && r.d != null
    ? r.b + '–' + r.d
    : r.b != null
      ? '* ' + r.b
      : r.d != null
        ? '† ' + r.d
        : r.da != null
          ? '† mit ' + r.da
          : '';
function treeHeirLabel293(l, r) {
  const g = r.g === 'w' ? 1 : 0;
  if (r.t && /prinz|erbe|erbin|thronfolg/i.test(r.t)) return r.t.split(' · ')[0];
  if (treeIsRuler293(l)) return g ? 'Thronfolgerin' : 'Thronfolger';
  return g ? 'Erbin' : 'Erbe';
}
function treeAvatar293(l, k, r) {
  try {
    if (k === 'self:' + (l.generation || 1) && typeof portraitFor === 'function') return portraitFor(l);
    if (r.fid && typeof portraitFor === 'function') {
      const p = l.family.find((x) => x.id === r.fid);
      if (p) return portraitFor(p);
    }
    if (k.startsWith('self:') && typeof ancestorPortrait27 === 'function') {
      const d = (l.dynasty || []).find((x) => 'self:' + x.generation === k);
      if (d) return ancestorPortrait27(d);
    }
  } catch (e) {}
  return r.g === 'w' ? '👩' : '👨';
}
function treeArms293(l, r, px) {
  if (!r.h || typeof houseArms292 !== 'function' || typeof isHist26 !== 'function' || !isHist26(l)) return '';
  const a = houseArms292(r.h, l);
  return a ? '<span class="arms292-tree">' + armsSVG29(a, px) + '</span>' : '';
}
// Lebt die Person heute (und gehört zur heutigen Familie)? Von früheren Verwandten kennt man nur das Geburtsjahr.
function treeAliveNow293(l, k, r) {
  if (r.b == null || r.d != null || r.da != null) return false;
  if (k === 'self:' + (l.generation || 1)) return !!l.alive;
  return !!(r.fid && l.family.some((x) => x.id === r.fid && x.alive));
}
function treeOpen293(l, r) {
  return r.fid && l.family.some((x) => x.id === r.fid)
    ? ' onclick="personModal(' + JSON.stringify(r.fid).replace(/"/g, '&quot;') + ')"'
    : '';
}
function treeRel293(l, k, r) {
  if (k === 'self:' + (l.generation || 1)) return 'Du';
  const p = r.fid && l.family.find((x) => x.id === r.fid);
  if (p) return treeRoleParts293(p).rel;
  return '';
}
function treeSpouseLine293(l, t, k) {
  const r = t.p[k];
  return r.sp
    .map((s) => treeKey293(t, s))
    .filter((s, i, a) => t.p[s] && a.indexOf(s) === i)
    .map((s) => {
      const q = t.p[s],
        rel = treeRel293(l, s, q),
        sub = [rel, q.t && !/^(Ehefrau|Ehemann|Partner)/.test(q.t) ? q.t : ''].filter(Boolean).join(' · ');
      return (
        '<span class="tree293-sp"' +
        treeOpen293(l, q) +
        '>⚭ ' +
        esc(q.n || '?') +
        (treeYears293(q) ? ' <i>' + esc(treeYears293(q)) + '</i>' : '') +
        (q.ex ? ' <i>(geschieden)</i>' : '') +
        (sub ? '<br><small>' + esc(sub) + '</small>' : '') +
        '</span>'
      );
    })
    .join('');
}
function treeCard293(l, t, k, line) {
  const r = t.p[k],
    G = l.generation || 1,
    me = k === 'self:' + G,
    dead = r.d != null || r.da != null,
    heirNow = t.cur === k,
    rel = treeRel293(l, k, r),
    crown = r.ruler ? '👑 ' : heirNow ? '⭐ ' : '';
  const labels = [];
  if (rel && !(me && rel === 'Du' && false)) labels.push(rel);
  if (heirNow) labels.push(treeHeirLabel293(l, r));
  else if (r.t) labels.push(r.t);
  else if (r.me && r.heir && !me) labels.push(r.g === 'w' ? 'Erbin der Familie' : 'Erbe der Familie');
  const open = treeOpen293(l, r);
  return (
    '<div class="tree293-card' +
    (me ? ' me' : '') +
    (dead ? ' dead' : '') +
    (line.has(k) ? ' line293' : '') +
    (heirNow ? ' heir293' : '') +
    '"' +
    (open ? ' role="button" tabindex="0"' + open : '') +
    '><span class="tree293-pic"><span class="tree293-avatar">' +
    treeAvatar293(l, k, r) +
    '</span>' +
    treeArms293(l, r, 18) +
    '</span><span class="tree293-text"><b>' +
    crown +
    esc((r.n || '?') + (r.ep ? ' ' + r.ep : '')) +
    '</b><span class="tree293-years">' +
    esc(treeYears293(r)) +
    (treeAliveNow293(l, k, r) ? ' · ' + (treeYear293(l) - r.b) + ' J.' : '') +
    '</span>' +
    (labels.length ? '<small>' + esc(labels.join(' · ')) + '</small>' : '') +
    (r.co ? '<small>🏢 ' + esc(r.co) + '</small>' : '') +
    treeSpouseLine293(l, t, k) +
    '</span></div>'
  );
}
// Eltern-Paar für die Überschrift: bei nur einem bekannten Elternteil mit genau einem Ehepartner beide nennen
function treeCouple293(t, par) {
  if (par.length !== 1) return par;
  const sp = t.p[par[0]].sp.map((s) => treeKey293(t, s)).filter((s) => t.p[s] && !t.p[s].ex);
  return sp.length === 1 ? [par[0], sp[0]] : par;
}
// „Kronprinz unter Karl · folgt 1537“ – wer wem nachgefolgt ist
function treeSuccession293(t, k, now) {
  const r = t.p[k];
  let pred = null;
  if (k.startsWith('self:') && Number(k.slice(5)) > 1) pred = t.p['self:' + (Number(k.slice(5)) - 1)];
  else if (now)
    pred = Object.entries(t.p).find(
      ([pk, p]) => pk.startsWith('self:') && p.me && p.d == null && p.da == null,
    )?.[1];
  if (!pred || (!r.heir && !now)) return '';
  const first = esc((pred.n || '?').split(' ')[0]),
    w = r.g === 'w';
  const role = pred.ruler ? (w ? 'Kronprinzessin' : 'Kronprinz') : w ? 'Erbin' : 'Erbe';
  return (
    '<small class="tree293-succ">' +
    (now
      ? role + ' unter ' + first
      : role + ' unter ' + first + (pred.d != null ? ' · folgt ' + pred.d : '')) +
    '</small>'
  );
}
// Die Stammlinie: alle gespielten Personen und der heutige Thronfolger
function treeLine293(t, G) {
  const line = new Set();
  for (const k of Object.keys(t.p)) if (k.startsWith('self:')) line.add(k);
  if (t.cur) line.add(t.cur);
  return line;
}
function treeHtml293(l) {
  const t = treeSync293(l);
  if (!t) return '';
  const G = l.generation || 1,
    gen = treeGens293(t),
    line = treeLine293(t, G),
    keys = Object.keys(t.p).filter((k) => gen[k] != null);
  // Wer wird als eigene Karte gezeigt, wer nur als Ehepartner?
  const hasPar = (k) => t.p[k].par.some((p) => t.p[treeKey293(t, p)]);
  const order = (a, b) =>
    (t.p[b].me ? 1 : 0) - (t.p[a].me ? 1 : 0) ||
    (hasPar(b) ? 1 : 0) - (hasPar(a) ? 1 : 0) ||
    (t.p[a].b ?? 9999) - (t.p[b].b ?? 9999);
  const shown = new Set(),
    attached = new Set();
  for (const k of [...keys].sort(order)) {
    if (attached.has(k)) continue;
    const r = t.p[k];
    if (!r.me && !hasPar(k) && r.sp.some((s) => shown.has(treeKey293(t, s)))) {
      attached.add(k);
      continue;
    }
    shown.add(k);
    for (const s of r.sp) {
      const sk = treeKey293(t, s);
      if (t.p[sk] && !t.p[sk].me && !hasPar(sk)) attached.add(sk);
    }
  }
  const gens = [...new Set([...shown].map((k) => gen[k]))].sort((a, b) => a - b);
  const genName = (g) =>
    g >= 1 ? g + '. Generation' : g === 0 ? 'Vorfahren' : g === -1 ? 'Ahnen' : 'Frühere Ahnen';
  const lineList = [...line]
    .filter((k) => t.p[k])
    .sort((a, b) => (gen[a] ?? 0) - (gen[b] ?? 0) || (a.startsWith('self:') ? -1 : 1));
  const ruled = lineList.some((k) => t.p[k].ruler);
  const lineHtml =
    '<section class="tree293-line"><h3>' +
    (ruled ? '👑 Linie der Thronfolger' : '🌳 Stammlinie') +
    '</h3><ol>' +
    lineList
      .map((k) => {
        const r = t.p[k],
          now = k === t.cur;
        return (
          '<li class="' +
          (k === 'self:' + G ? 'me' : '') +
          (now ? ' heir293' : '') +
          '"><b>' +
          (r.ruler ? '👑 ' : now ? '⭐ ' : '') +
          esc((r.n || '?') + (r.ep ? ' ' + r.ep : '')) +
          '</b> <span class="tree293-years">' +
          esc(treeYears293(r)) +
          '</span><small>' +
          esc(
            [gen[k] >= 1 ? gen[k] + '. Generation' : '', now ? treeHeirLabel293(l, r) : r.t || '']
              .filter(Boolean)
              .join(' · '),
          ) +
          '</small>' +
          treeSuccession293(t, k, now) +
          '</li>'
        );
      })
      .join('') +
    '</ol>' +
    (t.cur ? '' : G > 0 && l.alive ? '<p class="small">Noch kein Erbe bestimmt.</p>' : '') +
    '</section>';
  const body = gens
    .map((g) => {
      const people = [...shown].filter((k) => gen[k] === g);
      // Nach Eltern-Paaren gruppieren
      const groups = new Map();
      for (const k of people) {
        const par = t.p[k].par
          .map((p) => treeKey293(t, p))
          .filter((p, i, a) => t.p[p] && a.indexOf(p) === i)
          .sort((a, b) => (t.p[b].me ? 1 : 0) - (t.p[a].me ? 1 : 0));
        const gk = par.join('+');
        if (!groups.has(gk)) groups.set(gk, { par, list: [] });
        groups.get(gk).list.push(k);
      }
      const years = people.map((k) => t.p[k].b).filter((v) => v != null);
      return (
        '<section class="tree293-gen' +
        (people.some((k) => line.has(k)) ? ' has-line' : '') +
        '"><h3>' +
        esc(genName(g)) +
        (years.length
          ? ' <span class="tree293-years">· geboren ' +
            Math.min(...years) +
            (years.length > 1 && Math.max(...years) !== Math.min(...years) ? '–' + Math.max(...years) : '') +
            '</span>'
          : '') +
        '</h3>' +
        [...groups.values()]
          .sort(
            (a, b) => (b.list.some((k) => line.has(k)) ? 1 : 0) - (a.list.some((k) => line.has(k)) ? 1 : 0),
          )
          .map(
            (gr) =>
              '<div class="tree293-group">' +
              (gr.par.length
                ? '<p class="tree293-of">Kinder von ' +
                  treeCouple293(t, gr.par)
                    .map((p) => esc((t.p[p].n || '?').split(' ')[0]))
                    .join(' ⚭ ') +
                  '</p>'
                : '') +
              '<div class="tree293-cards">' +
              gr.list
                .sort(
                  (a, b) =>
                    (line.has(b) ? 1 : 0) - (line.has(a) ? 1 : 0) || (t.p[a].b ?? 9999) - (t.p[b].b ?? 9999),
                )
                .map((k) => treeCard293(l, t, k, line))
                .join('') +
              '</div></div>',
          )
          .join('') +
        '</section>'
      );
    })
    .join('');
  const total = shown.size + attached.size;
  return (
    '<div class="tree293">' +
    '<p class="small">' +
    gens.filter((g) => g >= 1).length +
    ' Generationen · ' +
    total +
    ' Personen · 👑 Herrscher · ⭐ heutiger Erbe · ⚭ verheiratet. Tippe auf eine Person der heutigen Familie für ihr Profil.</p>' +
    lineHtml +
    body +
    '</div>'
  );
}

// --- Einbinden ---
familyTree25 = function () {
  return (
    heading('Stammbaum', 'Generation ' + (s.generation || 1) + ' · alle Generationen mit Lebensdaten.') +
    tabs(
      [
        ['family', 'Alle'],
        ['friends', 'Freunde'],
        ['tree', 'Generationen'],
      ],
      'family',
    ) +
    treeHtml293(s) +
    (s.company?.family25 && typeof familyBusinessSummary25 === 'function' ? familyBusinessSummary25() : '') +
    (typeof dynastyCard === 'function' ? dynastyCard() : '')
  );
};
// Generationswechsel: Familienbuch weitergeben, das Kind wird zur gespielten Person
const continueChildTree293 = continueChild;
continueChild = function (pid, ...args) {
  const old = s;
  if (old) treeSync293(old);
  const book = old?.tree293 ? JSON.parse(JSON.stringify(old.tree293)) : null,
    oldGen = old?.generation || 1;
  const r = continueChildTree293(pid, ...args);
  if (book && s && s !== old) {
    const G = s.generation || oldGen + 1,
      me = 'self:' + G;
    s.tree293 = book;
    treeMerge293(book, treeKey293(book, pid), me);
    const rec = treeRec293(book, me);
    rec.me = 1;
    rec.heir = 1;
    treeParent293(book, me, 'self:' + oldGen);
    treeSync293(s);
  }
  return r;
};
const ensureLifeTree293 = ensureLife;
ensureLife = function (l, ...args) {
  const r = ensureLifeTree293(l, ...args);
  try {
    if (l && Array.isArray(l.family) && !l.tree293) treeSync293(l);
  } catch (e) {}
  return r;
};
const yearAdvanceTree293 = yearAdvance;
yearAdvance = function (l, ...args) {
  const r = yearAdvanceTree293(l, ...args);
  try {
    treeSync293(l || s);
  } catch (e) {}
  return r;
};
// Knopf „Stammbaum“ im Dynastie-Fenster öffnet jetzt wirklich den Stammbaum
function openTree293() {
  forceClose();
  go('family', 'tree');
}
