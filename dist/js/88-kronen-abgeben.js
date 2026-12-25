/* Version 35 – Kronen übergeben (Königshaus im normalen Modus)
 *
 * - „Kronen übergeben“ fasst alles an einer Stelle zusammen: die Königskrone an Sohn oder Tochter übergeben und
 *   die Kaiserkrone niederlegen.
 * - Kaiserkrone niederlegen: Du bleibst König/in deines Landes. Die 16 Königreiche wählen sofort neu, und du
 *   gibst als König/in deine eigene Stimme ab. Danach siehst du das ganze Wahlergebnis.
 * - Königskrone übergeben als Kaiser/in: Die Kaiserwürde ist nicht erblich, es wird neu gewählt. Ein volljähriger
 *   Nachfolger kann dabei als neue/r König/in für dein Land kandidieren. Gewinnt er oder sie, bleibt die
 *   Kaiserkrone in der Familie – und wenn du später als dieses Kind weiterspielst, bist du der Kaiser.
 */
const EMPEROR_RESIGN_REASONS35 = [
  ['Alter und Gesundheit', 2, 3, 1],
  ['Mehr Zeit für das eigene Königreich', 1, 2, 2],
  ['Platz für eine neue Generation', 3, 3, 3],
  ['Persönliche Gründe', -2, -1, -2],
];
let abdicateRun35 = null;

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
          'Du bleibst ' + kingTitle35(s) + ' · die 16 Königreiche wählen neu',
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
    '<p>Du legst die Kaiserwürde nieder und bleibst <b>' +
      esc(kingTitle35(s)) +
      '</b>. Die 16 Königreiche wählen sofort einen neuen Kaiser – du gibst als König/in deine Stimme ab. ' +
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
  if (!l?.alive || !w?.emperor?.player || r.rank !== 0) return false;
  const why = EMPEROR_RESIGN_REASONS35[i] || EMPEROR_RESIGN_REASONS35[0],
    since = w.emperor.since,
    year = birthYear(l);
  (r.emperorReigns35 ||= []).push({ since, until: year, reason: why[0] });
  w.emperor = null;
  w.election = null;
  r.address = royalDefaultAddress(0);
  publicChange16(l, 'Kaiserkrone niedergelegt: ' + why[0], why[1], why[2], why[3]);
  addLog(
    l,
    'Du legst die Kaiserkrone nieder (' +
      why[0] +
      ') und regierst weiter als ' +
      kingTitle35(l) +
      '. Die 16 Königreiche wählen neu.',
    'Kaiserreich',
  );
  if (typeof newsAdd19 === 'function')
    newsAdd19(l, 'Hofzeitung', emperorTitle16(l.gender) + ' legt die Kaiserkrone nieder', why[0]);
  openElection16(l, 'Neuwahl nach dem Rücktritt ' + (l.gender === 'w' ? 'der Kaiserin' : 'des Kaisers'));
  nominate16(l, false);
  return true;
}
function resignEmperor35() {
  if (!resignEmperorState35(s, Number($('#res35why')?.value) || 0)) return;
  forceClose();
  finish('Kaiserkrone niedergelegt.');
  // Deine Stimme als König/in – danach erscheint das Wahlergebnis
  electionModal16();
}
// --- Königskrone übergeben: Nachfolger kann bei der Kaiserwahl antreten ---
const abdicationModalCrowns35 = abdicationModal19;
abdicationModal19 = function () {
  abdicationModalCrowns35();
  if (!emperor16(s)) return;
  const box = $('#abd25heir')?.closest?.('.field');
  const field =
    '<div class="field" id="abd35empField"><label for="abd35emp">Kaiserwürde</label><select id="abd35emp">' +
    '<option value="run">Mein Kind kandidiert</option>' +
    '<option value="no">Mein Kind kandidiert nicht</option></select>' +
    '<small class="muted">Die Kaiserkrone ist nicht erblich, es wird neu gewählt. Kandidieren kann dein Kind ab 18 Jahren. Gewinnt es, bleibt die Krone in der Familie.</small></div>';
  if (box) box.insertAdjacentHTML('afterend', field);
};
const automaticElectionCrowns35 = automaticElection16;
automaticElection16 = function (l, reason) {
  const run = abdicateRun35;
  if (!run || l !== run.l) return automaticElectionCrowns35(l, reason);
  const w = l.royal.imperial;
  if (w.emperor) return;
  w.election = null;
  openElection16(l, reason);
  const e = w.election,
    heir = run.heir;
  if (!e) return;
  if (heir && heir.age >= 18 && run.mode === 'run') {
    // Das Kind tritt als neue/r König/in deines Landes an (die Krone hat es gerade übernommen)
    e.candidates = [w.state, e.opponents[0]].map((k) => electionCandidate16(l, k));
    e.phase = 'ballot';
    run.ran = true;
  } else nominate16(l, false);
  const rec = finishElection16(l);
  run.rec = rec;
  if (rec && run.ran && rec.candidates[rec.winner].state === w.state && w.emperor) {
    w.emperor.heirId35 = heir.id;
    w.emperor.until = null;
    addLog(
      l,
      heir.name +
        ' gewinnt die Kaiserwahl mit ' +
        rec.count[rec.winner] +
        ' von 16 Stimmen – die Kaiserkrone bleibt in der Familie.',
      'Kaiserreich',
      'good',
    );
  }
};
const abdicateCrowns35 = abdicate25;
abdicate25 = function () {
  const wasEmp = emperor16(s),
    id = $('#abd25heir')?.value || '',
    heir = (id && s?.family?.find((p) => p.id === id && p.alive)) || (id ? null : royalHeir(s)),
    mode = $('#abd35emp')?.value || 'run';
  abdicateRun35 = wasEmp ? { l: s, heir, mode, rec: null, ran: false } : null;
  let run;
  try {
    abdicateCrowns35();
  } finally {
    run = abdicateRun35;
    abdicateRun35 = null;
  }
  if (run?.rec && s.royal?.imperial?.history?.length) electionResult16(s.royal.imperial.history.length - 1);
};

