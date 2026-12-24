/* Version 34, Etappe 1: Bilder und Bewegung.
 *  - Residenzbild: Hütte, Bürgerhaus, Burg, Schloss, Gutshaus, Villa oder heutiges Haus als gezeichnetes Bild,
 *    je nach Stand, Epoche und Wohnsitz. Bauten der Residenzstadt und Anbauten am Schloss erscheinen mit.
 *  - Jahreszeit nach dem Kalender des Geräts: Schnee im Winter, Blüten im Frühling, Laub im Herbst – im
 *    Residenzbild und in den Porträt-Hintergründen (Modul 79).
 *  - Ereignisbilder für Hochzeit, Geburt, Krönung, Tod, Seuche, Missernte, Krieg, Feste und Erbschaften.
 *  - Kleine Animationen (abschaltbar): Jahreswechsel, Konfetti bei Erfolgen, Glanz bei Krönungen,
 *    fallender Schnee, drehende Windmühle. */

// ---------- Jahreszeit ----------
const SEASONS34 = {
  fruehling: 'Frühling',
  sommer: 'Sommer',
  herbst: 'Herbst',
  winter: 'Winter',
};
let lastSeason34 = null;
const portraitSeasonBase34 = portrait;
portrait = function (...args) {
  const now = season34();
  if (lastSeason34 && lastSeason34 !== now && typeof portraitCacheV11 !== 'undefined')
    portraitCacheV11.clear();
  lastSeason34 = now;
  return portraitSeasonBase34(...args);
};

// ---------- Hilfen für SVG ----------
const svgR34 = (x, y, w, h, f, extra = '') =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + extra + '/>';
const svgP34 = (pts, f, extra = '') =>
  '<polygon points="' + pts.join(',') + '" fill="' + f + '"' + extra + '/>';
const svgC34 = (cx, cy, r, f, extra = '') =>
  '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + extra + '/>';
const svgE34 = (cx, cy, rx, ry, f, extra = '') =>
  '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + extra + '/>';
const svgL34 = (x1, y1, x2, y2, col, w = 1, extra = '') =>
  '<line x1="' +
  x1 +
  '" y1="' +
  y1 +
  '" x2="' +
  x2 +
  '" y2="' +
  y2 +
  '" stroke="' +
  col +
  '" stroke-width="' +
  w +
  '"' +
  extra +
  '/>';
const svgPath34 = (d, f, extra = '') => '<path d="' + d + '" fill="' + f + '"' + extra + '/>';
// Fensterreihen
function svgWin34(x, y, cols, rows, w, h, gx, gy, col) {
  let out = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out += svgR34(x + c * gx, y + r * gy, w, h, col, ' rx="0.8"');
  return out;
}
// Zinnen auf einer Mauerkrone
function svgCrenel34(x, y, w, col, step = 6) {
  let out = '';
  for (let i = 0; i * step < w; i += 2)
    out += svgR34(x + i * step, y - 4, Math.min(step, w - i * step), 4, col);
  return out;
}

// ---------- Residenzbild ----------
const SEASONPAL34 = {
  fruehling: {
    sky: ['#8fcbef', '#e8f5fb'],
    hill: '#a9d08c',
    ground: '#8cc56c',
    tree: '#78b35a',
    tree2: '#f2b8c9',
    sun: '#fff3b0',
  },
  sommer: {
    sky: ['#5ea9e2', '#d6ecf8'],
    hill: '#92bb6f',
    ground: '#77a94f',
    tree: '#4f8a3a',
    tree2: '#3f7530',
    sun: '#ffe680',
  },
  herbst: {
    sky: ['#9fb3c6', '#f2dcc0'],
    hill: '#b99a5a',
    ground: '#9a8a4a',
    tree: '#c8742c',
    tree2: '#e0a33a',
    sun: '#ffd38a',
  },
  winter: {
    sky: ['#a9b9c8', '#e6edf2'],
    hill: '#dfe8ee',
    ground: '#eef3f6',
    tree: '#e8eff3',
    tree2: '#cfdbe3',
    sun: '#f4f6f8',
  },
};

// Welcher Wohnsitz wird gezeichnet?
function residenceKind34(l = s) {
  if (!l) return { k: 'haus', n: 'Zuhause', b: [], town: [] };
  if (typeof isHist26 === 'function' && isHist26(l)) {
    if (typeof ensureSeat26 === 'function') ensureSeat26(l);
    const r = typeof residence26 === 'function' ? residence26(l) : null;
    let town = [];
    try {
      if (typeof mainState60 === 'function' && mainState60(l)) town = Object.keys(resState28(l)?.bld28 || {});
    } catch (e) {
      town = [];
    }
    if (r) return { k: r.k, n: r.n, sub: castleType26(r.k).n, cond: r.cond, b: r.b || [], town };
    const est = l.hist26?.estate;
    if (est === 'peasant') return { k: 'huette', n: 'Bauernhof der Familie', b: [], town };
    if (est === 'gentry' || est === 'ruler') return { k: 'gutshaus', n: 'Gut der Familie', b: [], town };
    return { k: 'buergerhaus', n: 'Bürgerhaus der Familie', b: [], town };
  }
  const h = String(l.housing || '');
  if (/schloss/i.test(h)) return { k: 'historismus', n: 'Schloss', b: [], town: [] };
  if (/villa/i.test(h)) return { k: 'villa', n: h, b: [], town: [] };
  if (/wohnung|miet|wg|zimmer/i.test(h)) return { k: 'wohnung', n: h, b: [], town: [] };
  return { k: 'haus', n: h || 'Zuhause', b: [], town: [] };
}

