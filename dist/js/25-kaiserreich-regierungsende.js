/* V17 – the end of an imperial reign is an explicit, persistent game event.
   No device notifications, external messages, timers or permission requests. */
const endReignBase17 = endReign16;
endReign16 = function (l) {
  const w = l.royal?.imperial,
    old = w?.emperor;
  if (!old) return endReignBase17(l);
  const ruler = old.player ? playerRuler16(l) : w.rulers[old.state];
  w.lastDeath17 = {
    id: id(),
    name: old.name,
    gender: old.gender,
    state: old.state,
    player: !!old.player,
    year: birthYear(l),
    since: old.since,
    age: old.player ? l.age : (ruler?.age ?? null),
    portrait: ruler ? { ...ruler, alive: true } : null,
    announced: false,
  };
  return endReignBase17(l);
};
function deathTitle17(d) {
  return d.gender === 'w' ? 'Die Kaiserin ist verstorben' : 'Der Kaiser ist verstorben';
}
function deathReceipt17(l, d) {
  const text =
    (d.name ? emperorTitle16(d.gender) + ' ' + d.name : 'Das amtierende Staatsoberhaupt') +
    (d.state ? ' aus ' + landName16(d.state) : '') +
    ' ist verstorben. Die Kaiserwürde ist nicht erblich. Die 16 Königreiche werden zur Neuwahl einberufen.';
  return {
    kind: 'notice',
    category: 'Kaiserreich',
    icon: '🕯️',
    title: deathTitle17(d),
    text,
    details: [
      ['Jahr', d.year],
      ...(d.age != null ? [['Alter', d.age + ' Jahre']] : []),
      ...(d.since != null ? [['Amtszeit', Math.max(0, d.year - d.since) + ' Jahre']] : []),
    ],
    opts: [{ label: 'Zur Neuwahl' }],
    imperialDeath17: d.id,
  };
}
function enqueueDeath17(l) {
  const w = l.royal?.imperial,
    d = w?.lastDeath17;
  if (!l.alive || !d || d.announced) return;
  const existing = [l.event, ...(l.eventQueue || [])].filter(Boolean);
  if (existing.some((e) => e.imperialDeath17 === d.id)) {
    d.announced = true;
    return;
  }
  d.announced = true;
  l.event = deathReceipt17(l, d);
  l.eventQueue = existing;
}
const yearNoticeBase17 = yearAdvance;
yearAdvance = function (l, opts) {
  const last = l.royal?.imperial?.lastDeath17?.id;
  yearNoticeBase17(l, opts);
  const d = l.royal?.imperial?.lastDeath17;
  if (d && d.id !== last && l.alive && opts?.events !== false) enqueueDeath17(l);
};
const ensureNoticeBase17 = ensureLife;
ensureLife = function (l) {
  ensureNoticeBase17(l);
  const w = l?.royal?.imperial;
  if (!l?.alive || !w?.election || w.election.phase !== 'nomination') return;
  // Migrate a pending election from V16 without changing the saved candidates or votes.
  if (!w.lastDeath17 && /Tod|verstorben/i.test(w.election.reason || '')) {
    const entry = l.log.find(
      (x) => x.type === 'Kaiserreich' && x.text.includes('ist verstorben. Eine Kaiserwahl wird einberufen.'),
    );
    const match = entry?.text.match(/^(Kaiser|Kaiserin|Kaiserliche Majestät) (.+?) ist verstorben\./);
    w.lastDeath17 = {
      id: id(),
      name: match?.[2] || null,
      gender: match?.[1] === 'Kaiserin' ? 'w' : 'm',
      state: null,
      player: false,
      year: w.election.year,
      since: null,
      age: null,
      portrait: null,
      announced: false,
    };
  }
  if (w.lastDeath17?.year === w.election.year && !w.lastDeath17.announced) enqueueDeath17(l);
};
const eventNoticeBase17 = eventModal;
eventModal = function () {
  const e = s?.event,
    w = s?.royal?.imperial,
    d = w?.lastDeath17;
  if (!d || e?.imperialDeath17 !== d.id) return eventNoticeBase17();
  const hasElection = !!w.election;
  modal(
    e.title,
    '<div class="imperial-death17"><span class="imperial-death-symbol17">🕯️</span>' +
      (d.portrait ? '<span class="imperial-death-portrait17">' + portraitFor(d.portrait) + '</span>' : '') +
      '<h3>' +
      esc(d.name ? emperorTitle16(d.gender) + ' ' + d.name : e.title) +
      '</h3><p>' +
      esc(d.state ? landName16(d.state) + ' · ' + d.year : String(d.year)) +
      '</p></div>' +
      '<p>' +
      esc(e.text) +
      '</p>' +
      simpleMetrics(e.details) +
      '<div class="imperial-death-next17"><b>🗳️ Neuwahl des Kaisers</b><p>' +
      (hasElection
        ? 'Alle 16 Königreiche versammeln sich. Du kannst kandidieren oder deine Stimme abgeben.'
        : 'Die Königreiche haben einen neuen Kaiser gewählt. Du kannst das Ergebnis ansehen.') +
      '</p></div>' +
      btn(hasElection ? 'Zur Neuwahl' : 'Wahlergebnis ansehen', 'acknowledgeImperialDeath17()', 'primary'),
    { locked: true },
  );
};
function acknowledgeImperialDeath17() {
  const e = s?.event,
    w = s?.royal?.imperial;
  if (!s?.alive || !w || e?.imperialDeath17 !== w.lastDeath17?.id) return;
  w.priorityResult17 = true;
  applyEvent(s, 0);
  forceClose();
  finish();
  // Preserve any other queued events. They are shown again when the election dialog closes.
  forceClose();
  if (w.election) electionModal16();
  else if (w.history.length) electionResult16(w.history.length - 1);
  else render();
}
const electionResultBase17 = electionResult16;
electionResult16 = function (i) {
  const w = s?.royal?.imperial;
  if (!w?.history?.[i]) return electionResultBase17(i);
  if (w.priorityResult17) {
    if (s.event && dialogLocked) forceClose();
    w.priorityResult17 = false;
    save();
  }
  return electionResultBase17(i);
};
const closeNoticeBase17 = closeModal;
closeModal = function () {
  if (dialogLocked) return closeNoticeBase17();
  closeNoticeBase17();
  if (s?.alive && s.event) render();
};
const oldDeathView17 = deathView;
deathView = function () {
  const html = oldDeathView17(),
    w = s?.royal?.imperial,
    d = w?.lastDeath17,
    record = w?.history?.at(-1);
  if (!d?.player || !record) return html;
  const winner = record.candidates[record.winner];
  return (
    '<section class="imperial-panel16"><h2>🕯️ ' +
    esc(deathTitle17(d)) +
    '</h2><p>Mit deinem Tod ist die Kaiserwürde erloschen. Die 16 Königreiche haben einen neuen Kaiser gewählt. Deine Familie erbt nur die regionale Krone.</p>' +
    simpleMetrics([
      ['Neues Staatsoberhaupt', emperorTitle16(winner.gender) + ' ' + winner.name],
      ['Stimmen', record.count[record.winner] + ' von 16'],
    ]) +
    btn('Wahlergebnis ansehen', 'electionResult16(' + (w.history.length - 1) + ')', 'primary') +
    '</section>' +
    html
  );
};
