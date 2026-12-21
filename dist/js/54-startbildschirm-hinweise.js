/* Version 27.5 – Große Hinweise auf dem Startbildschirm (beide Modi).
 *
 * 1. Abstimmungen: Steht eine Stimme aus, erscheint oben auf dem Startbildschirm eine große Karte mit Knopf –
 *    Königswahl und Reichstag (historisch), Reichstagsgesetze ab 1871, Kaiserwahl der 16 Königreiche.
 * 2. Neuigkeiten aus der Familie: Stirbt jemand aus der Familie, zeigt eine große Karte, wer gestorben ist,
 *    woran (passend zur Epoche) und wer wie viel geerbt hat – z. B. „Dein Opa ist gestorben … Er hat deiner
 *    Mutter 340 fl hinterlassen“ oder „Dein Vater … hat dir 50 fl hinterlassen“.
 * Zustand: l.news27 = { y: Kalenderjahr, seen: bool, items: [{ i, t, x }] }. Die Karte gilt für das laufende
 * Jahr; mit „Ein Jahr älter“ beginnt eine neue Liste. Todesursachen stehen an der Person (p.cause27).
 */
const NEWS_ROLES27 = ['mother', 'father', 'gmom', 'gdad', 'sibling', 'partner', 'child', 'grandchild'];

// Todesursachen nach Epoche und Alter (Spieltexte, keine Statistik)
function deathCause27(l, p) {
  const y = birthYear(l),
    a = p.age,
    list = [];
  if (a < 2) list.push('an einem Fieber', 'an einer Lungenentzündung');
  else if (y < 1900) {
    list.push('an einem Fieber', 'an der Schwindsucht', 'an einer Lungenentzündung', 'an der Ruhr');
    if (a >= 55) list.push('an einem Schlagfluss', 'an der Wassersucht');
    if (a >= 70) list.push('an Altersschwäche', 'an Altersschwäche');
    if (y < 1800) list.push('an den Pocken');
    if (y < 1720) list.push('an der Pest');
    if (y >= 1830) list.push('an der Cholera');
  } else if (y < 1960) {
    list.push('an einer Lungenentzündung', 'an Herzversagen', 'an einem Schlaganfall', 'an Krebs');
    if (y < 1950) list.push('an Tuberkulose');
    if (y >= 1918 && y <= 1920) list.push('an der Spanischen Grippe');
    if (a >= 80) list.push('an Altersschwäche');
  } else {
    list.push('an einem Herzinfarkt', 'an Krebs', 'an einem Schlaganfall', 'an einer Lungenentzündung');
    if (a >= 85) list.push('an Altersschwäche', 'friedlich im Schlaf');
  }
  return pick(list);
}
// „Deine Mutter“, „Dein Opa“ …
function kin27(p) {
  const w = p.gender === 'w';
  return (
    {
      mother: 'Deine Mutter',
      father: 'Dein Vater',
      gmom: 'Deine Oma',
      gdad: 'Dein Opa',
      sibling: w ? 'Deine Schwester' : 'Dein Bruder',
      partner: w ? 'Deine Frau' : 'Dein Mann',
      child: w ? 'Deine Tochter' : 'Dein Sohn',
      grandchild: w ? 'Deine Enkelin' : 'Dein Enkel',
    }[p.role] || p.name
  );
}
// „deiner Mutter Anna“ (Dativ) für Erben
const kinDat27 = (p) =>
  (p.role === 'mother' ? 'deiner Mutter ' : p.role === 'father' ? 'deinem Vater ' : '') +
  String(p.name || '').split(' ')[0];

function news27(l) {
  const y = birthYear(l);
  if (!l.news27 || l.news27.y !== y) l.news27 = { y, seen: false, items: [] };
  return l.news27;
}
function addNews27(l, item) {
  const n = news27(l);
  n.items.push(item);
  n.seen = false;
}

const inheritNews27Base = inherit;
inherit = function (l, p) {
  const track = l && l === s && p?.alive && NEWS_ROLES27.includes(p.role) && (l.family || []).includes(p);
  if (!track) return inheritNews27Base(l, p);
  const parents = l.family.filter((x) => x.alive && ['mother', 'father'].includes(x.role)),
    before = new Map(parents.map((x) => [x.id, x.wealth || 0])),
    inh0 = l.inherited || 0,
    cause = p.cause27 || deathCause27(l, p);
  const r = inheritNews27Base(l, p);
  if (p.alive) return r;
  p.cause27 = cause;
  const he = p.gender === 'w' ? 'Sie' : 'Er',
    mine = Math.max(0, (l.inherited || 0) - inh0),
    heirs = parents
      .filter((x) => x.id !== p.id && (x.wealth || 0) > (before.get(x.id) || 0))
      .map((x) => [x, (x.wealth || 0) - (before.get(x.id) || 0)]);
  let x = p.name + ' ist mit ' + p.age + ' Jahren ' + cause + ' gestorben.';
  if (['gmom', 'gdad'].includes(p.role) && heirs.length && !mine)
    x += ' ' + he + ' hat ' + kinDat27(heirs[0][0]) + ' ' + money(l, heirs[0][1]) + ' hinterlassen.';
  else if (mine) {
    const sibs = ['mother', 'father', 'gmom', 'gdad'].includes(p.role)
        ? l.family.filter((q) => q.role === 'sibling' && q.alive)
        : [],
      one = sibs[0],
      with1 = one
        ? (one.gender === 'w' ? 'deiner Schwester ' : 'deinem Bruder ') + String(one.name || '').split(' ')[0]
        : '';
    x +=
      ' ' +
      he +
      ' hat dir ' +
      money(l, mine) +
      ' hinterlassen' +
      (sibs.length
        ? ' (geteilt mit ' + (sibs.length === 1 ? with1 : sibs.length + ' Geschwistern') + ')'
        : '') +
      '.';
    if (heirs.length && ['mother', 'father'].includes(p.role))
      x +=
        ' Ein Viertel bekommt ' +
        (heirs[0][0].role === 'mother' ? 'deine Mutter ' : 'dein Vater ') +
        String(heirs[0][0].name || '').split(' ')[0] +
        '.';
  } else if (['mother', 'father', 'gmom', 'gdad', 'partner'].includes(p.role))
    x += ' Ein Vermögen hat ' + he.toLowerCase() + ' nicht hinterlassen.';
  if (
    ['mother', 'father'].includes(p.role) &&
    !l.family.some((q) => q.alive && ['mother', 'father'].includes(q.role))
  )
    x +=
      ' Damit sind beide Eltern gestorben – ihr Erspartes ist an dich' +
      (l.family.some((q) => q.role === 'sibling' && q.alive) ? ' und deine Geschwister' : '') +
      ' gegangen.';
  addNews27(l, { i: '⚱️', t: kin27(p) + ' ist gestorben', x, id: p.id });
  return r;
};