// Zeichnet das Hauptgebäude; liefert SVG und die Spitze für die Fahne
function residenceBuilding34(k, W, lit) {
  const win = lit ? '#f3d58a' : '#3b4a5a',
    snow = (pts) => (W ? svgP34(pts, '#f6f9fb', ' opacity="0.85"') : ''),
    stone = '#cfc6b4',
    stoneD = '#a89f8c',
    red = '#a4462f',
    slate = '#55657a';
  let g = '',
    top = [180, 30];
  switch (k) {
    case 'huette': {
      g += svgR34(232, 104, 52, 24, '#8a5a33') + svgP34([226, 106, 258, 84, 290, 106], '#6e4a2c');
      g += snow([226, 106, 258, 84, 290, 106]);
      g += svgR34(150, 96, 72, 32, '#dcc9a2');
      for (const x of [150, 174, 198, 220]) g += svgR34(x, 96, 2.5, 32, '#6b4a2c');
      g += svgR34(150, 110, 72, 2.5, '#6b4a2c');
      g += svgP34([140, 99, 186, 64, 232, 99], '#b8954a') + snow([140, 99, 186, 64, 232, 99]);
      g += svgR34(180, 110, 12, 18, '#5b3b22') + svgR34(158, 101, 12, 9, win) + svgR34(202, 101, 12, 9, win);
      g += svgR34(196, 70, 7, 16, '#7b6a5a');
      for (let x = 110; x < 145; x += 7) g += svgR34(x, 118, 2.5, 12, '#7a5a3a');
      g += svgR34(108, 121, 40, 2, '#7a5a3a');
      g += svgE34(300, 124, 14, 10, W ? '#eef3f6' : '#d8b25a');
      top = [199, 66];
      break;
    }
    case 'buergerhaus': {
      g +=
        svgR34(110, 82, 40, 46, '#e7c9a4') +
        svgP34([106, 84, 130, 56, 154, 84], red) +
        snow([106, 84, 130, 56, 154, 84]);
      g +=
        svgR34(212, 86, 42, 42, '#cfd9c4') +
        svgP34([208, 88, 233, 62, 258, 88], '#8c3a2a') +
        snow([208, 88, 233, 62, 258, 88]);
      g += svgWin34(116, 90, 3, 3, 7, 7, 11, 12, win) + svgWin34(218, 94, 3, 2, 7, 8, 12, 14, win);
      g += svgR34(152, 64, 58, 64, '#f2e8d4');
      for (const x of [152, 171, 190, 208]) g += svgR34(x, 64, 2.5, 64, '#6b4a2c');
      for (const y of [64, 85, 106]) g += svgR34(152, y, 58, 2.5, '#6b4a2c');
      g += svgL34(152, 85, 171, 106, '#6b4a2c', 2) + svgL34(208, 85, 190, 106, '#6b4a2c', 2);
      g += svgP34([146, 66, 181, 24, 216, 66], red) + snow([146, 66, 181, 24, 216, 66]);
      g += svgWin34(158, 70, 3, 2, 9, 9, 18, 21, win) + svgR34(175, 110, 12, 18, '#5b3b22');
      top = [181, 24];
      break;
    }
    case 'burg': {
      g += svgPath34('M70 128 Q120 92 180 96 Q240 92 290 128 Z', W ? '#e4ebf0' : '#8a9a6a');
      g += svgR34(104, 86, 152, 42, stone) + svgCrenel34(104, 86, 152, stone);
      g += svgR34(110, 64, 24, 64, stoneD) + svgCrenel34(110, 64, 24, stoneD, 4);
      g += svgP34([106, 64, 122, 40, 138, 64], slate) + snow([106, 64, 122, 40, 138, 64]);
      g += svgR34(232, 70, 22, 58, stoneD) + svgCrenel34(232, 70, 22, stoneD, 4);
      g += svgR34(164, 34, 36, 94, stone) + svgCrenel34(164, 34, 36, stone, 5);
      g += svgPath34('M172 128 v-16 a10 10 0 0 1 20 0 v16 Z', '#4a3a2a');
      g += svgWin34(172, 46, 2, 2, 5, 9, 14, 20, win) + svgWin34(116, 76, 1, 2, 5, 8, 0, 18, win);
      g += svgWin34(238, 82, 1, 2, 5, 8, 0, 16, win);
      top = [182, 30];
      break;
    }
    case 'wasser': {
      g += svgE34(180, 128, 120, 12, W ? '#cddbe5' : '#5b8fb0');
      g += svgR34(128, 76, 104, 48, stone);
      for (const x of [118, 222]) {
        g += svgR34(x, 66, 20, 58, stoneD);
        g += svgP34([x - 3, 67, x + 10, 44, x + 23, 67], slate) + snow([x - 3, 67, x + 10, 44, x + 23, 67]);
      }
      g += svgP34([124, 78, 180, 52, 236, 78], red) + snow([124, 78, 180, 52, 236, 78]);
      g += svgWin34(142, 86, 5, 2, 7, 9, 17, 16, win);
      g += svgR34(170, 106, 20, 18, '#4a3a2a') + svgR34(166, 122, 28, 10, '#8a6a4a');
      top = [180, 52];
      break;
    }
    case 'renaissance': {
      g += svgR34(112, 74, 136, 54, '#e8dcc0');
      for (const x of [118, 166, 214]) {
        g += svgP34(
          [
            x,
            74,
            x,
            62,
            x + 6,
            62,
            x + 6,
            56,
            x + 14,
            56,
            x + 14,
            50,
            x + 22,
            50,
            x + 22,
            56,
            x + 30,
            56,
            x + 30,
            62,
            x + 36,
            62,
            x + 36,
            74,
          ],
          '#e2d3b2',
        );
      }
      g += svgR34(112, 72, 136, 3, '#b8a37a');
      for (const x of [98, 246]) {
        g += svgR34(x, 58, 18, 70, '#ddcfae');
        g += svgPath34('M' + (x - 2) + ' 59 Q' + (x + 9) + ' 30 ' + (x + 20) + ' 59 Z', '#4f7a6a');
        g += svgR34(x + 8, 30, 2, 10, '#4f7a6a');
      }
      g += svgWin34(122, 84, 7, 2, 7, 11, 17, 20, win) + svgR34(173, 110, 14, 18, '#5b3b22');
      top = [255, 30];
      break;
    }
    case 'barock': {
      g += svgR34(76, 82, 208, 46, '#efe3c8');
      g += svgP34([70, 84, 82, 70, 278, 70, 290, 84], slate) + snow([70, 84, 82, 70, 278, 70, 290, 84]);
      g += svgR34(148, 62, 64, 66, '#f4ead4');
      g += svgPath34('M144 64 Q180 30 216 64 Z', slate) + snow([150, 58, 180, 38, 210, 58]);
      g += svgC34(180, 36, 4, '#d9ac4e');
      g += svgWin34(84, 90, 6, 2, 6, 12, 11, 18, win) + svgWin34(220, 90, 6, 2, 6, 12, 11, 18, win);
      g +=
        svgWin34(156, 74, 4, 2, 7, 13, 13, 22, win) +
        svgPath34('M172 128 v-14 a8 8 0 0 1 16 0 v14 Z', '#4a3a2a');
      top = [180, 34];
      break;
    }
    case 'klassizismus': {
      g += svgR34(96, 78, 168, 50, '#f1ece1') + svgR34(92, 74, 176, 5, '#d8d0c0');
      g += svgP34([138, 76, 180, 54, 222, 76], '#e8e1d2') + snow([138, 76, 180, 54, 222, 76]);
      for (let i = 0; i < 6; i++) g += svgR34(142 + i * 15, 80, 5, 46, '#fbf8f1');
      g += svgWin34(104, 88, 2, 2, 8, 12, 15, 20, win) + svgWin34(234, 88, 2, 2, 8, 12, 15, 20, win);
      g += svgR34(136, 126, 88, 3, '#d8d0c0');
      top = [180, 54];
      break;
    }
    case 'historismus': {
      g += svgR34(110, 76, 140, 52, '#e9e2d4');
      g += svgP34([106, 78, 130, 56, 230, 56, 254, 78], slate) + snow([106, 78, 130, 56, 230, 56, 254, 78]);
      for (const [x, w, y] of [
        [98, 20, 54],
        [168, 24, 30],
        [244, 18, 60],
      ]) {
        g += svgR34(x, y, w, 128 - y, '#e3dac8');
        g +=
          svgP34([x - 3, y + 1, x + w / 2, y - 30, x + w + 3, y + 1], slate) +
          snow([x + 2, y - 4, x + w / 2, y - 30, x + w - 2, y - 4]);
        g += svgWin34(x + w / 2 - 3, y + 10, 1, 3, 6, 10, 0, 18, win);
      }
      g += svgWin34(124, 88, 3, 2, 7, 12, 14, 20, win) + svgWin34(196, 88, 3, 2, 7, 12, 14, 20, win);
      top = [180, 0];
      break;
    }
    case 'gutshaus': {
      g += svgR34(124, 86, 112, 42, '#f0e2c4');
      g += svgP34([116, 88, 140, 62, 220, 62, 244, 88], red) + snow([116, 88, 140, 62, 220, 62, 244, 88]);
      g += svgWin34(132, 94, 5, 2, 8, 10, 20, 16, win) + svgR34(173, 110, 14, 18, '#5b3b22');
      g += svgR34(166, 126, 28, 3, '#cbbf9f') + svgR34(198, 56, 6, 12, '#8a6a5a');
      top = [180, 62];
      break;
    }
    case 'villa': {
      g += svgR34(138, 82, 82, 46, '#efe7d6');
      g += svgP34([132, 84, 179, 62, 226, 84], '#6a5248') + snow([132, 84, 179, 62, 226, 84]);
      g +=
        svgR34(212, 56, 26, 72, '#e6dcc8') +
        svgP34([208, 57, 225, 34, 242, 57], '#6a5248') +
        snow([210, 54, 225, 34, 240, 54]);
      g += svgWin34(146, 92, 4, 2, 8, 11, 17, 18, win) + svgWin34(220, 66, 1, 3, 10, 10, 0, 18, win);
      g += svgR34(146, 108, 40, 2, '#9a8a7a') + svgR34(174, 112, 12, 16, '#5b3b22');
      top = [225, 34];
      break;
    }
    case 'wohnung': {
      g += svgR34(86, 70, 54, 58, '#c9cfd6') + svgWin34(92, 76, 4, 4, 7, 8, 12, 12, win);
      g += svgR34(146, 44, 76, 84, '#dfe3e8') + svgR34(146, 40, 76, 5, '#9aa3ad');
      g += svgWin34(154, 52, 5, 6, 8, 8, 13, 12, win);
      for (let r = 0; r < 6; r++) g += svgR34(150, 61 + r * 12, 68, 1.5, '#9aa3ad');
      g +=
        svgR34(176, 112, 16, 16, '#5a6470') +
        svgR34(228, 82, 46, 46, '#d3c3b0') +
        svgWin34(234, 88, 3, 3, 8, 8, 14, 12, win);
      if (W) g += svgR34(146, 38, 76, 3, '#f6f9fb') + svgR34(86, 68, 54, 3, '#f6f9fb');
      top = [184, 40];
      break;
    }
    default: {
      g += svgR34(146, 90, 70, 38, '#f3efe8');
      g += svgP34([140, 92, 181, 62, 222, 92], '#4a4f57') + snow([140, 92, 181, 62, 222, 92]);
      g += svgR34(156, 100, 20, 14, win) + svgR34(188, 104, 14, 24, '#6a5a4a');
      g += svgR34(218, 104, 40, 24, '#e2ddd3') + svgR34(224, 110, 28, 18, '#9a9a9a');
      top = [181, 62];
    }
  }
  return { g, top };
}

