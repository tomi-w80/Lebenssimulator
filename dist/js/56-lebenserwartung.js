/* V28 Etappe 1: Längeres Leben, Leibarzt und Kur (beide Modi).
   Bisher erholte sich die Gesundheit nie von selbst: Jede Krankheit kostete dauerhaft Punkte, und ab 50 wurde mit
   einem hohen Gesundheitsanteil gewürfelt – Spielfiguren starben meist mit 51–55. Jetzt:
   - Sterblichkeit steigt sanft mit dem Alter; schlechte Gesundheit zählt vor allem im Alter. Mildere Epochenzuschläge
     (wer die Kindheit überlebte, wurde früher oft 60–70). Gilt für alle Figuren.
   - Natürliche Erholung ohne Krankheit; eine abgeklungene Krankheit gibt einen Teil der Punkte zurück.
   - Leibarzt (vor 1900) bzw. Privatarzt: jährliche Kosten, Gesundheit +2/Jahr, behandelt eine Beschwerde pro Jahr.
   - Kur bzw. Badereise: einmal im Jahr, Gesundheit und Zufriedenheit, lindert eine Beschwerde.
   - Geschätzte Lebenserwartung im Gesundheitszentrum (Spielwert). */

const eraYear28 = (l) => (typeof eraYear === 'function' && l ? eraYear(l) : new Date().getFullYear());
const eraMortality28 = (y) =>
  y < 1700 ? 1.35 : y < 1800 ? 1.3 : y < 1900 ? 1.2 : y < 1950 ? 1.05 : y < 1990 ? 0.9 : 0.75;

function mortality28(age, health, year) {
  if (age < 45) return 0;
  const a = age < 58 ? 0.003 : 0.003 + (age - 58) ** 2 / 4200,
    h = (100 - clamp(health)) * 0.00022 * (age < 60 ? 0.5 : 1 + (age - 60) / 25);
  return Math.min(0.95, (a + h) * eraMortality28(year));
}
mortality = function (age, health) {
  return mortality28(age, health, eraYear28(s));
};

// Geschätzte Lebenserwartung bei gleichbleibender Gesundheit (Spielwert)
function lifeExpect28(l) {
  const y = eraYear28(l);
  let alive = 1,
    e = l.age;
  for (let a = l.age + 1; a < 115 && alive > 0.001; a++) {
    alive *= 1 - (a > 50 ? mortality28(a, l.health, y) : 0);
    e += alive;
  }
  return Math.round(e);
}

const physLabel28 = (l) => (eraYear28(l) < 1900 ? 'Leibarzt' : 'Privatarzt');
const kurLabel28 = (l) => (eraYear28(l) < 1900 ? 'Badereise' : 'Kur');
// Vor 1900 waren Ärzte im Verhältnis zum Einkommen viel teurer (Leibarzt um 1500 etwa 40 fl im Jahr)
const physPay28 = (l) => price(l, eraYear28(l) < 1900 ? 80000 : 9000);
const kurCost28 = (l) => price(l, eraYear28(l) < 1900 ? 20000 : 1800);
const courtPhysician28 = (l) => !!l?.royal?.court25?.physician;

