/* Version 32, Etappe 1 – Kronen, Flaggen, Frisuren.
 *  - Kronen nach Rang statt einheitlicher Zackenkrone: Kaiserkrone (Plattenkrone mit Kreuz und Bügel),
 *    Königskrone (Blattzinken, Bügel, Reichsapfel), Kurhut und Erzherzogshut (Samt, Hermelin, Bügel),
 *    Herzogskrone (Blätter), Fürstenhut, Prinzenkrone, Grafenkrone (Perlenzinken), Freiherrenkrone.
 *    Gezeichnet auf den Porträts; über dem Wappen in der Kopfzeile erscheint die eigene Rangkrone.
 *    Vereinfachte, spielerische Darstellung der heraldischen Rangkronen.
 *  - Frauen, die das Spiel erzeugt (Ehefrauen, Schwiegertöchter, Verwandte), tragen lange Frisuren.
 *    Selbst eingestellte Frisuren bleiben unverändert.
 *  - Flaggen: Vorschlag aus dem Wappen mit drei Farben, neue Aufteilungen, alle Wappenbilder als Zeichen,
 *    das Wappenfenster zeigt die echte Flagge des Hauses. */

// --- Frisuren ---
const LONGSTYLES32 = ['long', 'wavy', 'braids', 'ponytail'];
const npcAppearanceV32 = npcAppearance;
npcAppearance = function (p) {
  const a = npcAppearanceV32(p);
  if (!p || p.appearance || p.gender !== 'w' || !a || LONGSTYLES32.includes(a.styles)) return a;
  let h = 7;
  for (const ch of String(p.id)) h = (Math.imul(h, 33) + ch.charCodeAt(0)) >>> 0;
  return { ...a, styles: LONGSTYLES32[h % LONGSTYLES32.length] };
};

// --- Kronen ---
const CROWNS32 = {
  kaiser: 'Kaiserkrone',
  koenig: 'Königskrone',
  kurhut: 'Kurhut',
  erzherzog: 'Erzherzogshut',
  herzog: 'Herzogskrone',
  fuerst: 'Fürstenhut',
  kronprinz: 'Kronprinzenkrone',
  prinz: 'Prinzenkrone',
  graf: 'Grafenkrone',
  freiherr: 'Freiherrenkrone',
};
// Normaler Königshaus-Modus: Rang 0 König … 4 Baron
const RANKCROWN32 = ['koenig', 'kronprinz', 'herzog', 'graf', 'freiherr'];
let crownTypeV32 = null,
  crownFemaleV32 = false;

// Rangkrone des Spielers im historischen Modus (null = keine Krone)
function histCrownType32(l) {
  if (typeof isHist26 !== 'function' || !isHist26(l) || typeof histCrown26 !== 'function') return null;
  if (histCrown26(l) == null) return null;
  const t = myTerr26(l),
    role = l.hist26.role,
    tt = t?.t;
  if (role === 'ruler') {
    if (amEmperor26(l) || tt === 'empire') return 'kaiser';
    if (tt === 'kingdom') return 'koenig';
    if (typeof isElector26 === 'function' && isElector26(t.id, histYear26(l))) return 'kurhut';
    if (tt === 'archduchy') return 'erzherzog';
    if (tt === 'duchy' || tt === 'grandduchy') return 'herzog';
    if (tt === 'county') return 'graf';
    return 'fuerst';
  }
  if (role === 'heir' && (tt === 'kingdom' || tt === 'empire')) return 'kronprinz';
  return ['kingdom', 'empire', 'archduchy', 'duchy', 'grandduchy'].includes(tt) ? 'prinz' : 'graf';
}
function crownTypeFor32(raw, rank) {
  if (!Number.isInteger(rank) || rank < 0 || rank > 4) return null;
  if (typeof s !== 'undefined' && s && raw === s.appearance) {
    const h = histCrownType32(s);
    if (h) return h;
  }
  return RANKCROWN32[rank];
}