// Anbauten am Schloss (Modul 44)
function castleExtras34(b, W) {
  let g = '';
  if (b.includes('chapel')) {
    g += svgR34(46, 100, 26, 28, '#e8e0cc') + svgP34([42, 102, 59, 84, 76, 102], '#8c3a2a');
    g += svgR34(54, 76, 10, 26, '#e8e0cc') + svgP34([52, 77, 59, 62, 66, 77], '#55657a');
    g += svgR34(58.2, 54, 1.6, 9, '#6b5a3a') + svgR34(55.5, 56.5, 7, 1.6, '#6b5a3a');
    if (W) g += svgP34([42, 102, 59, 84, 76, 102], '#f6f9fb', ' opacity="0.8"');
  }
  if (b.includes('orangery')) {
    g += svgR34(18, 112, 70, 16, '#d7ecf2') + svgR34(18, 110, 70, 3, '#e8e0cc');
    for (let x = 24; x < 86; x += 10) g += svgPath34('M' + x + ' 128 v-9 a3 3 0 0 1 6 0 v9 Z', '#a9cfdc');
  }
  if (b.includes('stable')) {
    g += svgR34(276, 108, 62, 20, '#c9b48e') + svgP34([272, 110, 307, 96, 342, 110], '#8c3a2a');
    for (let x = 282; x < 334; x += 13) g += svgPath34('M' + x + ' 128 v-10 a4 4 0 0 1 8 0 v10 Z', '#6b4a2c');
    if (W) g += svgP34([272, 110, 307, 96, 342, 110], '#f6f9fb', ' opacity="0.8"');
  }
  if (b.includes('theater')) {
    g += svgR34(300, 112, 40, 16, '#efe7d6') + svgP34([298, 112, 320, 100, 342, 112], '#e2d6bf');
    for (let x = 304; x < 338; x += 8) g += svgR34(x, 113, 3, 15, '#fbf8f1');
  }
  if (b.includes('garden')) {
    const hedge = W ? '#dde7ec' : '#4f7f3a';
    g += svgR34(110, 132, 140, 16, W ? '#e6edf1' : '#9cc27a', ' rx="3"');
    for (const x of [116, 146, 188, 218]) g += svgE34(x + 12, 140, 13, 4.5, hedge);
    g += svgC34(180, 140, 5, W ? '#cfdbe3' : '#7fb0d0');
    if (!W) for (const x of [122, 152, 194, 224]) g += svgC34(x + 6, 139, 1.8, '#e98aa6');
  }
  return g;
}

