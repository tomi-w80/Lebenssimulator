/* Version 27, Etappe 3 – Optik (Normal- und Abenteuermodus).
 *  - Porträts altern sichtbar (Falten, Krähenfüße, Altersflecken; graue Haare in js/16-portraits.js)
 *    und tragen in früheren Epochen passende Kleidung: Gugel und Schleier, Halskrause, Jabot und Spitze,
 *    Vatermörder und Halsbinde, Stehkragen, Anzug mit Krawatte. Herrscher tragen Hermelin.
 *  - Lebensrückblick mit Zeitleiste, Vermögenskurve und Eckdaten (jederzeit und nach dem Tod).
 *  - Stammbaum: Vorfahren mit Porträt, Lebensdaten, Epoche und Titel.
 * Die Kleidung ist eine vereinfachte, spielerische Darstellung der jeweiligen Mode. */

// --- Kleidung nach Epoche ---
const DRESS27 = [
  { until: 1450, key: 'mittelalter', name: 'Gugel und Schleier' },
  { until: 1640, key: 'renaissance', name: 'Halskrause' },
  { until: 1790, key: 'barock', name: 'Jabot und Spitze' },
  { until: 1870, key: 'biedermeier', name: 'Vatermörder und Halsbinde' },
  { until: 1918, key: 'kaiserzeit', name: 'Stehkragen' },
  { until: 1960, key: 'nachkrieg', name: 'Anzug und Bluse' },
];
// Das Jahr der Spielwelt (nur Leben mit Startjahr in der Vergangenheit; die Gegenwart bleibt wie bisher)
function dressYear27(l = typeof s !== 'undefined' ? s : null) {
  if (!l || typeof eraYear !== 'function') return null;
  const y = eraYear(l);
  return Number.isFinite(y) && y < 1960 ? y : null;
}
function dressStyle27(year) {
  if (year == null) return null;
  return DRESS27.find((d) => year < d.until)?.key || null;
}
// Wer gerade gezeichnet wird (Geschlecht steckt nicht im Aussehen)
let portraitSexV27 = null,
  portraitDressV27 = null;
function portraitKeyV27() {
  return portraitDressV27 ? portraitDressV27 + ':' + (portraitSexV27 || 'm') : '';
}
const portraitAdv27 = portrait;
portrait = function (raw, age = 18, rank = null) {
  const prevSex = portraitSexV27,
    prevDress = portraitDressV27;
  try {
    if (typeof s !== 'undefined' && s && raw === s.appearance) portraitSexV27 = s.gender;
    portraitDressV27 = dressStyle27(dressYear27());
    return portraitAdv27(raw, age, rank);
  } finally {
    portraitSexV27 = prevSex;
    portraitDressV27 = prevDress;
  }
};
const portraitForAdv27 = portraitFor;
portraitFor = function (p) {
  const prev = portraitSexV27;
  portraitSexV27 = p?.gender || null;
  try {
    return portraitForAdv27(p);
  } finally {
    portraitSexV27 = prev;
  }
};

