/* Version 27.2 – Einkommensübersicht (beide Modi).
 *
 * Rechnet das Jahres-Bruttoeinkommen in Stufen zusammen:
 *   1. eigener Beruf (bzw. Ausbildung, Nebenjob, Rente, politisches Amt) – wie grossPay();
 *   2. Herrschaft: Zivilliste (4 % der Einnahmen), Kammergut der Grafschaft (25 %, js/51-grafenstand.js),
 *      Güter und Lehen – Schätzwerte, weil Ernten schwanken;
 *   → eigenes Jahresbruttoeinkommen;
 *   3. Einkommen von Ehepartner/in bzw. Partner/in;
 *   → Jahres-Gesamtbruttoeinkommen des Haushalts (dazu je Monat).
 * Mieten, Firmen, Zinsen und Abenteuer-Geschäfte schwanken stark; sie stehen weiter im Finanzbericht.
 */
function jobName27(l) {
  if (l.politics?.party && l.politics.rank >= 0 && (l.politics.paid || l.politics.rank >= 2))
    return typeof politicalRank === 'function' ? politicalRank(l, l.politics.rank) : 'Politisches Amt';
  if (l.job) {
    const j = typeof jobInfo === 'function' ? jobInfo(l) : null,
      pos = j?.levels?.[l.job.level];
    return j ? j.name + (pos && pos !== j.name ? ' (' + pos + ')' : '') : l.job.title || 'Anstellung';
  }
  if (l.study?.kind === 'training') return 'Ausbildung';
  if (l.parttime) return l.parttime.title || 'Nebenjob';
  if (l.retired) return 'Rente';
  return '';
}
function incomeParts27(l) {
  const own = [],
    est = (i, n, v) => v > 0 && own.push({ i, n, v: round2(v), est: true });
  const gross = grossPay(l) || 0,
    job = jobName27(l);
  own.push({ i: '💼', n: job ? 'Beruf: ' + job : 'Beruf: keine Anstellung', v: round2(gross) });
  if (l.hist26 && typeof myLands26 === 'function') {
    const y = histYear26(l),
      lands = myLands26(l)
        .map((id) => terrAt26(id, y))
        .filter(Boolean),
      civil = lands.reduce(
        (n, t) => n + Math.round(terrIncome26(l.hist26.w.t[t.id], t, eraYear(l)) * 0.04),
        0,
      ),
      names = lands.length > 1 ? 'vereinte Länder' : lands[0]?.n;
    if (lands.length) est('👑', 'Zivilliste · ' + names, price(l, civil));
    if (typeof kammerEur27 === 'function' && kammerEur27(l))
      est('🏰', 'Kammergut · ' + kammerName27(l).replace(/^vereinten/, 'vereinte'), price(l, kammerEur27(l)));
  }
  if (typeof lehenEur27 === 'function' && l.hist26) est('🌾', 'Güter und Lehen', price(l, lehenEur27(l)));
  if (typeof gutEur27 === 'function' && l.hist26) est('🌾', 'Einkünfte aus dem Gut', price(l, gutEur27(l)));
  const ownSum = round2(own.reduce((n, x) => n + x.v, 0));
  const p = l.age >= 18 ? currentPartner(l) : null,
    partner =
      p && p.alive && p.age >= 18
        ? {
            i: '💞',
            n:
              (l.married
                ? p.gender === 'w'
                  ? 'Ehefrau'
                  : 'Ehemann'
                : p.gender === 'w'
                  ? 'Partnerin'
                  : 'Partner') +
              ' ' +
              p.name +
              (p.age >= 67 ? ' (Rente)' : p.job && !/Kind|Schüler/.test(p.job) ? ' · ' + p.job : ''),
            v: round2(partnerGrossV11(l, p) || 0),
          }
        : null;
  return { own, ownSum, partner, total: round2(ownSum + (partner?.v || 0)) };
}
const incomeTotal27 = (l) => incomeParts27(l).total;

function incomeModal27() {
  if (!s) return;
  const x = incomeParts27(s),
    row = (r) =>
      '<tr><td>' +
      r.i +
      ' ' +
      esc(r.n) +
      (r.est ? ' <small>(geschätzt)</small>' : '') +
      '</td><td>' +
      fmt(r.v) +
      '</td></tr>',
    sum = (n, v, cls = '') =>
      '<tr class="inc27-sum ' + cls + '"><td><b>' + n + '</b></td><td><b>' + fmt(v) + '</b></td></tr>';
  modal(
    '💰 Einkommen im Jahr',
    simpleMetrics([
      ['Jahres-Gesamtbrutto', fmt(x.total)],
      ['Monatlich (Durchschnitt)', fmt(x.total / 12)],
    ]) +
      '<table class="table-simple inc27"><thead><tr><th>Quelle</th><th>Brutto im Jahr</th></tr></thead><tbody>' +
      x.own.map(row).join('') +
      sum('Dein Jahresbruttoeinkommen', x.ownSum) +
      (x.partner ? row(x.partner) : '') +
      sum('Jahres-Gesamtbruttoeinkommen (Haushalt)', x.total, 'inc27-total') +
      '</tbody></table>' +
      '<p class="small">Bruttowerte vor Abgaben. Einkünfte aus der Herrschaft hängen von Ernte und Wirtschaft ab und sind Schätzwerte. Mieten, Firmen, Zinsen und Geschäfte schwanken stark und stehen im Finanzbericht.</p>' +
      '<div class="button-row">' +
      btn('Finanzbericht', 'financialReport()', 'secondary') +
      btn('Schließen', 'closeModal()') +
      '</div>',
  );
}

// Vermögen: Summe oben und Eintrag zur Übersicht
const simpleMoneyInc27 = simpleMoney;
simpleMoney = function (...args) {
  const html = simpleMoneyInc27(...args);
  if (!s) return html;
  const x = incomeParts27(s),
    item = simpleItem(
      '💰',
      'Einkommen im Jahr',
      'Brutto gesamt ' + fmt(x.total) + (x.partner ? ' · mit ' + x.partner.n.split(' ')[0] : ''),
      'incomeModal27()',
    );
  const marker = 'Einkommen, Ausgaben und Vermögen</small></span>';
  const at = html.indexOf(marker);
  if (at < 0) return html + simpleGroup('Einkommen', [item]);
  const start = html.lastIndexOf('<button', at);
  return html.slice(0, start) + item + html.slice(start);
};

// Abenteuer-Karte: Einkommen auf einen Blick, sobald es mehr als ein Gehalt ist (Herrschaft, Lehen)
const advCardInc27 = advCard27;
advCard27 = function (l, ...args) {
  const html = advCardInc27(l, ...args);
  if (!html || l !== s || !l.alive || !l.adv27) return html;
  const x = incomeParts27(l);
  if (!x.own.some((r) => r.est)) return html;
  const i = html.lastIndexOf('</div></section>');
  if (i < 0) return html;
  return (
    html.slice(0, i) +
    '<p class="inc27-line">💰 Einkommen im Jahr: <b>' +
    fmt(x.total) +
    '</b> brutto</p>' +
    btn('💰 Einkommen ansehen', 'incomeModal27()', 'secondary') +
    html.slice(i)
  );
};

// Finanzbericht: eigene und gesamte Bruttoeinkünfte ergänzen
const financeSnapshotInc27 = financeSnapshot;
financeSnapshot = function (l) {
  const f = financeSnapshotInc27(l),
    x = incomeParts27(l);
  return { ...f, ownGross27: x.ownSum, totalGross27: x.total };
};