// Bauten der Residenzstadt (Modul 60) in der Ferne
function townExtras34(town, W) {
  const roof = W ? '#eef3f6' : '#9a4a34',
    wall = '#e2d6bf';
  const slots = [14, 48, 300, 330, 82, 268],
    draw = {
      markt: (x) => {
        let g = '';
        for (let i = 0; i < 3; i++) {
          g += svgR34(x + i * 9, 112, 7, 8, '#c8a878');
          g += svgP34(
            [x + i * 9 - 1, 112, x + i * 9 + 3.5, 106, x + i * 9 + 8, 112],
            i % 2 ? '#c0392b' : '#f3e9d2',
          );
        }
        return g;
      },
      muehle: (x) =>
        svgP34([x + 6, 120, x + 10, 96, x + 16, 96, x + 20, 120], wall) +
        svgP34([x + 8, 97, x + 13, 88, x + 18, 97], roof) +
        '<g class="mill34" style="transform-origin:' +
        (x + 13) +
        'px 94px">' +
        svgL34(x + 1, 82, x + 25, 106, '#6b4a2c', 2.4) +
        svgL34(x + 25, 82, x + 1, 106, '#6b4a2c', 2.4) +
        '</g>',
      schule: (x) =>
        svgR34(x, 106, 24, 14, wall) +
        svgP34([x - 2, 107, x + 12, 98, x + 26, 107], roof) +
        svgR34(x + 9, 92, 6, 8, wall) +
        svgP34([x + 8, 93, x + 12, 87, x + 16, 93], roof),
      spital: (x) =>
        svgR34(x, 108, 30, 12, '#f1ece1') +
        svgP34([x - 2, 109, x + 15, 100, x + 32, 109], roof) +
        svgWin34(x + 3, 111, 5, 1, 3, 4, 6, 0, '#7a8a9a'),
      theater: (x) =>
        svgR34(x, 108, 26, 12, '#efe7d6') +
        svgP34([x - 2, 108, x + 13, 100, x + 28, 108], '#d8ccb4') +
        svgWin34(x + 3, 110, 4, 1, 2, 10, 6, 0, '#fbf8f1'),
      manufaktur: (x) =>
        svgR34(x, 106, 30, 14, '#b9a58a') +
        svgP34(
          [x, 106, x + 8, 100, x + 8, 106, x + 16, 100, x + 16, 106, x + 24, 100, x + 24, 106],
          '#8a7a6a',
        ) +
        svgR34(x + 25, 88, 4, 18, '#7a5a4a') +
        '<g class="smoke34">' +
        svgC34(x + 27, 84, 3, '#cfcfcf', ' opacity="0.7"') +
        svgC34(x + 30, 78, 4, '#dadada', ' opacity="0.5"') +
        '</g>',
    };
  let g = '',
    i = 0;
  for (const k of town) {
    if (!draw[k] || i >= slots.length) continue;
    g += draw[k](slots[i++]);
  }
  return g;
}

