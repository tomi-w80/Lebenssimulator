/* Version 33: Neue Porträtgrafik.
 * Weich gemalte, fast natürliche Gesichter im Stil des Spiels: Licht von links oben, Schatten unter
 * Kinn und Haaransatz, Augen mit Lid, Iris und Glanzpunkt, Brauen aus einzelnen Härchen, Lippen mit
 * Ober- und Unterlippe, Haare mit Strähnen und Glanz. Dazu Hintergründe nach Stand und Epoche.
 * Die Geometrie (Augen bei y≈96, Kinn bei y≈174, Schultern ab y≈177) bleibt wie bisher, damit Kronen,
 * Perücken und Kleidung nach Epoche (js/48-optik.js, js/77-…, js/78-…) weiter passen.
 * In den Einstellungen lässt sich die klassische Darstellung wieder einschalten. */

const paintPortraitClassic33 = paintPortraitV11;
const PORTRAIT_STYLE_KEY33 = 'lebensmanager-portraetstil';
function portraitClassic33() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(PORTRAIT_STYLE_KEY33) === 'klassisch';
  } catch {
    return false;
  }
}
function setPortraitStyle33(v) {
  try {
    if (v === 'klassisch') localStorage.setItem(PORTRAIT_STYLE_KEY33, 'klassisch');
    else localStorage.removeItem(PORTRAIT_STYLE_KEY33);
  } catch {}
  if (typeof portraitCacheV11 !== 'undefined') portraitCacheV11.clear();
}
// Der Bildspeicher wird beim Umschalten geleert, daher braucht der Bild-Schlüssel keinen Stil-Vermerk.

