/* Version 27.1 – Grafenstand im Abenteuermodus („Vom Bauernsohn zum Reichsgrafen“).
 *
 * - Einkünfte: Wer als Reichsgraf eine eigene Grafschaft regiert, bekommt jedes Jahr ein Viertel der
 *   Grafschaftseinnahmen aus dem Kammergut (Domänen, Forste, Mühlen, Zehnt) ins Privatvermögen – zusätzlich
 *   zur Zivilliste. Die Steuern bleiben in der Staatskasse. Ein Reichsgraf ohne Grafschaft lebt von Gütern
 *   und Lehen. Beides sind Spielwerte, keine exakten historischen Zahlen.
 * - Titel der Kinder: Erbgraf für den Erben, weitere Söhne als Kind Junggraf, ab 18 Graf; Töchter
 *   unverheiratet Komtess, verheiratet Gräfin; darunter Freiherr/Freiin und Edler/Edle.
 * Zustand: l.hist26.kammer27 = true, sobald die Familie im Abenteuer eine Grafschaft erworben hat. Der
 * Merker bleibt beim Generationswechsel erhalten (hist26 wird an das Kind weitergegeben).
 *
 * Version 27.4 – dasselbe System im Normalmodus: Wer im historischen Normalmodus ein Land von der Grafschaft
 * bis zum Erzherzogtum regiert, bekommt ebenfalls das Kammergut; Kinder regierender Familien tragen die
 * passenden Titel (Erbgraf/Junggraf/Komtess, Erbprinz/Prinz/Prinzessin, Kronprinz …); der Landadel lebt von
 * den Einkünften seines Guts, die Kinder heißen Freiherr/Freiin (vor 1450 Junker/Edelfräulein).
 * Die anderen Abenteuer („Fürstentum“, „Hanse“) bleiben unverändert.
 */
const KAMMER_SHARE27 = 0.25; // Anteil der Grafschaftseinnahmen fürs Privatvermögen
const LEHEN_EUR27 = 120000; // Reichsgraf ohne Grafschaft: Einkünfte aus Gütern und Lehen (heutige Euro)
const GUT_EUR27 = 50000; // Landadel im Normalmodus: Einkünfte aus dem eigenen Gut (heutige Euro)
// Länder mit Kammergut: weltliche Herrschaften von der Grafschaft bis zum Erzherzogtum
const GRAF_TYPES27 = [
  'county',
  'principality',
  'margraviate',
  'landgraviate',
  'palatinate',
  'duchy',
  'grandduchy',
  'archduchy',
];

// Abenteuer „Bauernsohn“ (und dessen Nachfahren) sowie der ganze historische Normalmodus
const grafLine27 = (l) => !!l?.hist26 && (l.adv27?.id === 'bauer' || !!l.hist26.kammer27 || !l.adv27);
// Das eigene Hauptland, wenn es Kammergut abwirft (im Abenteuer nur die erworbene Grafschaft)
function myCounty27(l) {
  if (!grafLine27(l) || !iRule26(l)) return null;
  const t = myTerr26(l);
  if (!t) return null;
  if (l.adv27) return t.t === 'county' ? t : null;
  return GRAF_TYPES27.includes(t.t) && hereditary26(t) ? t : null;
}
// Länder mit Kammergut: die eigene Grafschaft und (ab 27.3) durch Heirat vereinte Länder
function kammerLands27(l) {
  if (!grafLine27(l) || !iRule26(l)) return [];
  const y = histYear26(l),
    united = l.hist26.united27 || [],
    // nach einer Vereinigung bringt auch ein ranghöheres Hauptland (Herzogtum, Königreich) Kammergut
    main = myCounty27(l) || (united.some((id) => myLands26(l).includes(id)) ? myTerr26(l) : null);
  return [
    ...(main ? [main] : []),
    ...myLands26(l)
      .filter((id) => united.includes(id))
      .map((id) => terrAt26(id, y))
      .filter(Boolean),
  ];
}
const kammerName27 = (l) => {
  const lands = kammerLands27(l);
  return lands.length > 1 ? 'vereinten Länder' : lands[0] ? lands[0].n : '';
};
// Jährliche Kammergut-Einkünfte in heutigen Euro (vor Schwankungen)
function kammerEur27(l) {
  return kammerLands27(l).reduce((n, t) => {
    const st = l.hist26.w.t[t.id];
    return n + (st ? Math.round(terrIncome26(st, t, eraYear(l)) * KAMMER_SHARE27) : 0);
  }, 0);
}
const lehenEur27 = (l) => (l?.adv27?.id === 'bauer' && advRung27(l) >= 5 && !iRule26(l) ? LEHEN_EUR27 : 0);
// Landadel im Normalmodus (Ritter/Freiherr ohne eigenes Land): Einkünfte aus dem Gut ab 18
const gutEur27 = (l) =>
  l?.hist26 && !l.adv27 && l.hist26.estate === 'gentry' && !myTerr26(l) && l.age >= 18 ? GUT_EUR27 : 0;

