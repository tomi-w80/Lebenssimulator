/* Version 27, Etappe 5 – Komfort im Abenteuermodus.
 *  - Schnellvorlauf: bis zu fünf Jahre auf einmal. Alltagsereignisse (nur einfache Wirkungen wie Glück,
 *    Gesundheit, Fähigkeiten) entscheidet das Spiel mit der vernünftigsten Wahl; bei Geschichten, Vorladungen,
 *    allen anderen Entscheidungen, Fortschritt bei den Zielen, schlechter Gesundheit und am Lebensende hält es an.
 *  - Einführung: geführte Seiten beim Start eines Abenteuers (Ziele, Tipps zum Szenario, Geschichten und
 *    Spielmomente, Zeit vergehen lassen); jederzeit über „Einführung“ auf der Abenteuer-Karte wieder aufrufbar.
 * Der Normalmodus bleibt unverändert. */

// --- Schnellvorlauf ---
const FAST_KEYS29 = new Set([
  'label',
  'desc',
  'happy',
  'health',
  'edu',
  'rep',
  'skill',
  'gain',
  'cash',
  'rel',
  'friend',
  'fee',
]);
const FAST_YEARS29 = 5;
// Welche Antwort das Spiel bei einem Alltagsereignis wählt (−1: der Spieler muss selbst entscheiden)
function fastChoice29(l, e) {
  if (!e?.opts?.length) return -1;
  if (e.kind === 'notice') return e.opts.length === 1 ? 0 : -1;
  // Geschichten mit nur einer Antwort sind Mitteilungen (z. B. ein Rat oder Beistand eines Freundes)
  if (e.kind === 'adv28') return e.opts.length === 1 && !e.opts[0].cost ? 0 : -1;
  if (e.kind || !e.opts.every((o) => Object.keys(o).every((k) => FAST_KEYS29.has(k)))) return -1;
  let best = -1,
    top = -Infinity;
  e.opts.forEach((o, i) => {
    if ((o.fee || 0) > Math.max(0, l.cash) * 0.1) return;
    const v =
      (o.happy || 0) +
      (o.health || 0) * 1.2 +
      (o.edu || 0) +
      (o.rep || 0) * 0.8 +
      (o.rel || 0) * 0.5 +
      (o.gain || 0) * 0.4 +
      (o.friend ? 3 : 0) +
      (o.cash ? 2 : 0) -
      (o.fee ? 1 : 0);
    if (v > top) {
      top = v;
      best = i;
    }
  });
  return best;
}
function fastLock29() {
  if (typeof advLive28 !== 'function' || !advLive28(s)) return 'Nur in einem laufenden Abenteuer';
  if (s.event) return 'Erst die offene Entscheidung treffen';
  if (s.pregnancy?.state === 'decision') return 'Erst die offene Entscheidung treffen';
  return '';
}
const fastMark29 = (a) => JSON.stringify([a.done, a.st?.rung || 0]);
function advFast29(n = FAST_YEARS29) {
  if (fastLock29() || ageBusy) return;
  const a = s.adv27,
    start = s.age,
    mark = fastMark29(a),
    sick = s.health < 25;
  let auto = 0,
    stop = '';
  for (let y = 0; y < n && !stop; y++) {
    const before = s.age;
    ageLastClick = 0;
    advanceYearNow();
    if (s.age === before && s.alive) break;
    for (let g = 0; s.event && g < 12; g++) {
      const i = fastChoice29(s, s.event);
      if (i < 0) break;
      resolveEvent(i);
      auto++;
    }
    if (!s.alive) stop = 'Lebensende';
    else if (s.event) stop = s.event.title;
    else if (s.pregnancy?.state === 'decision') stop = 'Eine Entscheidung zur Familienplanung';
    else if (a.end) stop = 'Das Abenteuer ist zu Ende';
    else if (fastMark29(a) !== mark) stop = 'Fortschritt im Abenteuer';
    else if (!sick && s.health < 25) stop = 'Deine Gesundheit ist angeschlagen';
  }
  const years = s.age - start;
  s.fast29 = { years, auto, stop };
  forceClose();
  render();
  toast(
    '⏩ ' +
      years +
      (years === 1 ? ' Jahr' : ' Jahre') +
      ' vorgespult' +
      (auto
        ? ' · ' + auto + (auto === 1 ? ' Alltagsentscheidung' : ' Alltagsentscheidungen') + ' getroffen'
        : '') +
      (stop ? ' · Angehalten: ' + stop : ''),
  );
}