function residenceSVG34(l = s, opts = {}) {
  const kind = opts.kind || residenceKind34(l),
    season = opts.season || season34(),
    W = season === 'winter',
    pal = SEASONPAL34[season],
    lit = W || season === 'herbst',
    id = 'res34' + ((residenceSVG34.n = (residenceSVG34.n || 0) + 1) % 1000);
  let g =
    '<defs><linearGradient id="' +
    id +
    'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
    pal.sky[0] +
    '"/><stop offset="1" stop-color="' +
    pal.sky[1] +
    '"/></linearGradient></defs>' +
    svgR34(0, 0, 360, 170, 'url(#' + id + 'sky)') +
    svgC34(312, 30, 13, pal.sun, W ? ' opacity="0.8"' : '') +
    svgE34(60, 34, 26, 8, '#ffffff', ' opacity="0.55"') +
    svgE34(250, 22, 20, 6, '#ffffff', ' opacity="0.45"') +
    svgPath34('M0 112 Q60 92 120 104 T240 100 T360 108 V170 H0 Z', pal.hill);
  g += townExtras34(kind.town || [], W);
  g += svgR34(0, 126, 360, 44, pal.ground);
  // Bäume links und rechts
  const tree = (x, y, sc) =>
    svgR34(x - 2 * sc, y, 4 * sc, 14 * sc, '#6b4a2c') +
    svgC34(x, y - 2 * sc, 11 * sc, pal.tree) +
    svgC34(x - 6 * sc, y + 3 * sc, 7 * sc, pal.tree) +
    svgC34(
      x + 7 * sc,
      y + 2 * sc,
      8 * sc,
      season === 'fruehling' || season === 'herbst' ? pal.tree2 : pal.tree,
    );
  g += tree(30, 112, 1.1) + tree(338, 114, 1);
  const bld = residenceBuilding34(kind.k, W, lit);
  g += castleExtras34(kind.b || [], W) + bld.g;
  // Fahne in den eigenen Farben
  const fl =
    typeof myFlag292 === 'function' && l && typeof isHist26 === 'function' && isHist26(l)
      ? myFlag292(l)
      : null;
  if (fl && kind.k !== 'huette' && kind.k !== 'wohnung' && kind.k !== 'haus') {
    const [x, y] = bld.top,
      cols = fl.c.map(flagCol292);
    g += svgR34(x - 0.8, y - 22, 1.6, 22, '#5a4a3a');
    g += svgR34(x + 0.8, y - 22, 16, 4, cols[0]) + svgR34(x + 0.8, y - 18, 16, 4, cols[1] || cols[0]);
    g += svgR34(x + 0.8, y - 14, 16, 3, cols[2] || cols[0]);
  }
  // Wege und Brücke
  if ((kind.town || []).includes('strasse'))
    g +=
      svgPath34('M0 154 Q90 146 180 152 T360 150 V160 Q270 158 180 162 T0 164 Z', W ? '#c5d5e0' : '#6a9cc0') +
      svgPath34('M140 156 Q180 138 220 156 v4 h-8 q-32 -12 -64 0 h-8 Z', '#b8ae9a');
  if ((kind.town || []).includes('bahnhof'))
    g +=
      svgR34(0, 166, 360, 2, '#6b5a4a') +
      svgR34(250, 152, 36, 12, '#3f4a55', ' rx="2"') +
      svgR34(254, 144, 12, 9, '#3f4a55') +
      svgR34(286, 154, 30, 10, '#8a3a2a', ' rx="1.5"') +
      svgR34(318, 154, 30, 10, '#2f5a6a', ' rx="1.5"') +
      svgC34(258, 140, 3, '#d8d8d8', ' opacity="0.7"');
  // Schnee, Blüten oder Laub
  let fx = '';
  const rnd = (
    (seed) => () =>
      (seed = (seed * 16807) % 2147483647) / 2147483647
  )(7 + (kind.k.length || 1) * 31);
  if (W)
    for (let i = 0; i < 46; i++)
      fx += svgC34(
        (rnd() * 360).toFixed(1),
        (rnd() * 160).toFixed(1),
        (0.8 + rnd() * 1.6).toFixed(1),
        '#ffffff',
        ' opacity="0.9"',
      );
  else if (season === 'herbst')
    for (let i = 0; i < 18; i++)
      fx += svgE34(
        (rnd() * 360).toFixed(1),
        (rnd() * 150).toFixed(1),
        2.2,
        1.2,
        rnd() < 0.5 ? '#c8742c' : '#e0a33a',
      );
  else if (season === 'fruehling')
    for (let i = 0; i < 14; i++)
      fx += svgC34((rnd() * 360).toFixed(1), (rnd() * 150).toFixed(1), 1.4, '#f7c6d4');
  if (fx) g += '<g class="fx34 fx34-' + season + '">' + fx + '</g>';
  return (
    '<svg class="residence34" viewBox="0 0 360 170" role="img" aria-label="' +
    esc(kind.n + ' im ' + SEASONS34[season]) +
    '" preserveAspectRatio="xMidYMid slice">' +
    g +
    '</svg>'
  );
}

function residenceCard34(l = s) {
  if (!l?.alive) return '';
  const kind = residenceKind34(l),
    season = season34(),
    hist = typeof isHist26 === 'function' && isHist26(l),
    click =
      hist && typeof castlesModal26 === 'function' && kind.sub
        ? ' onclick="castlesModal26()" role="button" tabindex="0"'
        : '';
  return (
    '<section class="card residence34-card"' +
    click +
    '>' +
    residenceSVG34(l, { kind, season }) +
    '<div class="residence34-cap"><b>' +
    esc(kind.n) +
    '</b><span>' +
    esc(
      [kind.sub, kind.cond != null ? 'Zustand ' + kind.cond + ' %' : '', SEASONS34[season]]
        .filter(Boolean)
        .join(' · '),
    ) +
    '</span></div></section>'
  );
}