// Jahreswechsel: Erholung, Leibarzt, abgeklungene Krankheiten
const yearAdvanceHealth28 = yearAdvance;
yearAdvance = function (l, ...args) {
  const before = (l?.conditions || []).map((c) => ({ id: c.id, severity: c.severity }));
  const r = yearAdvanceHealth28(l, ...args);
  if (!l?.alive) return r;
  l.conditions ||= [];
  // Abgeklungene Krankheiten geben die Hälfte der verlorenen Punkte zurück
  for (const c of before)
    if (!l.conditions.some((x) => x.id === c.id))
      l.health = clamp(l.health + Math.round((c.severity || 0) * 0.5));
  // Leibarzt / Privatarzt
  if (l.physician28) {
    const pay = physPay28(l);
    if (l.cash < pay) {
      delete l.physician28;
      addLog(
        l,
        'Dein ' + physLabel28(l) + ' verlässt dich, weil du ihn nicht mehr bezahlen kannst.',
        'Gesundheit',
        'bad',
      );
    } else {
      spend(l, pay, physLabel28(l));
      l.health = clamp(l.health + 2);
      const c = l.conditions.sort((a, b) => b.severity - a.severity)[0];
      if (c) {
        l.conditions = l.conditions.filter((x) => x !== c);
        l.health = clamp(l.health + Math.round(c.severity * 0.8));
        addLog(l, 'Dein ' + physLabel28(l) + ' behandelt ' + c.name + '.', 'Gesundheit', 'good');
      }
    }
  }
  // Natürliche Erholung ohne Beschwerden, bis zu einer altersabhängigen Grenze
  if (!l.conditions.length) {
    const cap = clamp(90 - Math.max(0, l.age - 40) * 0.7),
      gain = l.age < 40 ? 2 : l.age < 75 ? 1 : 0;
    if (l.health < cap) l.health = Math.min(cap, l.health + gain);
  }
  return r;
};

function physicianToggle28() {
  if (!s?.alive || s.age < 18) return;
  if (s.physician28) {
    delete s.physician28;
    addLog(s, 'Du entlässt deinen ' + physLabel28(s) + '.', 'Gesundheit');
    return finish(physLabel28(s) + ' entlassen.');
  }
  if (s.cash < physPay28(s)) return;
  s.physician28 = { since: eraYear28(s) };
  addLog(s, 'Du stellst einen ' + physLabel28(s) + ' ein.', 'Gesundheit', 'good');
  finish(physLabel28(s) + ' eingestellt – er kümmert sich ab jetzt jedes Jahr um dich.');
}

function kur28() {
  if (!s?.alive || s.age < 18 || s.used.kur28 || s.cash < kurCost28(s)) return;
  s.used.kur28 = 1;
  spend(s, kurCost28(s), kurLabel28(s));
  s.health = clamp(s.health + 10);
  s.happy = clamp(s.happy + 6);
  const c = (s.conditions || []).sort((a, b) => b.severity - a.severity)[0];
  if (c) {
    s.conditions = s.conditions.filter((x) => x !== c);
    s.health = clamp(s.health + Math.round(c.severity * 0.5));
  }
  const text =
    eraYear28(s) < 1900
      ? 'Du reist in ein Heilbad, trinkst das Quellwasser und kommst erholt zurück.'
      : 'Du machst eine Kur und kommst erholt zurück.';
  addLog(s, text + (c ? ' ' + c.name + ' ist gelindert.' : ''), 'Gesundheit', 'good');
  finish(kurLabel28(s) + ' abgeschlossen.');
}

function lifeCard28() {
  if (!s) return '';
  const court = courtPhysician28(s),
    has = !!s.physician28,
    label = physLabel28(s),
    adult = s.age >= 18;
  return (
    '<div class="card"><h2>🕰️ Alter und Lebenserwartung</h2>' +
    '<div class="metric-grid">' +
    metric('Alter', s.age + ' Jahre') +
    metric('Lebenserwartung', 'etwa ' + lifeExpect28(s) + ' Jahre') +
    '</div>' +
    '<p class="small muted">Spielwert bei gleichbleibender Gesundheit. Gesundheit, ' +
    label +
    ' und ' +
    kurLabel28(s) +
    ' verlängern das Leben.</p>' +
    '<div class="button-row">' +
    (court
      ? '<p class="small">⚕️ Dein Hof hat bereits einen Leibarzt.</p>'
      : btn(
          has ? label + ' entlassen' : label + ' einstellen · ' + fmt(physPay28(s)) + '/Jahr',
          'physicianToggle28()',
          has ? 'secondary' : 'primary',
          !adult || (!has && s.cash < physPay28(s)),
        )) +
    btn(
      kurLabel28(s) + ' · ' + fmt(kurCost28(s)),
      'kur28()',
      'secondary',
      !adult || !!s.used.kur28 || s.cash < kurCost28(s),
    ) +
    '</div></div>'
  );
}
const healthPageLife28 = healthPage;
healthPage = function () {
  return healthPageLife28() + lifeCard28();
};