// Wird von paintPortraitV11 am Ende aufgerufen (Koordinaten 220 × 220)
function portraitExtrasV27(c, a, age, rank) {
  c.save();
  const P = (fill, draw, stroke, w = 1) => {
    c.beginPath();
    draw(c);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.lineCap = 'round';
      c.stroke();
    }
  };
  const E = (x, y, rx, ry, fill, stroke, w) =>
    P(fill, (q) => q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), stroke, w);
  const L = (color, w, draw) => P(null, draw, color, w);
  const baby = age < 6;
  // Falten: ab 50 Krähenfüße, ab 70 Tränensäcke und mehr Stirnfalten, ab 85 Altersflecken
  if (!baby && age >= 50) {
    const tone = age >= 70 ? '#5e3a3355' : '#5e3a3330';
    for (const side of [-1, 1]) {
      const x = 110 + side * 40;
      for (const dy of [-4, 0, 4])
        L(tone, 0.9, (q) => {
          q.moveTo(x, 96 + dy * 0.6);
          q.lineTo(x + side * 7, 96 + dy);
        });
      if (age >= 70)
        L(tone, 1, (q) => {
          q.moveTo(110 + side * 16, 106);
          q.quadraticCurveTo(110 + side * 24, 110, 110 + side * 32, 106);
        });
    }
    if (age >= 70)
      for (const y of [54, 59, 70])
        L('#5e3a3330', 1, (q) => {
          q.moveTo(88, y);
          q.quadraticCurveTo(110, y - 4, 132, y);
        });
    if (age >= 85)
      for (const [x, y, r] of [
        [92, 66, 2.2],
        [131, 72, 1.8],
        [80, 120, 2],
        [140, 126, 1.6],
      ])
        E(x, y, r, r * 0.8, '#7a52305a');
  }
  const dress = portraitDressV27,
    w = portraitSexV27 === 'w' || (!portraitSexV27 && /long|bob|wavy|braids|ponytail/.test(a.styles || ''));
  if (dress && !baby) {
    const base = a.clothes || '#2b765d',
      dark = shadeV11(base, -0.45),
      mid = shadeV11(base, -0.2),
      white = '#f4efe4',
      shadow = '#c9c0ad',
      coat = (color) =>
        P(color, (q) => {
          q.moveTo(15, 220);
          q.bezierCurveTo(21, 190, 43, 182, 89, 177);
          q.lineTo(131, 177);
          q.bezierCurveTo(177, 181, 199, 191, 205, 220);
          q.closePath();
        });
    const lapels = (color) => {
      for (const side of [-1, 1])
        P(color, (q) => {
          q.moveTo(110 + side * 22, 177);
          q.lineTo(110 + side * 6, 210);
          q.lineTo(110 + side * 10, 220);
          q.lineTo(110 + side * 40, 220);
          q.lineTo(110 + side * 34, 182);
          q.closePath();
        });
    };
    if (dress === 'mittelalter') {
      coat(shadeV11('#6d5640', -0.1));
      if (w) {
        // Gebende: weißes Tuch um Kinn und Hals
        P(
          white,
          (q) => {
            q.moveTo(80, 150);
            q.quadraticCurveTo(110, 196, 140, 150);
            q.lineTo(146, 184);
            q.quadraticCurveTo(110, 204, 74, 184);
            q.closePath();
          },
          shadow,
          1,
        );
      } else {
        // Gugel: Kapuzenkragen über den Schultern
        P(
          shadeV11(base, -0.3),
          (q) => {
            q.moveTo(36, 214);
            q.quadraticCurveTo(52, 182, 88, 174);
            q.quadraticCurveTo(110, 186, 132, 174);
            q.quadraticCurveTo(168, 182, 184, 214);
            q.quadraticCurveTo(110, 226, 36, 214);
            q.closePath();
          },
          dark,
          1.2,
        );
        E(110, 177, 27, 8, null, dark, 2);
      }
    } else if (dress === 'renaissance') {
      coat(dark);
      for (let y = 192; y < 220; y += 9) E(110, y, 2.2, 2.2, '#e3c169');
      // Halskrause: weiße, gefältelte Krause
      E(110, 180, w ? 34 : 40, w ? 9 : 11, white, shadow, 1.2);
      for (let i = 0; i < 22; i++) {
        const t = (i / 22) * Math.PI * 2,
          rx = w ? 34 : 40,
          ry = w ? 9 : 11;
        L(shadow, 0.9, (q) => {
          q.moveTo(110 + Math.cos(t) * rx * 0.55, 180 + Math.sin(t) * ry * 0.55);
          q.lineTo(110 + Math.cos(t) * rx, 180 + Math.sin(t) * ry);
        });
      }
      if (w)
        for (let i = 0; i < 9; i++)
          E(92 + i * 4.5, 190 + Math.sin((i / 8) * Math.PI) * 5, 1.6, 1.6, '#fffaf0');
    } else if (dress === 'barock') {
      coat(mid);
      if (w) {
        // Spitzenbesatz und Perlenkette
        L(white, 3, (q) => {
          q.moveTo(70, 196);
          q.quadraticCurveTo(110, 214, 150, 196);
        });
        for (let i = 0; i < 11; i++)
          E(88 + i * 4.4, 182 + Math.sin((i / 10) * Math.PI) * 7, 1.7, 1.7, '#fffaf0', shadow, 0.4);
      } else {
        lapels(dark);
        // Jabot: Spitzenkaskade
        P(
          white,
          (q) => {
            q.moveTo(100, 176);
            q.quadraticCurveTo(110, 184, 120, 176);
            q.lineTo(124, 190);
            q.quadraticCurveTo(110, 196, 96, 190);
            q.lineTo(102, 204);
            q.quadraticCurveTo(110, 210, 118, 204);
            q.lineTo(110, 214);
            q.closePath();
          },
          shadow,
          1,
        );
        for (const x of [95, 125]) for (let y = 196; y < 220; y += 8) E(x, y, 1.8, 1.8, '#e3c169');
      }
    } else if (dress === 'biedermeier') {
      if (w) {
        coat(mid);
        // Schultertuch und Brosche
        P(
          shadeV11(base, 0.35),
          (q) => {
            q.moveTo(26, 214);
            q.quadraticCurveTo(70, 176, 110, 196);
            q.quadraticCurveTo(150, 176, 194, 214);
            q.lineTo(110, 220);
            q.closePath();
          },
          shadeV11(base, 0.1),
          1,
        );
        E(110, 198, 4, 3, '#e3c169', '#8a6a2a', 0.8);
      } else {
        coat(dark);
        lapels(shadeV11(base, -0.6));
        // Vatermörder: hohe Kragenspitzen, schwarze Halsbinde
        for (const side of [-1, 1])
          P(
            white,
            (q) => {
              q.moveTo(110 + side * 4, 178);
              q.lineTo(110 + side * 24, 160);
              q.lineTo(110 + side * 22, 180);
              q.closePath();
            },
            shadow,
            0.8,
          );
        P('#1f1f24', (q) => {
          q.moveTo(90, 176);
          q.quadraticCurveTo(110, 186, 130, 176);
          q.lineTo(128, 186);
          q.quadraticCurveTo(110, 194, 92, 186);
          q.closePath();
        });
        E(110, 189, 5, 4, '#1f1f24');
      }
    } else if (dress === 'kaiserzeit') {
      if (w) {
        // Hochgeschlossene Bluse mit Spitzenrand und Kameebrosche
        coat('#ece6da');
        P(
          '#ece6da',
          (q) => {
            q.moveTo(88, 156);
            q.lineTo(132, 156);
            q.lineTo(134, 182);
            q.lineTo(86, 182);
            q.closePath();
          },
          shadow,
          0.8,
        );
        L(shadow, 1, (q) => {
          q.moveTo(88, 160);
          q.lineTo(132, 160);
        });
        E(110, 186, 5, 6, '#d8b7a0', '#8a6a2a', 1.2);
      } else {
        coat('#2b2d33');
        lapels('#1d1e22');
        // Stehkragen und schmale Krawatte
        P(
          white,
          (q) => {
            q.moveTo(88, 168);
            q.lineTo(132, 168);
            q.lineTo(132, 181);
            q.quadraticCurveTo(110, 188, 88, 181);
            q.closePath();
          },
          shadow,
          0.8,
        );
        P(dark, (q) => {
          q.moveTo(106, 184);
          q.lineTo(114, 184);
          q.lineTo(116, 218);
          q.lineTo(104, 218);
          q.closePath();
        });
      }
    } else if (dress === 'nachkrieg') {
      if (w) {
        coat(mid);
        // Bubikragen
        for (const side of [-1, 1]) E(110 + side * 13, 182, 14, 7, white, shadow, 0.8);
      } else {
        coat('#3a3f46');
        lapels('#2c3036');
        P(white, (q) => {
          q.moveTo(96, 178);
          q.lineTo(110, 196);
          q.lineTo(124, 178);
          q.closePath();
        });
        P(dark, (q) => {
          q.moveTo(107, 184);
          q.lineTo(113, 184);
          q.lineTo(117, 220);
          q.lineTo(103, 220);
          q.closePath();
        });
        E(110, 185, 4, 3, shadeV11(base, -0.55));
      }
    }
  }
  // Hermelin für Kaiser und Könige in früheren Epochen
  if (dress && !baby && (rank === 0 || rank === 1)) {
    P('#9b2335', (q) => {
      q.moveTo(15, 220);
      q.bezierCurveTo(19, 204, 30, 196, 46, 192);
      q.lineTo(174, 192);
      q.bezierCurveTo(190, 196, 201, 204, 205, 220);
      q.closePath();
    });
    P('#f7f4ee', (q) => {
      q.moveTo(28, 205);
      q.quadraticCurveTo(60, 186, 92, 184);
      q.lineTo(128, 184);
      q.quadraticCurveTo(160, 186, 192, 205);
      q.lineTo(186, 212);
      q.quadraticCurveTo(110, 194, 34, 212);
      q.closePath();
    });
    for (let i = 0; i < 9; i++) {
      const x = 42 + i * 17;
      P('#1d1d1d', (q) => {
        q.moveTo(x, 196 + Math.abs(i - 4) * 1.3);
        q.lineTo(x - 1.5, 202 + Math.abs(i - 4) * 1.3);
        q.lineTo(x + 1.5, 202 + Math.abs(i - 4) * 1.3);
        q.closePath();
      });
    }
  }
  c.restore();
}