// Zeichnet die Krone auf eine Leinwand (Porträt-Koordinaten 220 × 220, Kopfband bei y ≈ 50).
// velvet: Samtfarbe, silver: Silber statt Gold
function drawCrown32(c, type, { velvet = '#8e1f33', silver = false, female = false } = {}) {
  if (!CROWNS32[type]) return false;
  c.save();
  // Auf den Kopf setzen: etwas tiefer und breiter; Frauen tragen die Krone kleiner
  c.translate(110, 60);
  if (female) c.scale(0.98, 0.88);
  else c.scale(1.14, 1);
  c.translate(-110, -50);
  const cx = 110,
    by = 50; // Unterkante des Reifs
  const P = (fill, draw, stroke = '#6b4512', w = 1.4) => {
    c.beginPath();
    draw(c);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.stroke();
    }
  };
  const lin = (x, y, x2, y2, stops) => {
    const g = c.createLinearGradient(x, y, x2, y2);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  };
  const rad = (x, y, r, stops) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  };
  const metal = (y1, y2) =>
    lin(
      0,
      y1,
      0,
      y2,
      silver
        ? [
            [0, '#f4f8fa'],
            [0.45, '#b7c4cc'],
            [0.55, '#8d9ca6'],
            [1, '#e3eaee'],
          ]
        : [
            [0, '#fff2b8'],
            [0.4, '#e0a93a'],
            [0.6, '#b07a1c'],
            [1, '#f3cf6e'],
          ],
    );
  const metalH = (x1, x2) =>
    lin(
      x1,
      0,
      x2,
      0,
      silver
        ? [
            [0, '#7f8f99'],
            [0.3, '#eef4f6'],
            [0.7, '#c4d0d6'],
            [1, '#7f8f99'],
          ]
        : [
            [0, '#9a6614'],
            [0.28, '#ffe9a0'],
            [0.55, '#dca536'],
            [0.8, '#fff0b0'],
            [1, '#9a6614'],
          ],
    );
  const edge = silver ? '#56636b' : '#6b4512';
  const pearl = (x, y, r = 3.2) =>
    P(
      rad(x, y, r, [
        [0, '#ffffff'],
        [0.6, '#ece6da'],
        [1, '#a99f8f'],
      ]),
      (q) => q.arc(x, y, r, 0, Math.PI * 2),
      '#7d7363',
      0.6,
    );
  const gem = (x, y, rx, ry, col) => {
    P(
      rad(x, y, Math.max(rx, ry), [
        [0, '#ffffff'],
        [0.25, col],
        [1, shadeV11(col, -0.45)],
      ]),
      (q) => q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2),
      edge,
      0.8,
    );
  };
  // Samtkappe (Haube) bis zur Höhe top
  const cap = (half, top) =>
    P(
      lin(cx - half, top, cx + half, by, [
        [0, shadeV11(velvet, 0.25)],
        [0.5, velvet],
        [1, shadeV11(velvet, -0.35)],
      ]),
      (q) => {
        q.moveTo(cx - half, by - 6);
        q.bezierCurveTo(cx - half, top + 6, cx - half * 0.45, top, cx, top);
        q.bezierCurveTo(cx + half * 0.45, top, cx + half, top + 6, cx + half, by - 6);
        q.closePath();
      },
      shadeV11(velvet, -0.5),
      1,
    );
  // Reif: leicht gebogenes Band
  const band = (half, h = 11, jewels = true) => {
    P(
      metal(by - h, by),
      (q) => {
        q.moveTo(cx - half, by - h);
        q.quadraticCurveTo(cx, by - h + 5, cx + half, by - h);
        q.lineTo(cx + half, by - 1);
        q.quadraticCurveTo(cx, by + 5, cx - half, by - 1);
        q.closePath();
      },
      edge,
      1.3,
    );
    if (jewels) {
      const y = by - h / 2 + 1.5;
      gem(cx, y + 1.5, 4.2, 3.3, '#b3122e');
      gem(cx - half * 0.55, y + 0.6, 3, 2.6, '#1d5fb8');
      gem(cx + half * 0.55, y + 0.6, 3, 2.6, '#1d5fb8');
      pearl(cx - half * 0.28, y + 1.3, 1.9);
      pearl(cx + half * 0.28, y + 1.3, 1.9);
      pearl(cx - half * 0.82, y, 1.7);
      pearl(cx + half * 0.82, y, 1.7);
    }
  };
  // Hermelinstulp statt Reif
  const ermine = (half, h = 12) => {
    P(
      '#f7f3ea',
      (q) => {
        q.moveTo(cx - half - 2, by - h);
        q.quadraticCurveTo(cx, by - h + 5, cx + half + 2, by - h);
        q.lineTo(cx + half + 2, by);
        q.quadraticCurveTo(cx, by + 6, cx - half - 2, by);
        q.closePath();
      },
      '#b9ad97',
      1,
    );
    for (let i = -3; i <= 3; i++) {
      const x = cx + i * half * 0.3,
        y = by - h / 2 + 2 + Math.abs(i) * -0.4;
      P(
        '#1d1a17',
        (q) => {
          q.moveTo(x, y - 3);
          q.lineTo(x + 1.6, y + 2.5);
          q.lineTo(x - 1.6, y + 2.5);
          q.closePath();
        },
        null,
      );
      P('#1d1a17', (q) => q.arc(x, y - 3.2, 1.1, 0, Math.PI * 2), null);
    }
  };
  // Reichsapfel mit Kreuz an der Spitze
  const orb = (x, y, r = 5.2) => {
    P(
      metalH(x - r, x + r),
      (q) => {
        q.moveTo(x - 1.6, y - r - 9);
        q.lineTo(x + 1.6, y - r - 9);
        q.lineTo(x + 1.6, y - r - 5.6);
        q.lineTo(x + 4.6, y - r - 5.6);
        q.lineTo(x + 4.6, y - r - 2.6);
        q.lineTo(x + 1.6, y - r - 2.6);
        q.lineTo(x + 1.6, y - r);
        q.lineTo(x - 1.6, y - r);
        q.lineTo(x - 1.6, y - r - 2.6);
        q.lineTo(x - 4.6, y - r - 2.6);
        q.lineTo(x - 4.6, y - r - 5.6);
        q.lineTo(x - 1.6, y - r - 5.6);
        q.closePath();
      },
      edge,
      0.9,
    );
    P(
      rad(
        x,
        y,
        r,
        silver
          ? [
              [0, '#ffffff'],
              [0.5, '#b8c6ce'],
              [1, '#6f7f89'],
            ]
          : [
              [0, '#fff6c8'],
              [0.5, '#e0a93a'],
              [1, '#8f5e12'],
            ],
      ),
      (q) => q.arc(x, y, r, 0, Math.PI * 2),
      edge,
      1,
    );
    P(
      null,
      (q) => {
        q.moveTo(x - r, y);
        q.quadraticCurveTo(x, y + 2, x + r, y);
      },
      edge,
      0.8,
    );
  };
  // Bügel von (x1,y1) über die Spitze (cx, top) – mit Perlen besetzt
  const arch = (x1, y1, top, pearls = 4) => {
    P(
      null,
      (q) => {
        q.moveTo(x1, y1);
        q.quadraticCurveTo(x1 + (cx - x1) * 0.15, top - 2, cx, top);
      },
      edge,
      6.2,
    );
    P(
      null,
      (q) => {
        q.moveTo(x1, y1);
        q.quadraticCurveTo(x1 + (cx - x1) * 0.15, top - 2, cx, top);
      },
      metalH(Math.min(x1, cx), Math.max(x1, cx) + 1),
      4.2,
    );
    for (let i = 1; i <= pearls; i++) {
      const t = i / (pearls + 1),
        qx = x1 + (cx - x1) * 0.15,
        x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * qx + t * t * cx,
        y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (top - 2) + t * t * top;
      pearl(x, y, 1.6);
    }
  };
  // Blattzinke (Lilienblatt) mit Spitze bei (x, y)
  const leaf = (x, y, w, h) => {
    P(
      metal(y, y + h),
      (q) => {
        q.moveTo(x, y);
        q.bezierCurveTo(x + w * 0.35, y + h * 0.25, x + w * 0.55, y + h * 0.45, x + w * 0.5, y + h * 0.62);
        q.bezierCurveTo(x + w * 0.95, y + h * 0.45, x + w * 1.05, y + h * 0.85, x + w * 0.6, y + h);
        q.lineTo(x - w * 0.6, y + h);
        q.bezierCurveTo(x - w * 1.05, y + h * 0.85, x - w * 0.95, y + h * 0.45, x - w * 0.5, y + h * 0.62);
        q.bezierCurveTo(x - w * 0.55, y + h * 0.45, x - w * 0.35, y + h * 0.25, x, y);
        q.closePath();
      },
      edge,
      1,
    );
  };
  // Perlenzinke: Stab mit Perle
  const prong = (x, yTop, r = 3.3) => {
    P(
      null,
      (q) => {
        q.moveTo(x, by - 9);
        q.lineTo(x, yTop + r * 0.6);
      },
      edge,
      2.6,
    );
    P(
      null,
      (q) => {
        q.moveTo(x, by - 9);
        q.lineTo(x, yTop + r * 0.6);
      },
      metalH(x - 2, x + 2),
      1.5,
    );
    pearl(x, yTop, r);
  };
  // Kleines Tatzenkreuz als Zinke
  const crossPattee = (x, y, sz) => {
    P(
      metal(y - sz, y + sz),
      (q) => {
        q.moveTo(x - sz * 0.25, y - sz * 0.25);
        q.lineTo(x - sz * 0.55, y - sz);
        q.lineTo(x + sz * 0.55, y - sz);
        q.lineTo(x + sz * 0.25, y - sz * 0.25);
        q.lineTo(x + sz, y - sz * 0.55);
        q.lineTo(x + sz, y + sz * 0.55);
        q.lineTo(x + sz * 0.25, y + sz * 0.25);
        q.lineTo(x + sz * 0.55, y + sz);
        q.lineTo(x - sz * 0.55, y + sz);
        q.lineTo(x - sz * 0.25, y + sz * 0.25);
        q.lineTo(x - sz, y + sz * 0.55);
        q.lineTo(x - sz, y - sz * 0.55);
        q.closePath();
      },
      edge,
      0.9,
    );
  };

  switch (type) {
    case 'kaiser': {
      // Plattenkrone: Mitra-Haube, Seiten- und Stirnplatte mit Edelsteinen, Bügel und Kreuz
      cap(44, 12);
      const plate = (x1, x2, top, yb, front) => {
        P(
          metalH(x1, x2),
          (q) => {
            q.moveTo(x1, yb);
            q.lineTo(x1, top + 7);
            q.quadraticCurveTo(x1, top, (x1 + x2) / 2, top);
            q.quadraticCurveTo(x2, top, x2, top + 7);
            q.lineTo(x2, yb);
            q.closePath();
          },
          edge,
          1.4,
        );
        const w = x2 - x1,
          rows = front ? 3 : 2;
        for (let r = 0; r < rows; r++)
          for (let k = 0; k < (front ? 3 : 2); k++) {
            const x = x1 + (w * (k + 1)) / ((front ? 3 : 2) + 1),
              y = top + 9 + r * ((yb - top - 12) / rows);
            if ((r + k) % 2 === 0)
              gem(x, y, front ? 3.2 : 2.5, front ? 3.6 : 2.8, r === 1 ? '#1d5fb8' : '#2f8a4c');
            else pearl(x, y, front ? 2 : 1.6);
          }
      };
      plate(60, 84, 22, by, false);
      plate(136, 160, 22, by, false);
      plate(84, 136, 10, by + 2, true);
      gem(cx, 30, 5.2, 6, '#b3122e');
      // Bügel über die Stirnplatte nach hinten
      P(
        null,
        (q) => {
          q.moveTo(cx, 10);
          q.bezierCurveTo(cx + 4, 2, cx + 20, 0, cx + 28, 8);
        },
        edge,
        5.5,
      );
      P(
        null,
        (q) => {
          q.moveTo(cx, 10);
          q.bezierCurveTo(cx + 4, 2, cx + 20, 0, cx + 28, 8);
        },
        metalH(cx, cx + 28),
        3.6,
      );
      // Kreuz auf der Stirnplatte
      P(
        metalH(cx - 6, cx + 6),
        (q) => {
          q.moveTo(cx - 2.2, 10);
          q.lineTo(cx - 2.2, 3);
          q.lineTo(cx - 6.5, 3);
          q.lineTo(cx - 6.5, -1.5);
          q.lineTo(cx - 2.2, -1.5);
          q.lineTo(cx - 2.2, -6);
          q.lineTo(cx + 2.2, -6);
          q.lineTo(cx + 2.2, -1.5);
          q.lineTo(cx + 6.5, -1.5);
          q.lineTo(cx + 6.5, 3);
          q.lineTo(cx + 2.2, 3);
          q.lineTo(cx + 2.2, 10);
          q.closePath();
        },
        edge,
        1,
      );
      gem(cx, 0.8, 1.6, 1.6, '#b3122e');
      break;
    }
    case 'koenig': {
      cap(46, 16);
      arch(cx - 47, by - 10, 10, 4);
      arch(cx + 47, by - 10, 10, 4);
      P(
        null,
        (q) => {
          q.moveTo(cx, by - 10);
          q.lineTo(cx, 12);
        },
        edge,
        5.6,
      );
      P(
        null,
        (q) => {
          q.moveTo(cx, by - 10);
          q.lineTo(cx, 12);
        },
        metalH(cx - 3, cx + 3),
        3.8,
      );
      for (let y = 18; y < by - 12; y += 7) pearl(cx, y, 1.6);
      band(50, 12);
      for (const [x, s] of [
        [cx - 47, 0.7],
        [cx - 24, 0.9],
        [cx, 1.05],
        [cx + 24, 0.9],
        [cx + 47, 0.7],
      ])
        leaf(x, by - 12 - 16 * s, 8 * s, 16 * s);
      for (const x of [cx - 36, cx - 12, cx + 12, cx + 36]) pearl(x, by - 16, 2.2);
      orb(cx, 9);
      break;
    }
    case 'kronprinz': {
      cap(42, 20);
      arch(cx - 43, by - 10, 16, 3);
      arch(cx + 43, by - 10, 16, 3);
      band(46, 11);
      for (const [x, k] of [
        [cx - 42, 'l'],
        [cx - 21, 'c'],
        [cx, 'l'],
        [cx + 21, 'c'],
        [cx + 42, 'l'],
      ])
        k === 'l' ? leaf(x, by - 11 - 13, 6.5, 13) : crossPattee(x, by - 17, 5);
      orb(cx, 15, 4.2);
      break;
    }
    case 'prinz': {
      cap(40, 26);
      band(44, 10);
      for (const [x, k] of [
        [cx - 40, 'l'],
        [cx - 20, 'c'],
        [cx, 'l'],
        [cx + 20, 'c'],
        [cx + 40, 'l'],
      ])
        k === 'l' ? leaf(x, by - 10 - 12, 6, 12) : crossPattee(x, by - 15.5, 4.6);
      break;
    }
    case 'kurhut':
    case 'erzherzog': {
      cap(44, 12);
      // Ein Bügel über die Mitte, besetzt mit Perlen
      P(
        null,
        (q) => {
          q.moveTo(cx, by - 10);
          q.lineTo(cx, 12);
        },
        edge,
        6,
      );
      P(
        null,
        (q) => {
          q.moveTo(cx, by - 10);
          q.lineTo(cx, 12);
        },
        metalH(cx - 3, cx + 3),
        4.2,
      );
      for (let y = 17; y < by - 12; y += 6.5) pearl(cx, y, 1.8);
      if (type === 'erzherzog') {
        // Erzherzogshut: Zackenreif über dem Hermelin
        P(
          metal(by - 22, by - 10),
          (q) => {
            q.moveTo(cx - 44, by - 10);
            for (let i = 0; i <= 8; i++) {
              const x = cx - 44 + i * 11;
              q.lineTo(x - 5.5, by - 10);
              q.lineTo(x, by - 20 - (i % 2 ? 0 : 3));
              q.lineTo(x + 5.5, by - 10);
            }
            q.closePath();
          },
          edge,
          1,
        );
      }
      ermine(44, 13);
      orb(cx, 10);
      break;
    }
    case 'herzog': {
      cap(44, 20);
      band(48, 12);
      for (const [x, s] of [
        [cx - 45, 0.75],
        [cx - 23, 0.95],
        [cx, 1.1],
        [cx + 23, 0.95],
        [cx + 45, 0.75],
      ])
        leaf(x, by - 12 - 15 * s, 8.5 * s, 15 * s);
      for (const x of [cx - 34, cx - 11.5, cx + 11.5, cx + 34]) pearl(x, by - 15, 1.9);
      break;
    }
    case 'fuerst': {
      cap(43, 14);
      // Halbbügel links, rechts und in der Mitte
      arch(cx - 40, by - 12, 16, 2);
      arch(cx + 40, by - 12, 16, 2);
      ermine(43, 12);
      orb(cx, 14, 4.4);
      break;
    }
    case 'graf': {
      band(46, 10);
      // Neun Perlenzinken – vorne sind sieben zu sehen
      for (let i = -3; i <= 3; i++) prong(cx + i * 14.5, by - 22 + Math.abs(i) * 1.2, 3.1);
      break;
    }
    case 'freiherr': {
      band(44, 11, false);
      // Mit einer Perlenschnur umwunden
      for (let i = 0; i < 7; i++) {
        const x = cx - 39 + i * 13;
        P(
          null,
          (q) => {
            q.moveTo(x - 6, by - 2);
            q.lineTo(x + 6, by - 9);
          },
          '#efe9dd',
          2.6,
        );
        pearl(x, by - 5.5, 3);
      }
      break;
    }
  }
  c.restore();
  return true;
}