// Residenzbild auf dem Startbildschirm, über der Lebenschronik
const simpleHomeRes34 = simpleHome;
simpleHome = function (...args) {
  const h = simpleHomeRes34(...args);
  if (!s?.alive) return h;
  const card = residenceCard34(s),
    i = h.indexOf('<header class="simple-heading"><h1>Lebenschronik</h1>');
  return i >= 0 ? h.slice(0, i) + card + h.slice(i) : h + card;
};
// … und oben in Schlösser- und Residenzstadt-Fenster
for (const name of ['castlesModal26', 'resModal28'])
  if (typeof globalThis[name] === 'function') {
    const base = globalThis[name];
    globalThis[name] = function (...args) {
      const r = base(...args),
        d = typeof $ === 'function' ? $('#dialogs') : null;
      if (d?.innerHTML && !d.innerHTML.includes('residence34'))
        d.innerHTML = d.innerHTML.replace(
          /(<div class="modal-head">[\s\S]*?<\/div>)/,
          '$1<div class="residence34-modal">' + residenceSVG34(s) + '</div>',
        );
      return r;
    };
  }

// ---------- Ereignisbilder ----------
const EVENTKINDS34 = [
  ['kroenung', /krönung|gekrönt|thronbesteigung|kaiserwahl|königswahl|kaiserkrone/],
  ['hochzeit', /hochzeit|heirat|vermählung|trauung|verlobung|brautwerbung|ja-wort/],
  ['geburt', /geburt|geboren|baby|schwanger|nachwuchs|taufe|zwillinge/],
  ['krieg', /krieg|schlacht|feldzug|belagerung|fehde|truppen|heer zieht|grenzstreit/],
  ['seuche', /seuche|pest|pocken|cholera|epidemie|fieber/],
  ['missernte', /missernte|hungersnot|dürre|hungerjahr|ernteausfall/],
  ['tod', /gestorben|verstorben|beerdigung|trauerfeier|stirbt|todesfall|ist tot/],
  ['fest', /fest|feier|bankett|turnier|jubiläum|ball am hof|jagd/],
  ['erbe', /erbschaft|testament|geerbt|nachlass|vermächtnis/],
  ['bildung', /universität|studium|prüfung|privatlehrer|schule|examen/],
];
function eventKind34(text) {
  const t = String(text || '').toLowerCase();
  for (const [k, re] of EVENTKINDS34) if (re.test(t)) return k;
  return null;
}
function eventArt34(kind) {
  const bg = {
    kroenung: ['#5a1420', '#b8862e'],
    hochzeit: ['#f5d3db', '#f3e7d7'],
    geburt: ['#d7e5f6', '#f6eef8'],
    krieg: ['#5d3e30', '#c47c4a'],
    seuche: ['#3f4a3a', '#8a9670'],
    missernte: ['#f2c76a', '#d98b4a'],
    tod: ['#232b3a', '#4b5568'],
    fest: ['#6a2a4a', '#e0a33a'],
    erbe: ['#3a2a1a', '#a8783a'],
    bildung: ['#2a3a4a', '#6a8aa8'],
  }[kind];
  if (!bg) return '';
  const id = 'ev34' + ((eventArt34.n = (eventArt34.n || 0) + 1) % 1000);
  let g =
    '<defs><linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' +
    bg[0] +
    '"/><stop offset="1" stop-color="' +
    bg[1] +
    '"/></linearGradient><radialGradient id="' +
    id +
    'g"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
    svgR34(0, 0, 320, 120, 'url(#' + id + ')');
  const gold = '#e3b54a',
    goldD = '#a87a24';
  switch (kind) {
    case 'kroenung':
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g += svgL34(
          160,
          64,
          160 + Math.cos(a) * 160,
          64 + Math.sin(a) * 160,
          '#ffe3a0',
          6,
          ' opacity="0.12"',
        );
      }
      g += svgC34(160, 62, 50, 'url(#' + id + 'g)');
      g += svgE34(160, 96, 58, 12, '#7a1a2a') + svgE34(160, 93, 54, 9, '#9a2a3a');
      g +=
        '<g class="crown34">' +
        svgP34([118, 86, 112, 44, 132, 64, 146, 36, 160, 62, 174, 36, 188, 64, 208, 44, 202, 86], gold) +
        svgR34(118, 80, 84, 8, goldD) +
        svgC34(146, 36, 4, '#fff2c0') +
        svgC34(174, 36, 4, '#fff2c0') +
        svgC34(112, 44, 4, '#fff2c0') +
        svgC34(208, 44, 4, '#fff2c0') +
        svgC34(160, 72, 5, '#c0392b') +
        svgC34(136, 74, 3.5, '#2f6fb0') +
        svgC34(184, 74, 3.5, '#2f8a5a') +
        '</g>';
      break;
    case 'hochzeit':
      g += svgPath34(
        'M96 120 V60 a64 64 0 0 1 128 0 V120 h-10 V62 a54 54 0 0 0 -108 0 V120 Z',
        '#ffffff',
        ' opacity="0.5"',
      );
      g +=
        '<circle cx="146" cy="70" r="20" fill="none" stroke="' +
        gold +
        '" stroke-width="7"/><circle cx="174" cy="70" r="20" fill="none" stroke="' +
        goldD +
        '" stroke-width="7"/>';
      g += svgC34(160, 48, 4, '#ffffff');
      for (let i = 0; i < 16; i++)
        g += svgE34(
          20 + ((i * 53) % 290),
          10 + ((i * 37) % 100),
          3.5,
          2,
          i % 2 ? '#e98aa6' : '#ffffff',
          ' opacity="0.85"',
        );
      break;
    case 'geburt':
      g += svgPath34('M250 20 a22 22 0 1 0 22 28 a17 17 0 1 1 -22 -28 Z', '#fff6d0');
      for (const [x, y] of [
        [40, 22],
        [80, 40],
        [210, 18],
        [290, 60],
        [120, 16],
      ])
        g += svgP34(
          [
            x,
            y - 5,
            x + 1.6,
            y - 1.6,
            x + 5,
            y,
            x + 1.6,
            y + 1.6,
            x,
            y + 5,
            x - 1.6,
            y + 1.6,
            x - 5,
            y,
            x - 1.6,
            y - 1.6,
          ],
          '#fff6d0',
        );
      g +=
        svgPath34('M110 70 h100 a50 34 0 0 1 -100 0 Z', '#b98a5a') +
        svgPath34('M114 70 h92 a46 28 0 0 1 -92 0 Z', '#f4efe6');
      g += svgPath34('M100 108 q60 18 120 0', 'none', ' stroke="#8a6a4a" stroke-width="4"');
      g += svgC34(136, 66, 10, '#f2d3b8') + svgPath34('M126 70 h90 v8 h-90 Z', '#a9c8e8');
      break;
    case 'krieg':
      g +=
        svgE34(80, 30, 70, 20, '#ffffff', ' opacity="0.12"') +
        svgE34(250, 40, 80, 22, '#ffffff', ' opacity="0.1"');
      g += svgL34(110, 22, 210, 108, '#d8dde2', 7) + svgL34(210, 22, 110, 108, '#d8dde2', 7);
      g +=
        svgR34(102, 18, 18, 6, goldD, ' transform="rotate(42 111 21)"') +
        svgR34(200, 18, 18, 6, goldD, ' transform="rotate(-42 209 21)"');
      g +=
        svgPath34('M136 34 h48 v34 q0 26 -24 40 q-24 -14 -24 -40 Z', '#8a2a2a') +
        svgPath34('M144 42 h32 v26 q0 18 -16 28 q-16 -10 -16 -28 Z', gold);
      break;
    case 'seuche':
      for (let i = 0; i < 6; i++) {
        const x = 20 + i * 50,
          h = 30 + ((i * 17) % 24);
        g +=
          svgR34(x, 120 - h, 36, h, '#2a3328') +
          svgP34([x - 4, 121 - h, x + 18, 100 - h, x + 40, 121 - h], '#232b22');
      }
      for (const y of [70, 86, 100]) g += svgE34(160, y, 190, 8, '#b9c99a', ' opacity="0.25"');
      g += svgPath34('M150 20 q10 -8 20 0 l4 26 h-28 Z', '#9a8a5a') + svgC34(160, 50, 4, '#6a5a3a');
      break;
    case 'missernte':
      g += svgC34(250, 36, 22, '#fff1b0') + svgC34(250, 36, 32, 'url(#' + id + 'g)');
      g += svgR34(0, 86, 320, 34, '#b98a4a');
      for (let i = 0; i < 9; i++)
        g += svgPath34(
          'M' + (20 + i * 36) + ' 120 l10 -14 l-6 -8 l12 -10',
          'none',
          ' stroke="#7a5a2a" stroke-width="1.5"',
        );
      for (let i = 0; i < 14; i++) {
        const x = 14 + i * 22;
        g += svgPath34(
          'M' + x + ' 90 q4 -22 -6 -34 M' + x + ' 72 q-8 -4 -10 2',
          'none',
          ' stroke="#8a6a2a" stroke-width="2"',
        );
      }
      break;
    case 'tod':
      for (let i = 0; i < 20; i++) g += svgC34((i * 61) % 320, (i * 23) % 70, 1, '#ffffff', ' opacity="0.6"');
      g +=
        svgPath34('M126 118 V62 a34 34 0 0 1 68 0 V118 Z', '#8a909c') +
        svgPath34('M132 118 V64 a28 28 0 0 1 56 0 V118 Z', '#9aa0ab');
      g += svgR34(0, 112, 320, 8, '#1c222e');
      g +=
        svgR34(216, 84, 12, 30, '#efe6d0') +
        svgE34(222, 76, 5, 9, '#ffcf6a') +
        svgC34(222, 78, 18, 'url(#' + id + 'g)');
      g +=
        svgPath34('M100 112 q-4 -30 6 -46', 'none', ' stroke="#4f7a4a" stroke-width="2"') +
        svgE34(106, 62, 8, 5, '#f4f1ea') +
        svgE34(100, 68, 7, 4, '#f4f1ea');
      break;
    case 'fest':
      for (let i = 0; i < 7; i++) {
        const x = 30 + i * 44;
        g +=
          svgL34(x, 0, x, 20 + (i % 2) * 8, '#3a2a1a', 1) +
          svgE34(x, 30 + (i % 2) * 8, 9, 12, i % 2 ? '#f3c35a' : '#e0703a');
        g += svgC34(x, 30 + (i % 2) * 8, 18, 'url(#' + id + 'g)');
      }
      g +=
        svgPath34('M126 116 l6 -40 h24 l6 40 Z', gold, ' transform="rotate(-10 144 96)"') +
        svgPath34('M164 116 l6 -40 h24 l6 40 Z', goldD, ' transform="rotate(10 182 96)"');
      break;
    case 'erbe':
      g += svgR34(110, 60, 100, 50, '#6a4222', ' rx="4"') + svgPath34('M110 62 q50 -36 100 0 Z', '#7e522c');
      g += svgR34(110, 60, 100, 5, goldD) + svgR34(154, 72, 12, 14, gold, ' rx="2"');
      for (let i = 0; i < 9; i++) g += svgE34(118 + i * 10, 60 - (i % 3) * 3, 6, 3, i % 2 ? gold : '#f3d27a');
      g += svgC34(160, 50, 40, 'url(#' + id + 'g)');
      break;
    case 'bildung':
      g +=
        svgPath34('M90 96 l70 -14 l70 14 v8 l-70 -12 l-70 12 Z', '#efe6d0') +
        svgPath34('M160 82 v12', 'none', ' stroke="#a89878" stroke-width="2"');
      g += svgPath34('M150 70 l70 -48 l4 4 l-66 52 Z', '#f4efe6') + svgL34(152, 76, 146, 90, '#3a2a1a', 2);
      g += svgC34(90, 40, 30, 'url(#' + id + 'g)');
      break;
  }
  return (
    '<div class="eventart34 eventart34-' +
    kind +
    '"><svg viewBox="0 0 320 120" aria-hidden="true">' +
    g +
    '</svg></div>'
  );
}
// Bild in Ereignis-Dialogen (gesperrte Dialoge = Ereignisse und Spielmomente)
const modalArt34 = modal;
modal = function (title, content, options = {}) {
  if (options?.locked && typeof content === 'string' && !content.includes('eventart34')) {
    const kind = eventKind34(title + ' ' + content.replace(/<[^>]*>/g, ' '));
    if (kind) content = eventArt34(kind) + content;
  }
  return modalArt34(title, content, options);
};
// Bild bei Todesnachrichten auf dem Startbildschirm
if (typeof bigCard27 === 'function') {
  const bigCardArt34 = bigCard27;
  bigCard27 = function (cls, head, items, buttons) {
    const h = bigCardArt34(cls, head, items, buttons);
    if (cls !== 'news27' || !items?.some((n) => n.i === '⚱️')) return h;
    return h.replace(/(<div class="big27-head">[\s\S]*?<\/div>)/, '$1' + eventArt34('tod'));
  };
}