// --- Lebensrückblick ---
const REVIEW_KEEP27 =
  /geboren|Geburt|kommt .* zur Welt|heirat|Hochzeit|verlob|Abschluss|Abitur|Diplom|Bachelor|Master|Studium|Ausbildung|Lehre|befördert|Beförderung|Chef|eingestellt|neuen? (Job|Stelle)|gegründet|gründe|übernimm|übernommen|gekauft|kaufst|geerbt|Erbe|gewählt|Bürgermeister|Kanzler|Minister|Abgeordnet|gekrönt|Krönung|Kaiser|König|Fürst|Herzog|Graf|Thron|Regent|abgedankt|Adel|Ziel erreicht|Abenteuer|Bonus erreicht|Million|ausgewandert|Staatsbürger|eingebürgert|gestorben|stirbt|verstorben|Ruhestand|Rente|geschieden|Scheidung|getrennt|Rivale|bloß|Schützling|Weggefährte|Erfolg/i;
// Todesfälle entfernter Verwandter (»… ist gestorben. X erbt …«) und Alltagsmeldungen bleiben weg
const REVIEW_SKIP27 =
  /Erkältung|Ein neues Lebensjahrzehnt|Rezession|Wirtschaft erholt|Du bist jetzt \d+|Du bist volljährig|(ge|ver)storben\. .*(erbt|Erbanteil)/i;