// Spielst du als das Kind weiter, das die Kaiserwahl gewonnen hat, bist du Kaiser/in
const continueCrowns35 = continueChild;
continueChild = function (pid) {
  const old = s,
    em = old?.royal?.imperial?.emperor,
    heirEmperor = !!(em && !em.player && em.heirId35 && em.heirId35 === pid);
  continueCrowns35(pid);
  if (!heirEmperor || s === old || !s?.royal?.imperial?.emperor) return;
  const e = s.royal.imperial.emperor;
  if (e.heirId35 !== pid || s.royal.rank !== 0) return;
  e.player = true;
  e.name = s.name;
  e.gender = s.gender;
  e.until = null;
  delete e.heirId35;
  s.royal.address = 'Eure Kaiserliche Majestät';
  addLog(
    s,
    'Du trägst die Kaiserkrone, die du zu Lebzeiten deiner Eltern gewonnen hast.',
    'Kaiserreich',
    'good',
  );
  finish();
};
// Ein Kind, das als Kaiser/in regiert, behält die Krone bis zu seinem Tod
const yearCrowns35 = yearAdvance;
yearAdvance = function (l, opts) {
  const em = l?.royal?.imperial?.emperor;
  if (em?.heirId35) {
    const p = l.family?.find((x) => x.id === em.heirId35);
    if (p?.alive) em.until = null;
    else if (em.until == null) em.until = birthYear(l);
  }
  return yearCrowns35(l, opts);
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
  if (!s?.royal || !s.alive || s.royal.rank !== 0) return html;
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
          'Du bleibst König/in · Neuwahl',
          'resignEmperorModal35()',
        ) +
        b,
    );
  return html;
};