function grafYear27(l) {
  if (!l?.alive || !grafLine27(l)) return;
  const name = kammerName27(l);
  if (name) {
    const amt = advMoney27(l, kammerEur27(l) * (0.85 + Math.random() * 0.3));
    advGet28(l, amt, 'Kammergut der ' + name);
    addLog(
      l,
      '🏰 Einkünfte aus dem Kammergut der ' + name + ' (Domänen, Forste, Mühlen, Zehnt): ' + fmt(amt) + '.',
      'Grafschaft',
      'good',
    );
    return;
  }
  const lehen = lehenEur27(l);
  if (lehen) {
    const amt = advMoney27(l, lehen * (0.9 + Math.random() * 0.2));
    advGet28(l, amt, 'Güter und Lehen');
    addLog(l, '🌾 Einkünfte aus deinen Gütern und Lehen: ' + fmt(amt) + '.', 'Grafschaft', 'good');
    return;
  }
  const gut = gutEur27(l);
  if (gut) {
    const amt = advMoney27(l, gut * (0.85 + Math.random() * 0.3));
    advGet28(l, amt, 'Einkünfte aus dem Gut');
    addLog(l, '🌾 Einkünfte aus deinem Gut (Pacht, Felder, Wald): ' + fmt(amt) + '.', 'Gut', 'good');
  }
}

// Erwerb der Grafschaft merkt sich die Familie
const advBuyCountyGraf27 = advBuyCounty27;
advBuyCounty27 = function (id) {
  const r = advBuyCountyGraf27(id);
  if (s?.hist26 && iRule26(s)) s.hist26.kammer27 = true;
  return r;
};

const yearAdvanceGraf27 = yearAdvance;
yearAdvance = function (l, ...args) {
  const before = l?.hist26 ? eraYear(l) : 0;
  const r = yearAdvanceGraf27(l, ...args);
  if (l?.hist26 && grafLine27(l)) for (let y = before + 1; y <= eraYear(l); y++) grafYear27(l);
  return r;
};

// --- Titel der Kinder ---
// Grafenkinder: Erbe = Erbgraf; weitere Söhne als Kind Junggraf, ab 18 Graf;
// Töchter unverheiratet Komtess, nach der Hochzeit Gräfin.
function countKid27(p, by) {
  if (p.gender === 'w') return (p.married26 || p.spouse ? 'Gräfin' : 'Komtess') + by;
  return (p.age < 18 ? 'Junggraf' : 'Graf') + by;
}
function childTitle27(l, p) {
  if (p.role !== 'child' || !grafLine27(l)) return '';
  const w = p.gender === 'w',
    t = myCounty27(l) || (!l.adv27 && iRule26(l) ? myTerr26(l) : null);
  if (t) {
    const heir = hereditary26(t) ? myHeirs26(l, t)[0] : null,
      by = ' von ' + shortName26(t.n);
    if (p.alive && heir?.id === p.id) return heirTitle26(t, p.gender, histYear26(l));
    if (t.t === 'county') return countKid27(p, by);
    const kt = kidTitle26(t, p.gender);
    return kt || '';
  }
  if (!l.adv27 && l.hist26.estate === 'gentry' && !myTerr26(l)) {
    if (histYear26(l) < 1450) return w ? 'Edelfräulein' : 'Junker';
    return w ? (p.married26 || p.spouse ? 'Freifrau' : 'Freiin') : 'Freiherr';
  }
  const r = l.adv27?.id === 'bauer' ? advRung27(l) : 0;
  if (r >= 5) return countKid27(p, '');
  if (r >= 4) return w ? 'Freiin' : 'Freiherr';
  if (r >= 2) return w ? 'Edle' : 'Edler';
  return '';
}
const roleGraf27 = role;
role = function (p) {
  const base = roleGraf27(p),
    t = s ? childTitle27(s, p) : '';
  return t && !base.includes(t) ? base + ' · ' + t : base;
};
