/* Version 35.1 – Kronen übergeben (Königshaus im normalen Modus)
 *
 * - „Kronen übergeben“ fasst alles an einer Stelle zusammen: die Königskrone an Sohn oder Tochter übergeben und
 *   die Kaiserkrone niederlegen.
 * - Königskrone übergeben: Das Kind wird König/in deines Landes. Bist du Kaiser/in, behältst du die Kaiserkrone
 *   (sie gilt auf Lebenszeit) und regierst weiter als Kaiser/in.
 * - Kaiserkrone niederlegen: Die 16 Königreiche wählen sofort neu. Bist du noch König/in, gibst du deine eigene
 *   Stimme ab; danach siehst du das ganze Wahlergebnis.
 */
const EMPEROR_RESIGN_REASONS35 = [
  ['Alter und Gesundheit', 2, 3, 1],
  ['Mehr Zeit für das eigene Königreich', 1, 2, 2],
  ['Platz für eine neue Generation', 3, 3, 3],
  ['Persönliche Gründe', -2, -1, -2],
];

const crownState35 = (l) => l?.royal?.imperial?.state || region16(l);
const kingTitle35 = (l) => localTitle16(0, l.gender, crownState35(l));

function crownsModal35() {
  const r = s?.royal;
  if (!s?.alive || !r) return;
  const king = r.rank === 0,
    emp = emperor16(s),
    adult = s.age >= 18;
  const items = [
    king
      ? simpleItem(
          '👑',
          'Königskrone übergeben',
          'An Sohn oder Tochter · ' +
            kingTitle35(s) +
            (emp ? ' · die Kaiserwürde wird dann neu gewählt' : ''),
          'abdicationModal19()',
          !adult,
        )
      : '',
    emp
      ? simpleItem(
          '🏛️',
          'Kaiserkrone niederlegen',
          (king ? 'Du bleibst ' + kingTitle35(s) + ' · ' : '') + 'die 16 Königreiche wählen neu',
          'resignEmperorModal35()',
        )
      : '',
  ].filter(Boolean);
  modal(
    'Kronen übergeben',
    (items.length
      ? '<p>Was möchtest du abgeben? Dein Privatvermögen und dein Leben bleiben in jedem Fall erhalten.</p>' +
        simpleGroup('Deine Kronen', items)
      : '<p>Du trägst gerade keine Krone, die du übergeben könntest.</p>') +
      (r.imperial && !emp && king
        ? '<p class="small">Die Kaiserkrone trägst du nicht. Sie wird von den 16 Königreichen gewählt.</p>'
        : '') +
      btn('Schließen', 'closeModal()'),
  );
}