function mix33(h1, h2, t) {
  const p = (h) => {
    const n = parseInt(h.slice(1, 7), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const a = p(h1),
    b = p(h2);
  return (
    '#' +
    a
      .map((x, i) =>
        Math.round(x + (b[i] - x) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
function alpha33(hex, a) {
  return (
    hex.slice(0, 7) +
    Math.round(Math.max(0, Math.min(1, a)) * 255)
      .toString(16)
      .padStart(2, '0')
  );
}
function hash33(str) {
  let h = 2166136261;
  for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

// Hintergrund: welche Szene passt zum Bild?
// Jahreszeit nach dem Kalender des Geräts (Version 34); für Tests überschreibbar
let seasonOverride34 = null;
function season34() {
  if (seasonOverride34) return seasonOverride34;
  const m = new Date().getMonth();
  return m < 2 || m === 11 ? 'winter' : m < 5 ? 'fruehling' : m < 8 ? 'sommer' : 'herbst';
}
function portraitScene33(a) {
  const est = typeof portraitEstateV32 !== 'undefined' ? portraitEstateV32 : null,
    dress = typeof portraitDressV27 !== 'undefined' ? portraitDressV27 : null;
  if (est === 'high' && dress) return 'saal';
  if (est === 'mid' && dress) return 'stube';
  if (est === 'low' && dress) return 'land';
  // Normaler Modus: vier ruhige Studiofarben, je nach Person
  return ['studio-tuerkis', 'studio-sand', 'studio-abend', 'studio-salbei'][
    hash33(a.skin + a.hair + a.eyes + a.clothes) % 4
  ];
}

paintPortraitV11 = function (a, age, rank = null, crownStyle = 0) {
  if (portraitClassic33()) return paintPortraitClassic33(a, age, rank, crownStyle);
  const canvas = document.createElement('canvas'),
    N = 288;
  canvas.width = N;
  canvas.height = N;
  const c = canvas.getContext('2d');
  if (!c) return null;
  c.scale(N / 220, N / 220);

  const baby = age < 6,
    child = age < 14,
    old = age >= 65,
    mature = age >= 42,
    woman =
      (typeof portraitSexV27 !== 'undefined' && portraitSexV27 === 'w') ||
      ((typeof portraitSexV27 === 'undefined' || !portraitSexV27) &&
        /long|bob|wavy|braids|ponytail|bun/.test(a.styles || '')),
    skin = a.skin,
    hair =
      age >= 85
        ? shadeV11(a.hair, 0.74)
        : old
          ? shadeV11(a.hair, 0.5)
          : age >= 50
            ? shadeV11(a.hair, 0.17)
            : a.hair,
    style = age < 2 ? 'buzz' : a.styles;
  const sLight = shadeV11(skin, 0.22),
    sHigh = shadeV11(skin, 0.42),
    sDark = shadeV11(skin, -0.24),
    sDeep = shadeV11(skin, -0.42),
    blush = mix33(skin, '#d0645c', 0.35),
    hDark = shadeV11(hair, -0.5),
    hMid = shadeV11(hair, -0.18),
    hLum = (() => {
      const n = parseInt(hair.slice(1, 7), 16);
      return 0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
    })(),
    hSoft = shadeV11(hair, hLum < 95 ? 0.12 : 0.28),
    hSheen = shadeV11(hair, hLum < 95 ? 0.22 : 0.5);

  const radial = (x, y, r0, stops, x2 = x, y2 = y, r1 = 0) => {
    const g = c.createRadialGradient(x2, y2, r1, x, y, r0);
    for (const [p, v] of stops) g.addColorStop(p, v);
    return g;
  };
  const linear = (x, y, x2, y2, stops) => {
    const g = c.createLinearGradient(x, y, x2, y2);
    for (const [p, v] of stops) g.addColorStop(p, v);
    return g;
  };
  const path = (fill, draw, stroke, width = 1) => {
    c.beginPath();
    draw(c);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.stroke();
    }
  };
  const ellipse = (x, y, rx, ry, fill, stroke, width = 1, angle = 0) =>
    path(
      fill,
      (q) => q.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), angle, 0, Math.PI * 2),
      stroke,
      width,
    );
  const line = (color, width, draw) => path(null, draw, color, width);
  const soft = (blur, color, fn) => {
    c.save();
    c.shadowBlur = blur;
    c.shadowColor = color;
    fn();
    c.restore();
  };
  let seed = hash33(JSON.stringify([a.skin, a.hair, a.styles, a.face, a.eyes])) || 217;
  const r = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // ---------- Hintergrund ----------
  const scene = portraitScene33(a),
    season = season34(),
    bySeason = (sommer, fruehling, herbst, winter) => ({ sommer, fruehling, herbst, winter })[season];
  if (scene === 'saal') {
    c.fillStyle = linear(0, 0, 220, 220, [
      [0, '#5a1420'],
      [0.55, '#3b0d17'],
      [1, '#1d070c'],
    ]);
    c.fillRect(0, 0, 220, 220);
    // Wandbespannung mit feinem Muster
    c.save();
    c.globalAlpha = 0.09;
    for (let y = 6; y < 220; y += 22)
      for (let x = (y / 22) % 2 ? 11 : 0; x < 220; x += 22) ellipse(x, y, 4, 6, '#f3c86a');
    c.restore();
    // Vorhang links mit Falten und goldener Kordel
    path(
      linear(0, 0, 58, 0, [
        [0, '#2c0a12'],
        [0.35, '#7d1c2c'],
        [0.6, '#5a1220'],
        [0.85, '#8d2535'],
        [1, '#3a0c15'],
      ]),
      (q) => {
        q.moveTo(0, 0);
        q.lineTo(64, 0);
        q.bezierCurveTo(46, 60, 58, 120, 30, 220);
        q.lineTo(0, 220);
        q.closePath();
      },
    );
    line('#d9ac4e', 2.4, (q) => {
      q.moveTo(8, 96);
      q.quadraticCurveTo(30, 110, 48, 100);
    });
    ellipse(48, 102, 3.4, 5, '#e8c065');
    // Goldleiste und Lichtschein hinter dem Kopf
    path('#b88a3a55', (q) => q.rect(0, 186, 220, 3));
    ellipse(
      124,
      92,
      92,
      92,
      radial(124, 92, 92, [
        [0, '#ffd9a033'],
        [1, '#ffd9a000'],
      ]),
    );
  } else if (scene === 'stube') {
    c.fillStyle = linear(0, 0, 0, 220, [
      [0, '#6a4a2e'],
      [1, '#2e1e12'],
    ]);
    c.fillRect(0, 0, 220, 220);
    // Holztäfelung
    for (let x = 0; x < 220; x += 44) {
      path('#00000022', (q) => q.rect(x, 0, 2, 220));
      path('#ffffff10', (q) => q.rect(x + 2, 0, 1.2, 220));
    }
    path('#00000030', (q) => q.rect(0, 150, 220, 3));
    // Fenster rechts oben mit warmem Licht
    path(
      linear(160, 10, 214, 80, [
        [0, '#f8e6b8'],
        [1, '#c9a96a'],
      ]),
      (q) => q.rect(162, 12, 50, 64),
    );
    if (season === 'winter') path('#f4f8fbcc', (q) => q.rect(162, 58, 50, 18));
    if (season === 'fruehling') path('#9fc48566', (q) => q.rect(162, 56, 50, 20));
    if (season === 'herbst') path('#c8742c55', (q) => q.rect(162, 56, 50, 20));
    path('#4a321e', (q) => {
      q.rect(186, 12, 3, 64);
      q.rect(162, 42, 50, 3);
    });
    ellipse(
      190,
      50,
      80,
      70,
      radial(190, 50, 85, [
        [0, '#ffe9b540'],
        [1, '#ffe9b500'],
      ]),
    );
  } else if (scene === 'land') {
    c.fillStyle = linear(0, 0, 0, 220, [
      [0, bySeason('#9ec3dc', '#a9d3ec', '#b4c0cc', '#b9c7d3')],
      [0.5, bySeason('#dfe6d8', '#e6efe0', '#efdcc4', '#e3e9ee')],
      [1, bySeason('#e8d8b0', '#e2e8c0', '#e8c89a', '#eef2f5')],
    ]);
    c.fillRect(0, 0, 220, 220);
    // Wolken
    c.save();
    c.globalAlpha = 0.55;
    for (const [x, y, w] of [
      [40, 30, 26],
      [62, 26, 20],
      [170, 40, 30],
      [194, 36, 18],
    ])
      ellipse(x, y, w, w * 0.38, '#ffffff');
    c.restore();
    // Hügel und Felder
    path(bySeason('#8fae7a', '#9fc485', '#c19a56', '#e9eff3'), (q) => {
      q.moveTo(0, 140);
      q.bezierCurveTo(50, 118, 90, 132, 130, 124);
      q.bezierCurveTo(170, 116, 200, 126, 220, 120);
      q.lineTo(220, 220);
      q.lineTo(0, 220);
      q.closePath();
    });
    path(bySeason('#6f9261', '#7fae69', '#a3713f', '#d5e0e8'), (q) => {
      q.moveTo(0, 164);
      q.bezierCurveTo(60, 148, 120, 166, 220, 150);
      q.lineTo(220, 220);
      q.lineTo(0, 220);
      q.closePath();
    });
    path(bySeason('#c9b06a', '#b9cf7a', '#b8743c', '#f2f5f7'), (q) => {
      q.moveTo(150, 160);
      q.lineTo(220, 152);
      q.lineTo(220, 176);
      q.lineTo(162, 180);
      q.closePath();
    });
  } else {
    const pal = {
      'studio-tuerkis': ['#e4efea', '#9fc2bd', '#3f6469'],
      'studio-sand': ['#f4e9d8', '#d4bc98', '#7a5d40'],
      'studio-abend': ['#e8e3f0', '#a9a3c8', '#45406b'],
      'studio-salbei': ['#eef1e2', '#b7c4a0', '#566447'],
    }[scene];
    c.fillStyle = radial(80, 52, 230, [
      [0, pal[0]],
      [0.55, pal[1]],
      [1, pal[2]],
    ]);
    c.fillRect(0, 0, 220, 220);
    // Weiche Lichtkreise (Bokeh)
    c.save();
    for (let i = 0; i < 7; i++) {
      const x = r() * 220,
        y = r() * 120,
        rad = 8 + r() * 18;
      ellipse(
        x,
        y,
        rad,
        rad,
        radial(x, y, rad, [
          [0, '#ffffff26'],
          [1, '#ffffff00'],
        ]),
      );
    }
    c.restore();
  }
  // Jahreszeit: Schnee, Blüten oder Laub (draußen und im Studio, nicht im Saal)
  if (scene !== 'saal') {
    let sd = 987654;
    const r2 = () => (sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296;
    const inWin = scene === 'stube',
      n = season === 'winter' ? 30 : season === 'sommer' ? 0 : 12;
    for (let i = 0; i < n; i++) {
      const x = inWin ? 163 + r2() * 48 : r2() * 220,
        y = inWin ? 13 + r2() * 62 : r2() * 150;
      if (season === 'winter') ellipse(x, y, 1 + r2() * 1.4, 1 + r2() * 1.4, '#ffffffd9');
      else if (season === 'fruehling') ellipse(x, y, 1.8, 1.2, r2() < 0.5 ? '#f7c6d4cc' : '#ffffffcc');
      else ellipse(x, y, 2.2, 1.2, r2() < 0.5 ? '#c8742cbb' : '#e0a33abb');
    }
  }
  // Lebensabend: warmes Abendlicht
  if (old)
    ellipse(
      200,
      60,
      170,
      170,
      radial(200, 60, 170, [
        [0, '#ffb45a30'],
        [1, '#ffb45a00'],
      ]),
    );
  // Vignette
  c.fillStyle = radial(110, 100, 170, [
    [0.55, '#00000000'],
    [1, '#00000059'],
  ]);
  c.fillRect(0, 0, 220, 220);
  // Schlagschatten der Figur
  ellipse(122, 214, 104, 26, '#0000002e');

  // ---------- Geometrie ----------
  const top = baby ? 31 : 25,
    eyeY = baby ? 100 : 96,
    chin = baby ? 164 : 174,
    wide = { round: 57, square: 54, long: 46, heart: 54, oval: 51 }[a.face] || 51;
  const fx = baby ? wide + 3 : wide,
    jaw = a.face === 'square' ? 42 : a.face === 'heart' ? 28 : a.face === 'round' ? 40 : 34;
  const longHair = ['long', 'bob', 'wavy', 'braids', 'ponytail'].includes(style);

  // ---------- Haare hinten ----------
  const strands = (x0, y0, x1, y1, n, spread, colors, width = 0.8, bend = 10) => {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1),
        ox = (t - 0.5) * spread + (r() - 0.5) * 3;
      c.globalAlpha = 0.18 + r() * 0.3;
      line(colors[i % colors.length], width + r() * 0.6, (q) => {
        q.moveTo(x0 + ox * 0.4, y0 + r() * 4);
        q.quadraticCurveTo(
          x0 + ox + (r() - 0.5) * bend,
          (y0 + y1) / 2,
          x1 + ox + (r() - 0.5) * 4,
          y1 - r() * 6,
        );
      });
    }
    c.globalAlpha = 1;
  };
  if (longHair) {
    const bottom = style === 'bob' ? 152 : 200;
    const backPath = (q) => {
      q.moveTo(48, 85);
      q.bezierCurveTo(32, 22, 85, 10, 110, 14);
      q.bezierCurveTo(166, 6, 184, 58, 172, 111);
      q.bezierCurveTo(174, 150, style === 'bob' ? 168 : 188, 176, style === 'bob' ? 163 : 182, bottom);
      q.quadraticCurveTo(110, bottom + 8, 40, bottom);
      q.bezierCurveTo(54, 143, 38, 120, 48, 85);
      q.closePath();
    };
    path(
      linear(40, 20, 180, 200, [
        [0, hDark],
        [0.35, hMid],
        [0.6, hair],
        [1, hDark],
      ]),
      backPath,
    );
    c.save();
    c.beginPath();
    backPath(c);
    c.clip();
    strands(60, 60, 54, bottom, 22, 34, [hDark, hSoft, hMid], 1.1, 14);
    strands(160, 60, 166, bottom, 22, 34, [hDark, hSoft, hMid], 1.1, 14);
    // Schatten innen am Hals
    ellipse(
      110,
      160,
      50,
      44,
      radial(110, 160, 52, [
        [0, alpha33(hDark, 0.8)],
        [1, alpha33(hDark, 0)],
      ]),
    );
    c.restore();
  }
  if (style === 'bun') {
    ellipse(
      133,
      26,
      28,
      25,
      radial(
        133,
        26,
        30,
        [
          [0, hSoft],
          [0.55, hair],
          [1, hDark],
        ],
        124,
        16,
        2,
      ),
    );
    c.save();
    c.globalAlpha = 0.35;
    for (let i = 0; i < 6; i++)
      line(i % 2 ? hDark : hSheen, 1, (q) => q.ellipse(133, 26, 22 - i * 3, 18 - i * 2.5, 0.3, 3.6, 5.8));
    c.restore();
  }
  if (style === 'ponytail') {
    path(
      linear(141, 65, 196, 175, [
        [0, hair],
        [0.5, hMid],
        [1, hDark],
      ]),
      (q) => {
        q.moveTo(150, 62);
        q.bezierCurveTo(196, 70, 196, 150, 176, 178);
        q.bezierCurveTo(168, 150, 160, 110, 146, 80);
        q.closePath();
      },
    );
    strands(156, 70, 178, 172, 10, 12, [hDark, hSoft], 0.9, 8);
  }

  // ---------- Körper und Kleidung ----------
  const body = (q) => {
    q.moveTo(15, 220);
    q.bezierCurveTo(21, 190, 43, 182, 89, 177);
    q.lineTo(131, 177);
    q.bezierCurveTo(177, 181, 199, 191, 205, 220);
    q.closePath();
  };
  path(
    linear(20, 180, 200, 220, [
      [0, shadeV11(a.clothes, -0.38)],
      [0.35, shadeV11(a.clothes, 0.1)],
      [0.7, a.clothes],
      [1, shadeV11(a.clothes, -0.48)],
    ]),
    body,
  );
  c.save();
  c.beginPath();
  body(c);
  c.clip();
  // Weiche Falten an den Achseln und Licht auf den Schultern
  for (const side of [-1, 1])
    ellipse(
      110 + side * 66,
      214,
      16,
      9,
      radial(110 + side * 66, 214, 18, [
        [0, '#00000030'],
        [1, '#00000000'],
      ]),
    );
  ellipse(
    58,
    192,
    34,
    9,
    linear(30, 186, 80, 196, [
      [0, '#ffffff00'],
      [0.5, '#ffffff30'],
      [1, '#ffffff00'],
    ]),
    null,
    1,
    -0.25,
  );
  // Halsausschnitt und Kragen
  path(shadeV11(a.clothes, -0.45), (q) => {
    q.moveTo(86, 177);
    q.quadraticCurveTo(110, 206, 134, 177);
    q.closePath();
  });
  c.restore();

  // ---------- Hals ----------
  path(
    linear(84, 150, 136, 150, [
      [0, sDark],
      [0.4, skin],
      [1, sDeep],
    ]),
    (q) => {
      q.moveTo(88, 140);
      q.lineTo(132, 140);
      q.lineTo(134, 178);
      q.quadraticCurveTo(110, 198, 86, 178);
      q.closePath();
    },
  );
  // Schatten unter dem Kinn
  ellipse(
    110,
    156,
    30,
    16,
    radial(110, 152, 32, [
      [0, alpha33(sDeep, 0.75)],
      [1, alpha33(sDeep, 0)],
    ]),
  );
  if (!woman && !child)
    line(alpha33(sDeep, 0.35), 1.4, (q) => {
      q.moveTo(106, 166);
      q.quadraticCurveTo(110, 172, 114, 166);
    });

  // ---------- Ohren ----------
  for (const side of [-1, 1]) {
    const x = 110 + side * fx;
    ellipse(
      x + side * 1,
      110,
      9.5,
      17,
      linear(
        x - 8,
        94,
        x + 8,
        126,
        side < 0
          ? [
              [0, sLight],
              [0.6, skin],
              [1, sDark],
            ]
          : [
              [0, skin],
              [0.6, sDark],
              [1, sDeep],
            ],
      ),
    );
    line(alpha33(sDeep, 0.6), 1.4, (q) => {
      q.moveTo(x + side * 4, 98);
      q.quadraticCurveTo(x + side * 8, 110, x + side * 3, 122);
    });
    ellipse(x + side * 1.5, 112, 3, 6, alpha33(sDeep, 0.45));
  }

  // ---------- Gesicht ----------
  const facePath = (q) => {
    q.moveTo(110, top);
    q.bezierCurveTo(78, top - 5, 110 - fx - 5, 58, 110 - fx, 89);
    q.bezierCurveTo(110 - fx - 1, 124, 110 - jaw - 7, 150, 110 - jaw, 158);
    q.quadraticCurveTo(110, chin + 12, 110 + jaw, 158);
    q.bezierCurveTo(110 + jaw + 7, 150, 110 + fx + 1, 124, 110 + fx, 89);
    q.bezierCurveTo(110 + fx + 4, 58, 142, top - 5, 110, top);
    q.closePath();
  };
  path(
    radial(
      116,
      112,
      120,
      [
        [0, sLight],
        [0.45, skin],
        [0.85, shadeV11(skin, -0.12)],
        [1, sDark],
      ],
      88,
      72,
      6,
    ),
    facePath,
  );
  c.save();
  c.beginPath();
  facePath(c);
  c.clip();
  // Schattenseite rechts
  c.fillStyle = linear(104, 0, 110 + fx + 4, 0, [
    [0, alpha33(sDeep, 0)],
    [0.55, alpha33(sDeep, 0.18)],
    [1, alpha33(sDeep, 0.5)],
  ]);
  c.fillRect(100, 0, 120, 220);
  // Schläfen und Kieferkante
  for (const side of [-1, 1])
    ellipse(110 + side * (fx - 4), 78, 12, 22, alpha33(sDeep, side < 0 ? 0.1 : 0.2));
  ellipse(
    110,
    chin + 6,
    jaw + 10,
    14,
    radial(110, chin + 4, jaw + 12, [
      [0, alpha33(sDeep, 0.35)],
      [1, alpha33(sDeep, 0)],
    ]),
  );
  // Stirnlicht, Wangenknochen, Kinnlicht
  ellipse(
    100,
    58,
    40,
    26,
    radial(100, 58, 42, [
      [0, alpha33(sHigh, 0.5)],
      [1, alpha33(sHigh, 0)],
    ]),
  );
  ellipse(
    80,
    112,
    16,
    8,
    radial(80, 112, 17, [
      [0, alpha33(sHigh, 0.45)],
      [1, alpha33(sHigh, 0)],
    ]),
    null,
    1,
    -0.3,
  );
  ellipse(
    104,
    chin - 6,
    9,
    5,
    radial(104, chin - 6, 10, [
      [0, alpha33(sHigh, 0.35)],
      [1, alpha33(sHigh, 0)],
    ]),
  );
  // Wangenröte
  const cheekA = baby ? 0.45 : woman ? 0.32 : 0.2;
  for (const [x, aMul] of [
    [80, 1],
    [140, 0.8],
  ])
    ellipse(
      x,
      124,
      22,
      15,
      radial(x, 124, 23, [
        [0, alpha33(blush, cheekA * aMul)],
        [1, alpha33(blush, 0)],
      ]),
    );
  // Augenhöhlen
  for (const side of [-1, 1])
    ellipse(
      110 + side * 24,
      eyeY - 3,
      19,
      12,
      radial(110 + side * 24, eyeY - 2, 20, [
        [0, alpha33(sDeep, side < 0 ? 0.16 : 0.24)],
        [1, alpha33(sDeep, 0)],
      ]),
    );
  // Nasolabialfalten (Erwachsene) – sanft, im Alter deutlicher
  if (!child) {
    const fa = old ? 0.38 : mature ? 0.24 : 0.12;
    for (const side of [-1, 1])
      line(alpha33(sDeep, fa), 1.6, (q) => {
        q.moveTo(110 + side * 12, 128);
        q.quadraticCurveTo(110 + side * 22, 138, 110 + side * 20, 150);
      });
  }
  if (mature)
    for (const offset of [0, 6])
      line(alpha33(sDeep, old ? 0.3 : 0.16), 0.9, (q) => {
        q.moveTo(86, 62 + offset);
        q.quadraticCurveTo(110, 57 + offset, 134, 62 + offset);
      });
  if (old)
    for (const side of [-1, 1]) {
      line(alpha33(sDeep, 0.35), 1, (q) => {
        q.moveTo(110 + side * 34, 140);
        q.quadraticCurveTo(110 + side * 36, 152, 110 + side * 28, 160);
      });
    }
  if (a.details === 'freckles') {
    for (let i = 0; i < 46; i++) {
      const x = 74 + r() * 72,
        y = 104 + r() * 22 - Math.abs(x - 110) * 0.08;
      ellipse(x, y, 0.5 + r() * 0.8, 0.5 + r() * 0.6, alpha33(shadeV11(skin, -0.5), 0.35 + r() * 0.3));
    }
  }
  if (a.details === 'beauty') ellipse(141, 134, 1.7, 1.6, shadeV11(skin, -0.66));
  c.restore();

  // ---------- Augen ----------
  const brow = a.browColor === 'auto' ? hair : a.browColor;
  const eyeSpacing = baby ? 22 : 24,
    sc = baby ? 1.18 : 1,
    ew = (a.eyeShape === 'round' ? 11.5 : a.eyeShape === 'narrow' ? 13 : 12.5) * sc,
    eh = (a.eyeShape === 'round' ? 6.6 : a.eyeShape === 'narrow' ? 3.6 : 5.2) * sc;
  for (const side of [-1, 1]) {
    const x = 110 + side * eyeSpacing,
      y = eyeY,
      tilt = a.eyeShape === 'narrow' ? 1.6 : 0.8;
    const outer = x + side * ew,
      inner = x - side * ew;
    const eyePath = (q) => {
      q.moveTo(inner, y + 0.5);
      q.bezierCurveTo(
        inner + side * ew * 0.4,
        y - eh * 1.45,
        outer - side * ew * 0.35,
        y - eh * 1.5,
        outer,
        y - tilt,
      );
      q.bezierCurveTo(
        outer - side * ew * 0.4,
        y + eh * 1.05,
        inner + side * ew * 0.35,
        y + eh * 1.1,
        inner,
        y + 0.5,
      );
      q.closePath();
    };
    // Lidfalte
    line(alpha33(sDeep, 0.45), 1.2, (q) => {
      q.moveTo(inner + side * 1, y - eh * 0.9);
      q.bezierCurveTo(
        inner + side * ew * 0.4,
        y - eh * 2.3,
        outer - side * ew * 0.3,
        y - eh * 2.35,
        outer + side * 1.5,
        y - eh * 0.9,
      );
    });
    // Augapfel
    path(
      radial(x, y, ew * 1.1, [
        [0, '#faf6f1'],
        [0.7, '#ece3da'],
        [1, '#c9b8ad'],
      ]),
      eyePath,
    );
    c.save();
    c.beginPath();
    eyePath(c);
    c.clip();
    const ir = Math.max(eh * 1.02, 4.4 * sc),
      iy = y - eh * 0.12;
    ellipse(
      x,
      iy,
      ir,
      ir,
      radial(
        x,
        iy,
        ir,
        [
          [0, shadeV11(a.eyes, 0.42)],
          [0.55, a.eyes],
          [0.86, shadeV11(a.eyes, -0.35)],
          [1, shadeV11(a.eyes, -0.7)],
        ],
        x - ir * 0.2,
        iy - ir * 0.3,
        0.5,
      ),
    );
    // Iris-Struktur
    c.globalAlpha = 0.28;
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      line(i % 2 ? shadeV11(a.eyes, 0.5) : shadeV11(a.eyes, -0.4), 0.45, (q) => {
        q.moveTo(x + Math.cos(t) * ir * 0.45, iy + Math.sin(t) * ir * 0.45);
        q.lineTo(x + Math.cos(t) * ir * 0.92, iy + Math.sin(t) * ir * 0.92);
      });
    }
    c.globalAlpha = 1;
    ellipse(x, iy, ir * 0.42, ir * 0.42, '#0c0d10');
    // Schatten des Oberlids
    c.fillStyle = linear(0, y - eh * 1.5, 0, y + 1, [
      [0, alpha33(sDeep, 0.65)],
      [1, alpha33(sDeep, 0)],
    ]);
    c.fillRect(x - ew - 2, y - eh * 1.6, ew * 2 + 4, eh * 1.6);
    c.restore();
    // Glanzpunkte
    ellipse(x - ir * 0.32, iy - ir * 0.36, ir * 0.24, ir * 0.22, '#ffffffee');
    ellipse(x + ir * 0.35, iy + ir * 0.32, ir * 0.1, ir * 0.1, '#ffffff99');
    // Wimpernlinie oben, untere Lidkante, Tränenkarunkel
    const lash = shadeV11(hair, -0.7);
    line(lash, woman ? 2.1 : 1.6, (q) => {
      q.moveTo(inner, y + 0.3);
      q.bezierCurveTo(
        inner + side * ew * 0.4,
        y - eh * 1.45,
        outer - side * ew * 0.35,
        y - eh * 1.5,
        outer + side * 1,
        y - tilt - 0.4,
      );
    });
    if (woman && !child)
      for (let i = 0; i < 3; i++)
        line(lash, 1, (q) => {
          const bx = outer - side * i * 2.6,
            by = y - tilt - eh * (0.4 + i * 0.25);
          q.moveTo(bx, by);
          q.lineTo(bx + side * 2.6, by - 2.4);
        });
    line(alpha33(sDeep, 0.5), 0.8, (q) => {
      q.moveTo(inner + side * 2, y + eh * 0.55);
      q.bezierCurveTo(
        inner + side * ew * 0.5,
        y + eh * 1.15,
        outer - side * ew * 0.3,
        y + eh * 1.05,
        outer - side * 0.5,
        y - tilt + 0.6,
      );
    });
    ellipse(inner + side * 1.6, y + 0.6, 1.6, 1.2, '#d98c86aa');
    if (old)
      line(alpha33(sDeep, 0.4), 0.8, (q) => {
        q.moveTo(inner + side * 2, y + eh + 4);
        q.quadraticCurveTo(x, y + eh + 7.5, outer - side * 1, y + eh + 3);
      });
    // Augenbrauen aus einzelnen Härchen
    if (a.brows !== 'none') {
      const thick = { soft: 1, straight: 0.95, arched: 0.95, thick: 1.6, fine: 0.55 }[a.brows] || 1,
        lift = a.brows === 'arched' ? 9 : a.brows === 'straight' ? 1 : 5,
        by0 = y - 15 - (baby ? 2 : 0);
      const at = (t) => {
        const bx = x - side * 15 + side * 30 * t;
        const curve = Math.sin(Math.min(1, t * 1.25) * Math.PI) * lift * (t < 0.8 ? 1 : 0.8);
        return [bx, by0 + (side < 0 ? 1 : 0) - curve + t * 2];
      };
      c.save();
      c.globalAlpha = 0.45;
      line(alpha33(brow, 0.6), 3.2 * thick, (q) => {
        const p0 = at(0.04);
        q.moveTo(p0[0], p0[1]);
        for (let t = 0.1; t <= 0.98; t += 0.1) {
          const p = at(t);
          q.lineTo(p[0], p[1]);
        }
      });
      c.globalAlpha = 0.85;
      const count = Math.round(26 * thick + 8);
      for (let i = 0; i < count; i++) {
        const t = i / count,
          [bx, by] = at(t),
          h = (t < 0.3 ? 3.4 : t < 0.75 ? 2.8 : 2) * thick + r() * 1.2,
          ang = t < 0.25 ? -1.2 : -0.35 - t * 0.3;
        line(r() < 0.5 ? brow : shadeV11(brow, -0.3), 0.7, (q) => {
          q.moveTo(bx, by + h * 0.5);
          q.lineTo(bx + side * Math.cos(ang) * h * 0.9, by + Math.sin(ang) * h);
        });
      }
      c.restore();
    }
  }

  // ---------- Nase ----------
  const nw = (a.nose === 'wide' ? 10.5 : a.nose === 'small' ? 6.2 : 8.2) * (baby ? 0.75 : 1),
    ny = (a.nose === 'long' ? 129 : 125) - (baby ? 4 : 0);
  // Nasenrücken: Licht links, Schatten rechts
  line(alpha33(sHigh, 0.5), 3, (q) => {
    q.moveTo(107, 100);
    q.quadraticCurveTo(106, 114, 107, ny - 4);
  });
  path(
    linear(110, 100, 122, ny, [
      [0, alpha33(sDeep, 0)],
      [1, alpha33(sDeep, 0.42)],
    ]),
    (q) => {
      q.moveTo(113, 100);
      q.quadraticCurveTo(118, 114, 110 + nw + 1, ny - 1);
      q.quadraticCurveTo(114, ny - 4, 111, 102);
      q.closePath();
    },
  );
  // Nasenflügel und Spitze
  for (const side of [-1, 1])
    line(alpha33(sDeep, side < 0 ? 0.45 : 0.6), 1.5, (q) => {
      q.moveTo(110 + side * (nw - 2), ny - 6);
      q.quadraticCurveTo(110 + side * (nw + 2), ny - 1, 110 + side * (nw - 1.5), ny + 2.5);
    });
  ellipse(
    108,
    ny - 2.5,
    nw * 0.45,
    3.4,
    radial(108, ny - 3, nw * 0.6, [
      [0, alpha33(sHigh, 0.7)],
      [1, alpha33(sHigh, 0)],
    ]),
  );
  for (const side of [-1, 1])
    ellipse(
      110 + side * nw * 0.5,
      ny + 2.2,
      2.2,
      1.2,
      alpha33(shadeV11(skin, -0.55), 0.85),
      null,
      1,
      side * 0.35,
    );
  // Schatten unter der Nase und Philtrum
  ellipse(
    111,
    ny + 6,
    nw * 0.9,
    3.2,
    radial(111, ny + 6, nw, [
      [0, alpha33(sDeep, 0.38)],
      [1, alpha33(sDeep, 0)],
    ]),
  );
  for (const side of [-1, 1])
    line(alpha33(sDeep, 0.18), 1, (q) => {
      q.moveTo(110 + side * 2.4, ny + 6);
      q.lineTo(110 + side * 3.2, (baby ? 140 : 142) - 2);
    });

  // ---------- Bart (unter den Lippen) ----------
  const mid = baby ? 143 : 146,
    m = (a.mouth === 'grin' ? 16 : a.mouth === 'neutral' ? 13 : 14.5) * (baby ? 0.8 : 1),
    smile = a.mouth === 'neutral' ? 0 : a.mouth === 'grin' ? 4.5 : 2.8;
  const beardOn = age >= 14 && a.beard !== 'none',
    bc = a.beardColor === 'auto' ? hair : a.beardColor,
    bDark = shadeV11(bc, -0.35),
    bSoft = shadeV11(bc, 0.25);
  if (beardOn && ['full', 'longbeard', 'stubble', 'circle', 'goatee'].includes(a.beard)) {
    const full = a.beard === 'full' || a.beard === 'longbeard',
      beardPath = (q) => {
        if (full || a.beard === 'stubble') {
          q.moveTo(110 - fx + 3, 116);
          q.quadraticCurveTo(80, 152, 92, 154);
          q.quadraticCurveTo(110, 162, 128, 154);
          q.quadraticCurveTo(140, 152, 110 + fx - 3, 116);
          q.quadraticCurveTo(162, 164, 132, a.beard === 'longbeard' ? 196 : 172);
          q.quadraticCurveTo(
            110,
            a.beard === 'longbeard' ? 212 : 186,
            88,
            a.beard === 'longbeard' ? 196 : 172,
          );
          q.quadraticCurveTo(58, 164, 110 - fx + 3, 116);
        } else {
          q.moveTo(94, 152);
          q.quadraticCurveTo(110, 160, 126, 152);
          q.quadraticCurveTo(a.beard === 'circle' ? 128 : 122, 178, 110, 181);
          q.quadraticCurveTo(a.beard === 'circle' ? 92 : 98, 178, 94, 152);
        }
        q.closePath();
      };
    if (a.beard === 'stubble') {
      c.save();
      c.beginPath();
      facePath(c);
      c.clip();
      c.beginPath();
      beardPath(c);
      c.clip();
      ellipse(110, 150, 60, 40, alpha33(bDark, 0.12));
      for (let i = 0; i < 520; i++) {
        const x = 50 + r() * 120,
          y = 110 + r() * 80;
        ellipse(x, y, 0.45, 0.45, alpha33(bDark, 0.35 + r() * 0.3));
      }
      c.restore();
    } else {
      soft(3, alpha33(bDark, 0.6), () =>
        path(
          linear(64, 120, 156, 196, [
            [0, bDark],
            [0.45, bc],
            [1, bDark],
          ]),
          beardPath,
        ),
      );
      c.save();
      c.beginPath();
      beardPath(c);
      c.clip();
      for (let i = 0; i < 90; i++) {
        const x = 56 + r() * 108,
          y = 118 + r() * 70;
        c.globalAlpha = 0.25 + r() * 0.35;
        line(r() < 0.5 ? bDark : bSoft, 0.7, (q) => {
          q.moveTo(x, y);
          q.quadraticCurveTo(x + (x - 110) * 0.04, y + 6, x + (110 - x) * 0.03, y + 11);
        });
      }
      c.globalAlpha = 1;
      c.restore();
    }
  }

  // ---------- Mund ----------
  const lipBase = mix33(shadeV11(skin, -0.18), woman ? '#b4424e' : '#a8585a', woman ? 0.5 : 0.3),
    lipDark = shadeV11(lipBase, -0.28),
    lipLight = shadeV11(lipBase, 0.25);
  const L = 110 - m,
    R = 110 + m,
    cy = mid - smile;
  if (a.mouth === 'grin') {
    path('#4a1f22', (q) => {
      q.moveTo(L, cy);
      q.quadraticCurveTo(110, mid - 2, R, cy);
      q.quadraticCurveTo(110, mid + 9, L, cy);
      q.closePath();
    });
    path('#f6f0e6', (q) => {
      q.moveTo(L + 2, cy + 0.6);
      q.quadraticCurveTo(110, mid - 1, R - 2, cy + 0.6);
      q.quadraticCurveTo(110, mid + 4.5, L + 2, cy + 0.6);
      q.closePath();
    });
  }
  // Oberlippe mit Amorbogen
  path(
    linear(0, mid - 6, 0, mid + 1, [
      [0, lipDark],
      [1, shadeV11(lipBase, -0.12)],
    ]),
    (q) => {
      q.moveTo(L, cy);
      q.bezierCurveTo(L + m * 0.45, mid - 3.5, 110 - 4, mid - 5.2, 110, mid - 3.2);
      q.bezierCurveTo(110 + 4, mid - 5.2, R - m * 0.45, mid - 3.5, R, cy);
      q.quadraticCurveTo(110, mid + (a.mouth === 'grin' ? -1 : 1), L, cy);
      q.closePath();
    },
  );
  // Unterlippe
  if (a.mouth !== 'grin')
    path(
      linear(0, mid, 0, mid + 8, [
        [0, lipBase],
        [1, lipDark],
      ]),
      (q) => {
        q.moveTo(L + 1.5, cy + 0.6);
        q.quadraticCurveTo(110, mid + 1.8, R - 1.5, cy + 0.6);
        q.bezierCurveTo(R - m * 0.4, mid + 8.5, L + m * 0.4, mid + 8.5, L + 1.5, cy + 0.6);
        q.closePath();
      },
    );
  else
    path(lipBase, (q) => {
      q.moveTo(L + 1, cy + 0.8);
      q.quadraticCurveTo(110, mid + 9, R - 1, cy + 0.8);
      q.quadraticCurveTo(110, mid + 12, L + 1, cy + 0.8);
      q.closePath();
    });
  // Lippenspalt, Glanz, Mundwinkel
  line(alpha33(shadeV11(lipBase, -0.55), 0.85), 1, (q) => {
    q.moveTo(L, cy);
    q.quadraticCurveTo(110, mid + (a.mouth === 'grin' ? -1 : 1.2), R, cy);
  });
  ellipse(107, mid + (a.mouth === 'grin' ? 9 : 4.2), 4.5, 1.3, alpha33(lipLight, 0.75));
  for (const side of [-1, 1]) ellipse(110 + side * (m + 0.8), cy - 0.3, 1.4, 1.2, alpha33(sDeep, 0.45));
  // Schatten unter der Unterlippe
  ellipse(
    110,
    mid + 12,
    9,
    2.6,
    radial(110, mid + 12, 9, [
      [0, alpha33(sDeep, 0.3)],
      [1, alpha33(sDeep, 0)],
    ]),
  );
  if (a.details === 'dimples')
    for (const side of [-1, 1]) ellipse(110 + side * (m + 6), mid + 2, 1.6, 2.4, alpha33(sDeep, 0.45));

  // ---------- Schnurrbart ----------
  if (beardOn && ['mustache', 'full', 'longbeard', 'circle', 'goatee'].includes(a.beard)) {
    const must = (q) => {
      q.moveTo(110, ny + 6.5);
      q.bezierCurveTo(118, ny + 5, 128, mid - 9, R + 3, mid - 1.5);
      q.quadraticCurveTo(122, mid - 3.5, 110, mid - 5.5);
      q.quadraticCurveTo(98, mid - 3.5, L - 3, mid - 1.5);
      q.bezierCurveTo(92, mid - 9, 102, ny + 5, 110, ny + 6.5);
      q.closePath();
    };
    soft(2, alpha33(bDark, 0.5), () =>
      path(
        linear(0, ny + 4, 0, mid, [
          [0, bc],
          [1, bDark],
        ]),
        must,
      ),
    );
    c.save();
    c.beginPath();
    must(c);
    c.clip();
    for (let i = 0; i < 40; i++) {
      const x = L - 2 + r() * (m * 2 + 4),
        y = ny + 5 + r() * 8;
      c.globalAlpha = 0.3 + r() * 0.3;
      line(r() < 0.5 ? bDark : bSoft, 0.6, (q) => {
        q.moveTo(x, y);
        q.lineTo(x + (x < 110 ? -2 : 2), y + 4);
      });
    }
    c.globalAlpha = 1;
    c.restore();
  }

  // ---------- Haare vorne ----------
  if (style !== 'bald') {
    const curls = ['curl', 'afro', 'wavy'].includes(style);
    if (curls) {
      const count = style === 'afro' ? 22 : 16,
        rad = style === 'afro' ? 19 : 13.5;
      soft(5, alpha33(hDark, 0.55), () => {
        for (let i = 0; i < count; i++) {
          const t = Math.PI + (i * Math.PI) / (count - 1),
            x = 110 + Math.cos(t) * 56,
            y = 71 + Math.sin(t) * 46;
          ellipse(
            x,
            y,
            rad + r() * 4,
            rad + r() * 3,
            radial(
              x,
              y,
              rad + 6,
              [
                [0, hSoft],
                [0.55, hair],
                [1, hDark],
              ],
              x - 5,
              y - 7,
              1,
            ),
          );
        }
      });
      c.save();
      c.globalAlpha = 0.5;
      for (let i = 0; i < count; i++) {
        const t = Math.PI + (i * Math.PI) / (count - 1),
          x = 110 + Math.cos(t) * 56,
          y = 71 + Math.sin(t) * 46;
        line(hSheen, 1.1, (q) => q.arc(x - 1, y - 1, rad * 0.55, 3.6, 4.9));
        line(hDark, 0.9, (q) => q.arc(x + 1, y + 1, rad * 0.6, 0.3, 1.6));
      }
      c.restore();
    } else if (style === 'buzz') {
      const capB = (q) => {
        q.moveTo(110 - fx, 84);
        q.bezierCurveTo(48, 16, 92, 17, 111, 18);
        q.bezierCurveTo(152, 16, 175, 42, 110 + fx, 84);
        q.quadraticCurveTo(110 + fx * 0.6, 50, 110, 46);
        q.quadraticCurveTo(110 - fx * 0.6, 50, 110 - fx, 84);
        q.closePath();
      };
      c.save();
      c.globalAlpha = baby ? 0.45 : 0.85;
      path(
        linear(64, 20, 156, 80, [
          [0, hSoft],
          [1, hDark],
        ]),
        capB,
      );
      c.beginPath();
      capB(c);
      c.clip();
      c.globalAlpha = 0.5;
      for (let i = 0; i < 360; i++)
        ellipse(56 + r() * 108, 16 + r() * 70, 0.5, 0.5, r() < 0.5 ? hDark : hSheen);
      c.restore();
    } else {
      const cap = (q) => {
        q.moveTo(110 - fx - 2, 93);
        q.bezierCurveTo(40, 44, 58, 15, 110, 16);
        if (style === 'spiky') {
          q.lineTo(100, 3);
          q.lineTo(122, 18);
          q.lineTo(142, 6);
          q.lineTo(144, 25);
          q.lineTo(165, 17);
        }
        q.bezierCurveTo(184, 40, 180, 69, 110 + fx, 89);
        if (style === 'fringe') {
          q.quadraticCurveTo(143, 74, 137, 66);
          q.quadraticCurveTo(119, 86, 110, 70);
          q.quadraticCurveTo(89, 81, 74, 67);
        } else if (style === 'swept' || style === 'undercut') {
          q.quadraticCurveTo(151, 60, 145, 43);
          q.quadraticCurveTo(108, 74, 72, 48);
        } else if (longHair) {
          q.quadraticCurveTo(146, 47, 114, 42);
          q.quadraticCurveTo(78, 65, 65, 88);
        } else q.quadraticCurveTo(110, 52, 68, 64);
        q.closePath();
      };
      // Haare werfen einen weichen Schatten auf die Stirn
      soft(6, alpha33(sDeep, 0.7), () =>
        path(
          linear(60, 14, 166, 96, [
            [0, hDark],
            [0.3, hSoft],
            [0.62, hair],
            [1, hDark],
          ]),
          cap,
        ),
      );
      c.save();
      c.beginPath();
      cap(c);
      c.clip();
      // Strähnen vom Scheitel aus
      const part = style === 'swept' || style === 'undercut' ? 82 : longHair ? 112 : 104;
      for (let i = 0; i < 70; i++) {
        const t = i / 69,
          ex = 46 + t * 128,
          ey = 70 + Math.sin(t * Math.PI) * -26 + 30 + r() * 10;
        c.globalAlpha = hLum < 95 ? 0.1 + r() * 0.18 : 0.18 + r() * 0.28;
        line(r() < 0.45 ? hDark : r() < 0.6 ? hSheen : hSoft, 0.7 + r() * 0.7, (q) => {
          q.moveTo(part + (r() - 0.5) * 8, 18 + r() * 6);
          q.quadraticCurveTo((part + ex) / 2 + (ex < part ? -10 : 10), 26 + r() * 10, ex, ey);
        });
      }
      c.globalAlpha = 1;
      // Glanz
      c.save();
      c.globalAlpha = 0.5;
      ellipse(
        104,
        36,
        38,
        11,
        radial(104, 36, 40, [
          [0, alpha33(hSheen, 0.45)],
          [1, alpha33(hSheen, 0)],
        ]),
        null,
        1,
        -0.12,
      );
      c.restore();
      if (style === 'undercut') {
        for (const side of [-1, 1]) ellipse(110 + side * (fx - 2), 80, 10, 16, alpha33(skin, 0.55));
      }
      c.restore();
    }
    if (longHair) {
      // Strähnen, die neben dem Gesicht herunterfallen
      c.save();
      for (const side of [-1, 1]) {
        const x0 = 110 + side * (fx - 6),
          bottom = style === 'bob' ? 148 : 190;
        path(
          linear(x0, 60, x0, bottom, [
            [0, hair],
            [1, hDark],
          ]),
          (q) => {
            q.moveTo(x0 - side * 6, 66);
            q.quadraticCurveTo(x0 + side * 2, 110, x0 + side * 10, bottom);
            q.lineTo(x0 + side * 18, bottom - 4);
            q.quadraticCurveTo(x0 + side * 16, 110, x0 + side * 10, 62);
            q.closePath();
          },
        );
        strands(x0 + side * 4, 66, x0 + side * 14, bottom, 8, 10, [hDark, hSheen, hSoft], 0.8, 6);
      }
      c.restore();
    }
    if (style === 'braids') {
      for (const side of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const x = 110 + side * (58 + i * 0.5),
            y = 100 + i * 13;
          soft(2, alpha33(hDark, 0.5), () =>
            ellipse(
              x,
              y,
              7.5,
              11,
              radial(
                x,
                y,
                11,
                [
                  [0, hSoft],
                  [0.6, hair],
                  [1, hDark],
                ],
                x - 2,
                y - 3,
                1,
              ),
              null,
              0,
              side * (i % 2 ? 0.4 : -0.4),
            ),
          );
          line(alpha33(hSheen, 0.5), 0.9, (q) =>
            q.ellipse(x - 1, y - 2, 4, 6, side * (i % 2 ? 0.4 : -0.4), 3.4, 4.6),
          );
        }
    }
  } else {
    // Glatze: Glanz auf dem Kopf
    ellipse(
      98,
      40,
      24,
      12,
      radial(98, 40, 26, [
        [0, alpha33(sHigh, 0.6)],
        [1, alpha33(sHigh, 0)],
      ]),
    );
  }

  // ---------- Brille ----------
  if (a.glasses !== 'none') {
    const dark = a.glasses === 'dark',
      round = a.glasses === 'round';
    for (const side of [-1, 1]) {
      const x = 110 + side * 24;
      c.beginPath();
      if (round) c.ellipse(x, eyeY, 17, 13.5, 0, 0, Math.PI * 2);
      else if (c.roundRect) c.roundRect(x - 17.5, eyeY - 12, 35, 24, 5);
      else c.rect(x - 17.5, eyeY - 12, 35, 24);
      c.fillStyle = dark
        ? linear(x, eyeY - 12, x, eyeY + 12, [
            [0, '#1c2730e6'],
            [1, '#3a4b57d0'],
          ])
        : linear(x - 16, eyeY - 12, x + 16, eyeY + 12, [
            [0, '#ffffff30'],
            [0.5, '#ffffff08'],
            [1, '#ffffff22'],
          ]);
      c.fill();
      c.strokeStyle = '#2b3338';
      c.lineWidth = 2.2;
      c.stroke();
      line('#ffffffa0', 1.1, (q) => {
        q.moveTo(x - 11, eyeY - 8);
        q.lineTo(x - 4, eyeY - 10);
      });
      line('#2b3338', 2, (q) => {
        q.moveTo(x + side * 17.5, eyeY - 4);
        q.lineTo(110 + side * (fx - 1), eyeY - 6);
      });
    }
    line('#2b3338', 2.4, (q) => {
      q.moveTo(103, eyeY - 3);
      q.quadraticCurveTo(110, eyeY - 7, 117, eyeY - 3);
    });
  }

  // ---------- Krone, Epoche ----------
  if (Number.isInteger(rank) && rank >= 0 && rank <= 4 && typeof crownV32 === 'function')
    crownV32(c, rank, crownStyle);
  if (typeof portraitExtrasV27 === 'function') portraitExtrasV27(c, a, age, rank);

  // Leichter warmer Farbton über dem ganzen Bild (Ölbild-Gefühl)
  try {
    c.save();
    c.globalCompositeOperation = 'soft-light';
    c.fillStyle = scene === 'saal' || scene === 'stube' ? '#f2c98c2e' : '#f5e3c41f';
    c.fillRect(0, 0, 220, 220);
    c.restore();
  } catch {}
  return canvas.toDataURL('image/webp', 0.88);
};

// --- Einstellung: Porträtstil ---
function portraitStyleRow33() {
  const classic = portraitClassic33();
  return (
    '<section class="detail-card portrait-style33"><h3>Porträts</h3><p class="small">Neue, fein gemalte Gesichter oder die klassische Darstellung.</p><div class="button-row">' +
    btn(
      (classic ? '' : '✓ ') + 'Neu (Version 33)',
      "setPortraitStyle33('neu');portraitStyleRefresh33()",
      classic ? 'secondary' : 'primary',
    ) +
    btn(
      (classic ? '✓ ' : '') + 'Klassisch',
      "setPortraitStyle33('klassisch');portraitStyleRefresh33()",
      classic ? 'primary' : 'secondary',
    ) +
    '</div></section>'
  );
}
function portraitStyleRefresh33() {
  forceClose();
  render();
  if (typeof settingsModal === 'function') settingsModal();
  toast(portraitClassic33() ? 'Klassische Porträts eingeschaltet.' : 'Neue Porträts eingeschaltet.');
}
const settingsModalV33 = settingsModal;
settingsModal = function (...args) {
  const r = settingsModalV33(...args);
  if (typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML || d.innerHTML.includes('portrait-style33')) return r;
  d.innerHTML = d.innerHTML.replace(/<\/section><\/div>\s*$/, portraitStyleRow33() + '</section></div>');
  return r;
};

// --- Barockperücke im neuen Stil: plastische Locken mit Licht und Schatten ---
const wig32Classic33 = wig32;
wig32 = function (c, a, year, crowned) {
  if (portraitClassic33()) return wig32Classic33(c, a, year, crowned);
  c.save();
  const powdered = year >= 1715,
    base = powdered ? '#ece7dc' : shadeV11(a.hair || '#5a3b22', 0.05),
    light = powdered ? '#fbf8f2' : shadeV11(a.hair || '#5a3b22', 0.32),
    dark = powdered ? '#b9ae9a' : shadeV11(a.hair || '#5a3b22', -0.4);
  const curl = (x, y, rx, ry) => {
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 1, x, y, rx * 1.1);
    g.addColorStop(0, light);
    g.addColorStop(0.55, base);
    g.addColorStop(1, dark);
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    c.beginPath();
    c.arc(x + rx * 0.1, y + ry * 0.1, rx * 0.5, 0.2, 2.4);
    c.strokeStyle = dark;
    c.globalAlpha = 0.55;
    c.lineWidth = 1.1;
    c.stroke();
    c.globalAlpha = 1;
  };
  // Lockenmasse neben dem Gesicht
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(110 + side * 40, 56);
    c.quadraticCurveTo(110 + side * 64, 90, 110 + side * 62, 186);
    c.lineTo(110 + side * 46, 186);
    c.quadraticCurveTo(110 + side * 46, 110, 110 + side * 36, 70);
    c.closePath();
    c.fillStyle = base;
    c.fill();
  }
  c.shadowColor = '#00000040';
  c.shadowBlur = 4;
  c.shadowOffsetY = 1.5;
  for (const side of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const x = 110 + side * (46 + (i % 2) * 8 + Math.min(i, 4) * 1.6),
        y = 64 + i * 14;
      curl(x, y, 10.5, 9.5);
    }
  if (!crowned)
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      curl(70 + t * 80, 46 - Math.sin(t * Math.PI) * 13, 11.5, 10);
    }
  c.restore();
};