// Todesfälle ohne inherit (z. B. Seuchen im Abenteuer) trotzdem melden
const yearAdvanceNews27Base = yearAdvance;
yearAdvance = function (l, ...args) {
  const watch = l === s ? (l.family || []).filter((p) => p.alive && NEWS_ROLES27.includes(p.role)) : [];
  const r = yearAdvanceNews27Base(l, ...args);
  if (l === s && l.alive)
    for (const p of watch)
      if (!p.alive && !news27(l).items.some((n) => n.id === p.id))
        addNews27(l, {
          i: '⚱️',
          t: kin27(p) + ' ist gestorben',
          x: p.name + ' ist mit ' + (p.deathAge ?? p.age) + ' Jahren gestorben.',
          id: p.id,
        });
  return r;
};

// --- Offene Abstimmungen ---
function pendingVotes27(l) {
  const out = [];
  if (!l?.alive) return out;
  const h = l.hist26,
    w = h?.w;
  if (w?.el && typeof electionModal26 === 'function') {
    const el = w.el,
      voter = iRule26(l) && !underRegency26(l) && el.voters.some((v) => myLands26(l).includes(v)),
      cand = typeof canRun26 === 'function' && canRun26(l);
    if (voter || cand)
      out.push({
        i: '🗳️',
        t: 'Königswahl: Gib deine Stimme ab!',
        x:
          el.reason +
          (voter ? ' Als Kurfürst bestimmst du den nächsten König mit.' : ' Du kannst kandidieren.') +
          ' Benötigt: ' +
          el.need +
          ' von ' +
          el.voters.length +
          ' Stimmen.',
        a: 'electionModal26()',
        b: 'Zur Königswahl',
      });
  }
  if (w?.rt && typeof reichstagModal26 === 'function') {
    const b = RT_BILLS26.find((x) => x.k === w.rt.k);
    out.push({
      i: '🏛️',
      t: 'Reichstag: Deine Stimme ist gefragt!',
      x: b ? 'Abstimmung über „' + b.name(histYear26(l)) + '“.' : 'Eine Vorlage wartet auf deine Stimme.',
      a: 'reichstagModal26()',
      b: 'Zum Reichstag',
    });
  }
  if (h?.kr?.mdr && typeof krLawModal26 === 'function' && !l.used?.lw26) {
    const law = HIST_KR_LAWS26.find(([ly]) => ly === eraYear(l));
    if (law)
      out.push({
        i: '📜',
        t: 'Abstimmung im Reichstag',
        x: 'Als Abgeordneter stimmst du über „' + law[1] + '“ ab.',
        a: 'krLawModal26()',
        b: 'Jetzt abstimmen',
      });
  }
  const im = l.royal?.imperial;
  if (im?.election && l.royal.rank === 0 && l.age >= 18 && typeof electionModal16 === 'function')
    out.push({
      i: '🗳️',
      t: 'Kaiserwahl: Gib deine Stimme ab!',
      x: 'Die 16 Königreiche wählen einen neuen Kaiser. Dein Königreich hat eine Stimme.',
      a: 'electionModal16()',
      b: 'Zur Kaiserwahl',
    });
  return out;
}

function bigCard27(cls, head, items, buttons) {
  return (
    '<section class="card big27 ' +
    cls +
    '" aria-label="' +
    esc(head) +
    '"><div class="big27-head">' +
    esc(head) +
    '</div>' +
    items
      .map(
        (n) =>
          '<div class="big27-item"><span class="big27-icon" aria-hidden="true">' +
          n.i +
          '</span><div><b>' +
          esc(n.t) +
          '</b><p>' +
          esc(n.x) +
          '</p>' +
          (n.a ? btn(n.b || 'Öffnen', n.a, 'primary big27-btn') : '') +
          '</div></div>',
      )
      .join('') +
    (buttons || '') +
    '</section>'
  );
}
function homeCards27(l) {
  if (!l?.alive) return '';
  let html = '';
  const votes = pendingVotes27(l);
  if (votes.length) html += bigCard27('vote27', '🗳️ Jetzt abstimmen', votes);
  const n = l.news27;
  if (n && n.y === birthYear(l) && !n.seen && n.items.length)
    html += bigCard27(
      'news27',
      '📰 Neuigkeiten aus dem Jahr ' + n.y,
      n.items,
      '<div class="button-row">' + btn('Gelesen ✓', 'newsSeen27()') + '</div>',
    );
  return html;
}
function newsSeen27() {
  if (s?.news27) s.news27.seen = true;
  render();
}

const simpleHomeNews27 = simpleHome;
simpleHome = function (...args) {
  return homeCards27(s) + simpleHomeNews27(...args);
};