// --- Kaiserkrone niederlegen, König/in bleiben ---
function resignEmperorModal35() {
  if (!emperor16(s)) return;
  modal(
    'Kaiserkrone niederlegen',
    (s.royal.rank === 0
      ? '<p>Du legst die Kaiserwürde nieder und bleibst <b>' +
        esc(kingTitle35(s)) +
        '</b>. Die 16 Königreiche wählen sofort einen neuen Kaiser – du gibst als König/in deine Stimme ab. '
      : '<p>Du legst die Kaiserwürde nieder. Die 16 Königreiche wählen sofort einen neuen Kaiser; dein Land stimmt durch seine/n König/in ab. ') +
      'Die jährliche Kaiserzuwendung von ' +
      esc(fmt(imperialAnnual16)) +
      ' entfällt.</p><div class="field"><label for="res35why">Begründung</label><select id="res35why">' +
      EMPEROR_RESIGN_REASONS35.map((x, i) => '<option value="' + i + '">' + esc(x[0]) + '</option>').join(
        '',
      ) +
      '</select></div>' +
      btn('Kaiserkrone niederlegen', 'resignEmperor35()', 'danger') +
      btn('Abbrechen', 'closeModal()'),
  );
}
function resignEmperorState35(l, i = 0) {
  const r = l?.royal,
    w = r?.imperial;
  if (!l?.alive || !w?.emperor?.player) return false;
  const why = EMPEROR_RESIGN_REASONS35[i] || EMPEROR_RESIGN_REASONS35[0],
    since = w.emperor.since,
    year = birthYear(l);
  (r.emperorReigns35 ||= []).push({ since, until: year, reason: why[0] });
  w.emperor = null;
  w.election = null;
  r.address = royalDefaultAddress(r.rank);
  publicChange16(l, 'Kaiserkrone niedergelegt: ' + why[0], why[1], why[2], why[3]);
  addLog(
    l,
    'Du legst die Kaiserkrone nieder (' +
      why[0] +
      ')' +
      (r.rank === 0 ? ' und regierst weiter als ' + kingTitle35(l) : '') +
      '. Die 16 Königreiche wählen neu.',
    'Kaiserreich',
  );
  if (typeof newsAdd19 === 'function')
    newsAdd19(l, 'Hofzeitung', emperorTitle16(l.gender) + ' legt die Kaiserkrone nieder', why[0]);
  const reason = 'Neuwahl nach dem Rücktritt ' + (l.gender === 'w' ? 'der Kaiserin' : 'des Kaisers');
  // Als König/in stimmst du selbst ab, sonst wählen die Königreiche sofort
  if (r.rank === 0) {
    openElection16(l, reason);
    nominate16(l, false);
  } else automaticElection16(l, reason);
  return true;
}
function resignEmperor35() {
  if (!resignEmperorState35(s, Number($('#res35why')?.value) || 0)) return;
  forceClose();
  finish('Kaiserkrone niedergelegt.');
  // Deine Stimme als König/in – danach erscheint das Wahlergebnis
  if (s.royal.imperial.election) electionModal16();
  else electionResult16(s.royal.imperial.history.length - 1);
}
// --- Königskrone übergeben: die Kaiserkrone behältst du ---
// Das Kind wird König/in deines Landes, du regierst als Kaiser/in weiter (Kaiserwürde auf Lebenszeit).
const transferCrownsKeep35 = transferCrown19;
transferCrown19 = function (l, revolt = false) {
  const em = l?.royal?.imperial?.emperor,
    keep = !revolt && !!em?.player && l.alive;
  if (keep) em.player = false; // verhindert die Neuwahl in der Abdankung
  let ok = false;
  try {
    ok = transferCrownsKeep35(l, revolt);
  } finally {
    if (keep) em.player = true;
  }
  if (ok && keep) {
    l.royal.address = 'Eure Kaiserliche Majestät';
    l.royal.keptEmperor35 = birthYear(l);
    addLog(
      l,
      'Die Kaiserkrone behältst du: Du regierst weiter als ' + emperorTitle16(l.gender) + ' des Reiches.',
      'Kaiserreich',
      'good',
    );
  }
  return ok;
};
const abdicationModalCrowns35 = abdicationModal19;
abdicationModal19 = function () {
  abdicationModalCrowns35();
  if (!emperor16(s)) return;
  const d = $('#dialogs');
  if (d?.innerHTML)
    d.innerHTML = d.innerHTML.replace(
      'Die Kaiserwürde wird neu gewählt. ',
      'Die Kaiserkrone behältst du – du bleibst ' + emperorTitle16(s.gender) + '. ',
    );
};

// --- Einbindung: Eintrag „Kronen übergeben“ im Königshaus und im Kaiserreich ---
function crownsItem35() {
  return simpleItem(
    '👑',
    'Kronen übergeben',
    emperor16(s) ? 'Königskrone an dein Kind · Kaiserkrone niederlegen' : 'Königskrone an Sohn oder Tochter',
    'crownsModal35()',
    s.age < 18,
  );
}
const renderViewCrowns35 = renderView;
renderView = function (...args) {
  let html = renderViewCrowns35(...args);
  if (!s?.royal || !s.alive || (s.royal.rank !== 0 && !emperor16(s))) return html;
  const old = html.match(
    /<button type="button" class="simple-item" onclick="abdicationModal19\(\)"[\s\S]*?<\/button>/,
  );
  if (old) html = html.replace(old[0], crownsItem35());
  if (emperor16(s) && html.includes('imperial-panel16') && !html.includes('resignEmperorModal35'))
    html = html.replace(
      /(<section class="imperial-panel16">[\s\S]*?)(<\/section>)/,
      (m, a, b) =>
        a +
        simpleItem(
          '🏛️',
          'Kaiserkrone niederlegen',
          (s.royal.rank === 0 ? 'Du bleibst König/in · ' : '') + 'Neuwahl',
          'resignEmperorModal35()',
        ) +
        b,
    );
  return html;
};

// Ehemalige/r König/in, der/die Kaiser/in bleibt: nur der Kaisertitel (nicht „Prinz von …“)
const royalTitleCrowns35 = royalTitle;
royalTitle = function (l, ...rest) {
  if (emperor16(l) && l.royal?.rank !== 0 && l.royal?.keptEmperor35)
    return emperorTitle16(l.gender) + ' von Deutschland';
  return royalTitleCrowns35(l, ...rest);
};