// ---------- Animationen ----------
const ANIM_KEY34 = 'lebensmanager-animationen';
function anim34() {
  try {
    const v = localStorage.getItem(ANIM_KEY34);
    if (v === 'aus') return false;
    if (v === 'an') return true;
    return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  } catch (e) {
    return true;
  }
}
function setAnim34(on) {
  try {
    localStorage.setItem(ANIM_KEY34, on ? 'an' : 'aus');
  } catch (e) {}
  document.body?.classList?.toggle('anim34', !!on);
}
function fxLayer34(cls, html, ms) {
  if (!anim34() || typeof document.createElement !== 'function' || !document.body?.appendChild) return null;
  const el = document.createElement('div');
  el.className = cls;
  el.setAttribute?.('aria-hidden', 'true');
  el.innerHTML = html;
  document.body.appendChild(el);
  setTimeout(() => el.remove?.(), ms);
  return el;
}
// Jahreswechsel: die neue Jahreszahl gleitet über den Bildschirm
let lastAge34 = null,
  lastLife34 = null;
function yearFlash34(l = s) {
  const year = typeof eraYear === 'function' ? eraYear(l) : '';
  return fxLayer34(
    'yearflash34',
    '<span class="yf34-year">' + year + '</span><span class="yf34-age">' + l.age + ' Jahre</span>',
    1700,
  );
}
function confetti34() {
  const cols = ['#e3b54a', '#c0392b', '#2f6fb0', '#2f8a5a', '#f3e9d2', '#8e44ad'];
  let html = '';
  for (let i = 0; i < 28; i++)
    html +=
      '<i style="left:' +
      ((i * 37) % 100) +
      '%;background:' +
      cols[i % cols.length] +
      ';animation-delay:' +
      ((i % 7) * 0.08).toFixed(2) +
      's;--dx:' +
      (((i * 53) % 60) - 30) +
      'px"></i>';
  return fxLayer34('confetti34', html, 2600);
}
const renderAnim34 = render;
render = function (...args) {
  const r = renderAnim34(...args);
  document.body?.classList?.toggle('anim34', anim34());
  if (s?.alive && lastLife34 === s && lastAge34 != null && s.age === lastAge34 + 1) yearFlash34(s);
  lastAge34 = s?.age ?? null;
  lastLife34 = s || null;
  return r;
};
if (typeof showNextAchievement === 'function') {
  const showNextAchievementAnim34 = showNextAchievement;
  showNextAchievement = function (...args) {
    const r = showNextAchievementAnim34(...args);
    confetti34();
    return r;
  };
}

// Einstellung
function animRow34() {
  const on = anim34();
  return (
    '<section class="detail-card anim-style34"><h3>Animationen</h3><p class="small">Jahreswechsel, Konfetti bei Erfolgen, Glanz bei Krönungen, Schnee und Windmühle im Residenzbild.</p><div class="button-row">' +
    btn((on ? '✓ ' : '') + 'An', 'setAnim34(true);animRefresh34()', on ? 'primary' : 'secondary') +
    btn((on ? '' : '✓ ') + 'Aus', 'setAnim34(false);animRefresh34()', on ? 'secondary' : 'primary') +
    '</div></section>'
  );
}
function animRefresh34() {
  forceClose();
  render();
  if (typeof settingsModal === 'function') settingsModal();
  toast(anim34() ? 'Animationen eingeschaltet.' : 'Animationen ausgeschaltet.');
}
const settingsModalAnim34 = settingsModal;
settingsModal = function (...args) {
  const r = settingsModalAnim34(...args);
  if (typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML || d.innerHTML.includes('anim-style34')) return r;
  d.innerHTML = d.innerHTML.replace(/<\/section><\/div>\s*$/, animRow34() + '</section></div>');
  return r;
};