// --- Einführung ---
const INTRO_KEY29 = 'lebensmanager-einfuehrung-v1';
function introSeen29() {
  try {
    return !!JSON.parse(localStorage.getItem(INTRO_KEY29) || '{}').tour;
  } catch (e) {
    return false;
  }
}
function introDone29() {
  try {
    localStorage.setItem(INTRO_KEY29, JSON.stringify({ tour: true }));
  } catch (e) {}
  closeModal();
}
const INTRO_TIPS29 = {
  bauer: [
    'Steige in den Abenteuer-Aktionen die Ständeleiter hinauf: Jede Stufe kostet Geld und verlangt Ansehen.',
    'Lege einen Teil deines Geldes als Kapital an. Es wächst meist, kann in schlechten Jahren aber schrumpfen.',
    'Unternehmungen gehen einmal im Jahr. Setze anfangs nur einen kleinen Teil deines Geldes ein.',
    'Als Reichsgraf kannst du eine Grafschaft erwerben, sobald eine zum Verkauf steht.',
  ],
  fuerst: [
    'Unter „Lage des Landes“ siehst du Schulden, Staatskasse und die Zufriedenheit der Untertanen.',
    'Reformen füllen die Kasse, können das Volk aber verärgern. Behalte die Zufriedenheit im Blick.',
    'Tilge Schulden, sobald die Kasse es erlaubt – Zinsen fressen sonst jeden Fortschritt.',
  ],
  hanse: [
    'Handelsfahrten sind deine Unternehmungen: viel Gewinn, aber auch Verluste sind möglich.',
    'Koggen bringen jedes Jahr Einnahmen, können aber im Sturm sinken.',
    'Mit Vermögen und Ansehen wirst du ratsfähig – der Weg zum Bürgermeister führt über den Rat.',
  ],
  krieg: [
    'Unter „Vorsorge für das kommende Jahr“ triffst du jedes Jahr Vorkehrungen gegen Plünderung, Hunger und Seuchen.',
    'Ein Schutzbrief halbiert das Risiko von Plünderungen; vergrabenes Geld bleibt sicher.',
    'Achte auf die Gesundheit deiner Familie – Seuchen treffen die Schwachen zuerst.',
  ],
  million: [
    'Hier gilt das normale Spiel: Ausbildung oder Studium, ein guter Job, sparen und anlegen.',
    'Eine eigene Firma gründest du im Bereich Beruf, ein Haus kaufst du unter Vermögen.',
  ],
};
function introPages29(l) {
  const sc = advScenario27(l),
    li = (x) => '<li>' + esc(x) + '</li>';
  return [
    {
      t: sc.i + ' ' + sc.n(l.gender),
      html:
        '<p><b>' +
        esc(sc.when) +
        '</b> · ' +
        esc(sc.who) +
        '</p><p>' +
        esc(sc.teaser) +
        '</p><h3>Deine Ziele</h3>' +
        advGoalsHTML27(l) +
        '<p class="small">Hauptziele bringen den ersten Stern, jeder Bonus einen weiteren. Frist: ' +
        esc(advLimitText27(l)) +
        '.</p>',
    },
    {
      t: '🧭 So kommst du voran',
      html:
        '<ul class="intro29-list">' +
        (INTRO_TIPS29[sc.id] || []).map(li).join('') +
        li('Die Abenteuer-Aktionen findest du auf der Abenteuer-Karte der Startseite.') +
        '</ul>',
    },
    {
      t: '🎭 Geschichten und Spielmomente',
      html:
        '<ul class="intro29-list">' +
        li(
          'Ein Weggefährte und ein Rivale begleiten dich. Viele Entscheidungen haben erst Jahre später Folgen.',
        ) +
        li(
          'Der Rivale gewinnt an Einfluss und spinnt Intrigen. Sammle Beweise, um ihn bloßzustellen – oder versöhne dich mit ihm.',
        ) +
        li('Unter Aktivitäten → Spielmomente warten Turnier, Prüfung und Heiratsverhandlung.') +
        '</ul>',
    },
    {
      t: '⏩ Zeit vergehen lassen',
      html:
        '<ul class="intro29-list">' +
        li('„Ein Jahr älter“ bringt dich wie gewohnt ein Jahr weiter.') +
        li(
          'Der Schnellvorlauf auf der Abenteuer-Karte spult bis zu ' +
            FAST_YEARS29 +
            ' Jahre vor und trifft Alltagsentscheidungen mit der vernünftigsten Wahl.',
        ) +
        li(
          'Er hält an, sobald es wichtig wird: bei Geschichten, Vorladungen und anderen Entscheidungen, bei Fortschritt bei deinen Zielen, schlechter Gesundheit oder am Lebensende.',
        ) +
        '</ul>',
    },
  ];
}
function advIntroPage29(p = 0) {
  if (!s?.adv27) return;
  const pages = introPages29(s),
    i = clamp(p, 0, pages.length - 1),
    page = pages[i],
    last = i === pages.length - 1,
    seen = introSeen29(),
    dots =
      '<div class="intro29-dots" aria-label="Seite ' +
      (i + 1) +
      ' von ' +
      pages.length +
      '">' +
      pages.map((_, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('') +
      '</div>';
  let buttons;
  if (i === 0 && seen)
    buttons =
      btn("Los geht's", 'introDone29()', 'primary') +
      btn('Einführung ansehen', 'advIntroPage29(1)', 'secondary');
  else if (i === 0)
    buttons =
      btn('Weiter', 'advIntroPage29(1)', 'primary') + btn('Überspringen', 'introDone29()', 'secondary');
  else if (last)
    buttons =
      btn("Los geht's", 'introDone29()', 'primary') +
      btn('Zurück', 'advIntroPage29(' + (i - 1) + ')', 'secondary');
  else
    buttons =
      btn('Weiter', 'advIntroPage29(' + (i + 1) + ')', 'primary') +
      btn('Zurück', 'advIntroPage29(' + (i - 1) + ')', 'secondary');
  modal(page.t, page.html + dots + '<div class="button-row">' + buttons + '</div>');
}
advIntro27 = function () {
  advIntroPage29(0);
};

// --- Abenteuer-Karte: Schnellvorlauf und Einführung ---
const advCardKomfort29 = advCard27;
advCard27 = function (l, ...args) {
  const html = advCardKomfort29(l, ...args);
  if (!html || l !== s || !l.adv27 || l.adv27.end || !l.alive) return html;
  const i = html.lastIndexOf('</div></section>');
  if (i < 0) return html;
  const lock = fastLock29();
  return (
    html.slice(0, i) +
    btn('⏩ Bis zu ' + FAST_YEARS29 + ' Jahre vorspulen', 'advFast29()', 'primary', !!lock) +
    btn('❓ Einführung', 'advIntroPage29(1)', 'secondary') +
    html.slice(i)
  );
};