// Porträts: Krone nach Typ (16-portraits.js fragt crownV32, bevor es die alte Krone zeichnet)
function crownV32(c, rank, crownStyle) {
  if (!crownTypeV32) return false;
  return drawCrown32(c, crownTypeV32, {
    velvet: ['#8e1f33', '#96263e', '#26468b', '#4f6474'][crownStyle] || '#8e1f33',
    silver: crownStyle === 3,
    female: crownFemaleV32,
  });
}
const portraitKeyV32 = portraitKeyV27;
portraitKeyV27 = function () {
  return portraitKeyV32() + (crownTypeV32 ? '|' + crownTypeV32 + (crownFemaleV32 ? 'w' : '') : '');
};
const portraitV32 = portrait;
portrait = function (raw, age = 18, rank = null) {
  const prev = [crownTypeV32, crownFemaleV32];
  try {
    let r = rank;
    if (
      r == null &&
      typeof s !== 'undefined' &&
      s &&
      raw === s.appearance &&
      typeof histCrown26 === 'function'
    )
      r = isHist26(s) ? histCrown26(s) : null;
    crownTypeV32 = crownTypeFor32(raw, r);
    crownFemaleV32 =
      typeof s !== 'undefined' && s && raw === s.appearance
        ? s.gender === 'w'
        : typeof portraitSexV27 !== 'undefined' && portraitSexV27 === 'w';
    return portraitV32(raw, age, rank);
  } finally {
    [crownTypeV32, crownFemaleV32] = prev;
  }
};