const LEAD_ICON27 = /^\p{Extended_Pictographic}\uFE0F?\s*/u;
const REVIEW_PHASES27 = [
  [0, '👶', 'Kindheit'],
  [13, '🎒', 'Jugend'],
  [20, '🌱', 'Junge Jahre'],
  [35, '🏠', 'Mittlere Jahre'],
  [55, '🍂', 'Späte Jahre'],
  [75, '🕰️', 'Lebensabend'],
];
function reviewHighlights27(l, max = 24) {
  const seen = new Set(),
    out = [];
  // Älteste zuerst; Entscheidungen, Geburtstage und Alltagsmeldungen bleiben weg
  for (const e of [...(l.log || [])].reverse()) {
    if (!e?.text || e.type === 'Entscheidung' || e.type === 'Geburtstag') continue;
    if (REVIEW_SKIP27.test(e.text) || !REVIEW_KEEP27.test(e.text)) continue;
    const key = e.text.replace(/\d+/g, '#');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  if (out.length <= max) return out;
  // Gleichmäßig über das Leben verteilen; erster und letzter Wendepunkt bleiben immer
  const step = (out.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => out[Math.round(i * step)]);
}
function reviewIcon27(e) {
  const m = String(e.text).match(LEAD_ICON27);
  if (m) return m[0].trim();
  return (
    {
      Familie: '👪',
      Beziehungen: '❤️',
      Beruf: '💼',
      Karriere: '💼',
      Schule: '🎓',
      Bildung: '🎓',
      Unternehmen: '🏢',
      Finanzen: '💰',
      Besitz: '🏠',
      Politik: '🏛️',
      Königshaus: '👑',
      Abenteuer: '⚔️',
      Lebensende: '🕊️',
      Erbe: '📜',
    }[e.type] || '•'
  );
}
function wealthCurve27(l) {
  const h = (l.history || []).filter((x) => Number.isFinite(x?.wealth));
  if (h.length < 3) return '';
  const W = 300,
    H = 70,
    vals = h.map((x) => x.wealth),
    lo = Math.min(0, ...vals),
    hi = Math.max(1, ...vals),
    a0 = h[0].age,
    a1 = h.at(-1).age || a0 + 1,
    X = (age) => ((age - a0) / Math.max(1, a1 - a0)) * W,
    Y = (v) => H - ((v - lo) / (hi - lo)) * (H - 6) - 3,
    pts = h.map((x) => X(x.age).toFixed(1) + ',' + Y(x.wealth).toFixed(1)).join(' '),
    peak = h.reduce((m, x) => (x.wealth > m.wealth ? x : m), h[0]);
  return (
    '<figure class="review-curve27"><svg viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" preserveAspectRatio="none" role="img" aria-label="Vermögen im Lauf des Lebens"><polyline points="0,' +
    H +
    ' ' +
    pts +
    ' ' +
    W +
    ',' +
    H +
    '" class="area"/><polyline points="' +
    pts +
    '" class="line"/></svg><figcaption>Vermögen im Lauf des Lebens · Höchststand ' +
    fmt(peak.wealth) +
    ' mit ' +
    peak.age +
    ' Jahren</figcaption></figure>'
  );
}
function reviewTitle27(l) {
  try {
    if (typeof isHist26 === 'function' && isHist26(l) && typeof myTitle26 === 'function')
      return myTitle26(l) || '';
    if (l.royal && typeof royalTitle === 'function') return royalTitle(l);
  } catch (e) {}
  return '';
}
// birthYear() liefert das aktuelle Spieljahr; geboren ist man »Alter« Jahre früher
const bornYear27 = (l) => birthYear(l) - l.age;
function lifeReviewHTML27(l) {
  const by = bornYear27(l),
    items = reviewHighlights27(l),
    kids = (l.family || []).filter((p) => p.role === 'child').length,
    title = reviewTitle27(l),
    dress = dressStyle27(dressYear27(l));
  let phase = -1;
  const timeline = items
    .map((e) => {
      let html = '';
      const p = REVIEW_PHASES27.reduce((k, x, i) => (e.age >= x[0] ? i : k), 0);
      if (p !== phase) {
        phase = p;
        html +=
          '<li class="phase27"><span>' + REVIEW_PHASES27[p][1] + '</span>' + REVIEW_PHASES27[p][2] + '</li>';
      }
      return (
        html +
        '<li class="moment27 ' +
        (e.tone === 'good' ? 'good' : e.tone === 'bad' ? 'bad' : '') +
        '"><span class="dot27">' +
        reviewIcon27(e) +
        '</span><div><small>' +
        (Number.isFinite(by) ? by + e.age + ' · ' : '') +
        e.age +
        ' Jahre</small><p>' +
        esc(String(e.text).replace(LEAD_ICON27, '')) +
        '</p></div></li>'
      );
    })
    .join('');
  return (
    '<div class="review27"><div class="review-head27">' +
    portrait(l.appearance, l.age) +
    '<div><b>' +
    esc(l.name) +
    '</b>' +
    (title ? '<small>' + esc(title) + '</small>' : '') +
    '<small>' +
    (Number.isFinite(by) ? (l.alive ? '* ' + by : by + ' – ' + (by + l.age)) + ' · ' : '') +
    l.age +
    ' Jahre' +
    (l.generation > 1 ? ' · Generation ' + l.generation : '') +
    '</small>' +
    (dress ? '<small>Mode der Zeit: ' + esc(DRESS27.find((d) => d.key === dress).name) + '</small>' : '') +
    '</div></div><div class="review-facts27">' +
    '<div><b>' +
    fmt(netWorth(l)) +
    '</b><small>Vermögen</small></div><div><b>' +
    kids +
    '</b><small>' +
    (kids === 1 ? 'Kind' : 'Kinder') +
    '</small></div><div><b>' +
    items.length +
    '</b><small>Wendepunkte</small></div></div>' +
    wealthCurve27(l) +
    (timeline
      ? '<ol class="timeline27">' + timeline + '</ol>'
      : '<p class="muted">Noch keine besonderen Wendepunkte – dein Leben hat gerade erst begonnen.</p>') +
    '</div>'
  );
}
function lifeReview27() {
  if (!s) return;
  modal(
    '📜 Lebensrückblick',
    lifeReviewHTML27(s) +
      '<div class="button-row">' +
      btn('Schließen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
// Knopf neben der Lebenschronik
const simpleHomeOptik27 = simpleHome;
simpleHome = function (...args) {
  const html = simpleHomeOptik27(...args),
    i = html.indexOf('Lebenschronik</h1>'),
    j = i < 0 ? -1 : html.indexOf('</header>', i);
  if (j < 0) return html;
  return (
    html.slice(0, j) +
    '<button type="button" class="review-btn27" onclick="lifeReview27()">📜 Lebensrückblick</button>' +
    html.slice(j)
  );
};
// Nach dem Tod: der Rückblick gehört zur Erinnerung
const deathViewOptik27 = deathView;
deathView = function (...args) {
  const html = deathViewOptik27(...args);
  return (
    html +
    '<section class="card review-card27"><h2>📜 Dein Leben im Rückblick</h2>' +
    lifeReviewHTML27(s) +
    '</section>'
  );
};

// --- Stammbaum: Vorfahren mit Bild ---
const continueChildOptik27 = continueChild;
continueChild = function (pid) {
  const old = s,
    info = old
      ? {
          app: old.appearance ? { ...old.appearance } : null,
          g: old.gender,
          title: reviewTitle27(old),
          // Kleidung aus der Lebensmitte (etwa mit 40)
          dress: (() => {
            const y = eraYear(old) - old.age + Math.min(old.age, 40);
            return y < 1960 ? dressStyle27(y) : null;
          })(),
          ruler: !!(
            old.royal ||
            (typeof isHist26 === 'function' && isHist26(old) && old.hist26?.role === 'ruler')
          ),
        }
      : null;
  const r = continueChildOptik27(pid);
  if (info && s && s !== old) {
    const d = s.dynasty?.at(-1);
    if (d && d.name === old.name) Object.assign(d, info);
  }
  return r;
};
function ancestorPortrait27(d) {
  if (!d.app) return '📜';
  const prevS = portraitSexV27,
    prevD = portraitDressV27;
  try {
    portraitSexV27 = d.g || 'm';
    // Vorfahren tragen die Mode ihrer eigenen Zeit
    return portraitAdv27Raw(d.app, Math.max(18, d.age || 60), d.ruler ? 1 : null, d.dress || null);
  } finally {
    portraitSexV27 = prevS;
    portraitDressV27 = prevD;
  }
}
function portraitAdv27Raw(app, age, rank, dress) {
  portraitDressV27 = dress;
  return portraitAdv27(app, age, rank);
}
const familyTreeOptik27 = familyTree25;
familyTree25 = function (...args) {
  let html = familyTreeOptik27(...args);
  const anc = (s.dynasty || []).slice(-12);
  if (!anc.length) return html;
  // Die Vorfahren-Zeile neu zeichnen: mit Porträt, Lebensdaten, Epoche und Titel
  const i = html.indexOf('<section class="tree-row25"><h3>Vorfahren</h3>');
  if (i < 0) return html;
  const j = html.indexOf('</section>', i) + '</section>'.length;
  const era = (y) =>
    byYear(
      ERA_PERIODS.map((p) => [p.from, p.name]),
      y,
    )?.[1] || '';
  const row =
    '<section class="tree-row25 ancestors27"><h3>Vorfahren · ' +
    anc.length +
    (anc.length === 1 ? ' Generation' : ' Generationen') +
    '</h3><div class="tree-people25">' +
    anc
      .map((a) => {
        const died = Number.isFinite(a.year) ? a.year : null;
        return (
          '<div class="tree-node25 dead ancestor' +
          (a.ruler ? ' ruler27' : '') +
          '"><span class="tree-avatar25">' +
          ancestorPortrait27(a) +
          '</span><b>' +
          (a.ruler ? '👑 ' : '') +
          esc(a.name) +
          '</b>' +
          (a.title ? '<small class="tree-job25">' + esc(a.title) + '</small>' : '') +
          '<small>Generation ' +
          a.generation +
          (died != null ? ' · ' + (died - (a.age || 0)) + '–' + died : '') +
          ' · ' +
          a.age +
          ' J.</small>' +
          (died != null && died < PRESENT_YEAR ? '<small>' + esc(era(died)) + '</small>' : '') +
          (a.company ? '<small class="tree-job25">🏢 ' + esc(a.company) + '</small>' : '') +
          '</div>'
        );
      })
      .join('') +
    '</div></section>';
  return html.slice(0, i) + row + html.slice(j);
};