// Krone als Bild (für die Kopfzeile über dem Wappen); ohne Leinwand (Tests) leer
const crownImgCache32 = new Map();
function crownImg32(type, opts = {}) {
  if (!CROWNS32[type]) return '';
  const key = type + JSON.stringify(opts);
  if (crownImgCache32.has(key)) return crownImgCache32.get(key);
  let url = '';
  try {
    const cv = document.createElement('canvas');
    cv.width = 220;
    cv.height = 80;
    const c = cv.getContext && cv.getContext('2d');
    if (c) {
      c.translate(0, 4);
      drawCrown32(c, type, opts);
      url = cv.toDataURL('image/png');
      if (url === 'data:,') url = '';
    }
  } catch (e) {
    url = '';
  }
  crownImgCache32.set(key, url);
  return url;
}
function myCrownType32(l = s) {
  if (!l) return null;
  if (typeof isHist26 === 'function' && isHist26(l)) return histCrownType32(l);
  return l.royal ? RANKCROWN32[Math.max(0, Math.min(4, Math.round(l.royal.rank)))] : null;
}
const headerPanelV32 = headerPanel;
headerPanel = function () {
  const html = headerPanelV32();
  const t = typeof s !== 'undefined' && s ? myCrownType32(s) : null;
  if (!t || !html.includes('logo31')) return html;
  const url = crownImg32(t);
  if (!url) return html.replace('class="logo logo31"', 'class="logo logo31" data-crown32="' + t + '"');
  // Krone über dem Schild: beide in einen Stapel
  return html.replace(
    /(<div class="logo logo31"[^>]*>)(<svg class="arms29[\s\S]*?<\/svg>)/,
    '$1<span class="arms-stack32" title="' +
      CROWNS32[t] +
      '"><img class="arms-crown32" alt="" src="' +
      url +
      '">$2</span>',
  );
};

// --- Flaggen ---
FLAGLAY292.push(
  ['h3b', 'Drei Streifen quer, Mitte breit'],
  ['v3b', 'Drei Streifen senkrecht, Mitte breit'],
  ['band', 'Schrägbalken'],
  ['kreuzr', 'Kreuz mit Rand'],
);
const FLAGNEW32 = [
  ['baer', '🐻', 'Bär'],
  ['hirsch', '🦌', 'Hirsch'],
  ['ross', '🐎', 'Ross'],
  ['drache', '🐉', 'Drache'],
  ['greif', '🦅', 'Greif'],
  ['doppeladler', '🦅', 'Doppeladler'],
  ['schluessel', '🗝️', 'Schlüssel'],
  ['stier', '🐂', 'Stierkopf'],
  ['fisch', '🐟', 'Fisch'],
  ['henne', '🐓', 'Hahn'],
  ['rose', '🌹', 'Rose'],
];
// „Dein Wappen“ bleibt am Ende der Liste
{
  const w = FLAGSYM292.findIndex((x) => x[0] === 'wappen');
  FLAGSYM292.splice(w < 0 ? FLAGSYM292.length : w, 0, ...FLAGNEW32);
}
for (const [k] of FLAGNEW32) FLAGCHARGE31[k] = k;

const flagFieldV32 = flagField292;
flagField292 = function (f) {
  const [a, b, c] = f.c.map(flagCol292),
    r = (x, y, w, h, col) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + col + '"/>';
  switch (f.lay) {
    case 'h3b':
      return r(0, 0, 150, 100, a) + r(0, 25, 150, 50, b) + r(0, 75, 150, 25.5, c);
    case 'v3b':
      return r(0, 0, 150, 100, a) + r(37.5, 0, 75, 100, b) + r(112.5, 0, 38, 100, c);
    case 'band':
      return (
        r(0, 0, 150, 100, a) +
        '<path d="M-10 -8L160 108" stroke="' +
        c +
        '" stroke-width="34"/><path d="M-10 -8L160 108" stroke="' +
        b +
        '" stroke-width="24"/>'
      );
    case 'kreuzr':
      return (
        r(0, 0, 150, 100, a) +
        r(60, 0, 30, 100, c) +
        r(0, 35, 150, 30, c) +
        r(66, 0, 18, 100, b) +
        r(0, 41, 150, 18, b)
      );
  }
  return flagFieldV32(f);
};

// Vorschlag aus dem Wappen: drei Farben – Grundfarbe, Farbe des Wappenbilds, zweite Farbe
flagFromArms292 = function (a) {
  a = armsClean29(a) || armsClean29({ c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' });
  const t = T2F292[typeof chargeTinct31 === 'function' ? chargeTinct31(a) : a.c2] || 'weiss',
    f1 = T2F292[a.c1],
    f2 = T2F292[a.c2];
  const lay = a.div === 'plain' ? 'h3b' : a.div === 'spalt' ? 'v3' : 'h3',
    c = a.div === 'plain' ? [f1, t, f1] : [f1, t, f2];
  return flagClean292({ lay, c, items: [{ k: 'wappen', x: 75, y: 50, z: 42 }] });
};

// Wappenfenster: die echte Flagge des Hauses (oder der Vorschlag) und ein Knopf zum Gestalten
function armsFlagHTML32(a) {
  const own = typeof flagOf292 === 'function' ? flagOf292(s) : null;
  return flagSVG292(own || flagFromArms292(a), 120, { l: s });
}
const armsPreviewV32 = armsPreview29;
armsPreview29 = function () {
  const box = typeof $ === 'function' ? $('#arms29prev') : null;
  if (!box) return armsPreviewV32();
  box.innerHTML = armsSVG29(armsForm29(), 84) + armsFlagHTML32(armsForm29());
};
const armsModalV32 = armsModal29;
armsModal29 = function () {
  armsModalV32();
  const box = typeof $ === 'function' ? $('#arms29prev') : null;
  if (!box) return;
  const a = armsOf29(s) || armsForm29();
  box.innerHTML = armsSVG29(a, 84) + armsFlagHTML32(a);
  if (!box.nextElementSibling?.classList?.contains('flag32-hint'))
    box.insertAdjacentHTML?.(
      'afterend',
      '<p class="small muted flag32-hint">' +
        (flagOf292(s)
          ? 'Deine eigene Flagge – ändern unter „Flagge gestalten“.'
          : 'Vorschlag aus dem Wappen mit drei Farben. Eigene Flagge: „Flagge gestalten“.') +
        '</p><div class="button-row">' +
        btn('🏳️ Flagge gestalten', 'closeModal();flagModal292()', 'secondary') +
        '</div>',
    );
};
