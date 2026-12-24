/* Version 29.2 – Flaggen-Designer und Wappen für alle Häuser.
 *
 * Flagge: eigene Flagge mit bis zu drei Farben, Aufteilung, Muster und frei verschiebbaren Zeichen (Sterne, Mond,
 * Sonne, Kreuz, Krone, Wappen …). Die Zeichen lassen sich mit dem Finger ziehen oder mit Pfeilknöpfen verschieben.
 * Die Flagge gehört dem Haus, geht an die Erben und erscheint auf der Startseite, unter „Meine Herrschaft“, in der
 * Rangliste, bei der Krönung und im Profil der eigenen Länder.
 * Zustand: l.hist26.flag292 = { lay, c: [k1, k2, k3], pat, pc, items: [{ k, x, y, z, c, r }] } (nur bekannte Schlüssel).
 *
 * Wappen für alle Häuser: Bekannte Häuser erhalten ein vereinfachtes Wappen nach ihrem historischen Vorbild,
 * alle anderen ein gleichbleibendes, frei erfundenes Spielwappen. Angezeigt in der Staatenwelt, im Länderprofil,
 * im Stammbaum und bei den Heiratsverhandlungen.
 */

// --- Mehr Teilungen und Wappenbilder (auch für das eigene Wappen) ---
DIV29.push(
  ['balken', 'Gestreift (Balken)'],
  ['binde', 'Mit Querbinde'],
  ['pfahl', 'Mit Pfahl (senkrecht)'],
  ['schraegbalken', 'Mit Schrägbalken'],
  ['rauten', 'Gerautet'],
  ['schach', 'Geschacht'],
  ['kreuz', 'Mit Kreuz'],
);
CHARGE29.splice(
  CHARGE29.findIndex((x) => x[0] === 'ohne'),
  0,
  ['greif', '🦅', 'Greif'],
  ['stier', '🐂', 'Stierkopf'],
  ['fisch', '🐟', 'Fisch'],
  ['henne', '🐓', 'Henne'],
  ['rose', '🌹', 'Rose'],
);
const armsPartsBase292 = armsParts29;
armsParts29 = function (a, w, h) {
  const f = tinct29(a.c2),
    r = (x, y, rw, rh) =>
      '<rect x="' + x + '" y="' + y + '" width="' + rw + '" height="' + rh + '" fill="' + f + '"/>';
  if (a.div === 'balken') return [1, 3, 5].map((i) => r(0, (h / 7) * i, w, h / 7)).join('');
  if (a.div === 'binde') return r(0, h / 3, w, h / 3);
  if (a.div === 'pfahl') return r(w / 3, 0, w / 3, h);
  if (a.div === 'kreuz') return r(w * 0.4, 0, w * 0.2, h) + r(0, h * 0.4, w, h * 0.2);
  if (a.div === 'schraegbalken')
    return (
      '<polygon points="0,0 ' +
      w * 0.22 +
      ',0 ' +
      w +
      ',' +
      h * 0.78 +
      ' ' +
      w +
      ',' +
      h +
      ' ' +
      w * 0.78 +
      ',' +
      h +
      ' 0,' +
      h * 0.22 +
      '" fill="' +
      f +
      '"/>'
    );
  if (a.div === 'schach') {
    let out = '';
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) if ((i + j) % 2) out += r((w / 6) * i, (h / 6) * j, w / 6, h / 6);
    return out;
  }
  if (a.div === 'rauten') {
    let out = '';
    const dw = w / 5,
      dh = h / 6;
    for (let i = 0; i <= 5; i++)
      for (let j = 0; j <= 6; j++) {
        const cx = dw * i + ((j % 2) * dw) / 2,
          cy = dh * j;
        out +=
          '<polygon points="' +
          cx +
          ',' +
          (cy - dh / 2) +
          ' ' +
          (cx + dw / 2) +
          ',' +
          cy +
          ' ' +
          cx +
          ',' +
          (cy + dh / 2) +
          ' ' +
          (cx - dw / 2) +
          ',' +
          cy +
          '" fill="' +
          f +
          '"/>';
      }
    return out;
  }
  return armsPartsBase292(a, w, h);
};

// --- Wappen aller Häuser ---
// Vereinfacht nach dem historischen Vorbild (Farben und Wappenbild so gut es mit den Spiel-Bausteinen geht).
const HOUSE_ARMS292 = {
  Habsburger: { c1: 'rot', c2: 'silber', div: 'binde', ch: 'ohne' },
  'Habsburg-Lothringen': { c1: 'rot', c2: 'silber', div: 'binde', ch: 'ohne' },
  Babenberger: { c1: 'rot', c2: 'silber', div: 'binde', ch: 'ohne' },
  Wittelsbacher: { c1: 'silber', c2: 'blau', div: 'rauten', ch: 'ohne' },
  Wettiner: { c1: 'gold', c2: 'schwarz', div: 'balken', ch: 'ohne' },
  Hohenzollern: { c1: 'silber', c2: 'schwarz', div: 'vier', ch: 'ohne' },
  Welfen: { c1: 'rot', c2: 'gold', div: 'plain', ch: 'loewe' },
  Askanier: { c1: 'silber', c2: 'rot', div: 'plain', ch: 'baer' },
  Přemysliden: { c1: 'rot', c2: 'silber', div: 'plain', ch: 'loewe' },
  Luxemburger: { c1: 'silber', c2: 'blau', div: 'balken', ch: 'loewe' },
  Jagiellonen: { c1: 'rot', c2: 'silber', div: 'plain', ch: 'adler' },
  Württemberger: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'hirsch' },
  Zähringer: { c1: 'gold', c2: 'rot', div: 'schraegbalken', ch: 'ohne' },
  'Haus Lothringen': { c1: 'gold', c2: 'rot', div: 'schraegbalken', ch: 'adler' },
  'Haus Hessen': { c1: 'blau', c2: 'silber', div: 'plain', ch: 'loewe' },
  Ludowinger: { c1: 'blau', c2: 'silber', div: 'plain', ch: 'loewe' },
  Mecklenburger: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'stier' },
  Greifen: { c1: 'silber', c2: 'rot', div: 'plain', ch: 'greif' },
  Oldenburger: { c1: 'gold', c2: 'rot', div: 'balken', ch: 'ohne' },
  Nassauer: { c1: 'blau', c2: 'gold', div: 'plain', ch: 'loewe' },
  Staufer: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' },
  Liechtenstein: { c1: 'gold', c2: 'rot', div: 'teil', ch: 'ohne' },
  Reuß: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' },
  Schwarzburger: { c1: 'blau', c2: 'gold', div: 'plain', ch: 'loewe' },
  Stolberg: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'hirsch' },
  'Grafen von Wernigerode': { c1: 'silber', c2: 'rot', div: 'plain', ch: 'fisch' },
  Henneberger: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'henne' },
  Waldeck: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'stern' },
  Lippe: { c1: 'silber', c2: 'rot', div: 'plain', ch: 'rose' },
  Mansfelder: { c1: 'silber', c2: 'rot', div: 'balken', ch: 'ohne' },
  Regensteiner: { c1: 'silber', c2: 'rot', div: 'plain', ch: 'hirsch' },
  Hohnsteiner: { c1: 'silber', c2: 'rot', div: 'schach', ch: 'ohne' },
  'Haus Mark': { c1: 'gold', c2: 'rot', div: 'binde', ch: 'ohne' },
  Jülicher: { c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' },
  'Grafen von Berg': { c1: 'silber', c2: 'rot', div: 'plain', ch: 'loewe' },
  'Grafen von Tirol': { c1: 'silber', c2: 'rot', div: 'plain', ch: 'adler' },
  Meinhardiner: { c1: 'silber', c2: 'rot', div: 'plain', ch: 'adler' },
  Spanheimer: { c1: 'gold', c2: 'rot', div: 'schach', ch: 'ohne' },
  Bonaparte: { c1: 'blau', c2: 'gold', div: 'plain', ch: 'adler' },
  Otakare: { c1: 'gruen', c2: 'silber', div: 'plain', ch: 'drache' },
};
// Kleine, gleichbleibende Prüfsumme für Namen
function hash292(str) {
  let h = 2166136261;
  for (const ch of String(str)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return h;
}
const METAL292 = ['gold', 'silber'],
  COLOR292 = ['rot', 'blau', 'gruen', 'schwarz', 'purpur'];
// Frei erfundenes Spielwappen: ein Metall, eine Farbe (alte Heraldik-Regel), dazu Teilung und Wappenbild
function genArms292(name) {
  const h = hash292(name || '?'),
    metal = METAL292[h % 2],
    color = COLOR292[(h >>> 1) % COLOR292.length],
    divs = ['plain', 'plain', 'spalt', 'teil', 'vier', 'schraeg', 'balken', 'binde', 'pfahl', 'schach'],
    div = divs[(h >>> 4) % divs.length],
    charges = CHARGE29.filter((x) => x[0] !== 'ohne').map((x) => x[0]),
    ch = div === 'plain' || (h >>> 9) % 3 ? charges[(h >>> 12) % charges.length] : 'ohne',
    metalFirst = (h >>> 20) % 2;
  return armsClean29({ c1: metalFirst ? metal : color, c2: metalFirst ? color : metal, div, ch });
}
const houseKnown292 = (house) => !!HOUSE_ARMS292[String(house || '').trim()];
// Wappen eines Hauses; das eigene Haus nutzt das selbst gestaltete Wappen
function houseArms292(house, l = s) {
  const name = String(house || '').trim();
  if (!name) return null;
  if (l && isHist26(l) && name === l.hist26.house) {
    const own = armsOf29(l);
    if (own) return own;
  }
  return armsClean29(HOUSE_ARMS292[name] || genArms292(name));
}
const armsNote292 = (house) =>
  houseKnown292(house) ? 'Wappen vereinfacht nach dem historischen Vorbild' : 'Spielwappen (frei erfunden)';
// Das eigene Wappen: selbst gestaltet oder das Wappen des Hauses
const myArms292 = (l = s) =>
  !isHist26(l) ? null : armsOf29(l) || (l.hist26.house ? houseArms292(l.hist26.house, l) : null);

// --- Flagge ---
const FLAGCOL292 = [
  ['weiss', 'Weiß', '#ffffff'],
  ['gelb', 'Gelb/Gold', '#f2c230'],
  ['orange', 'Orange', '#ee7d1c'],
  ['rot', 'Rot', '#c8102e'],
  ['dunkelrot', 'Dunkelrot', '#7a1424'],
  ['rosa', 'Rosa', '#e88aa8'],
  ['hellgruen', 'Hellgrün', '#5bb450'],
  ['gruen', 'Grün', '#1f7a3a'],
  ['hellblau', 'Hellblau', '#6cb4ee'],
  ['blau', 'Blau', '#1f4e9c'],
  ['dunkelblau', 'Dunkelblau', '#0b2457'],
  ['purpur', 'Purpur', '#6a1b9a'],
  ['braun', 'Braun', '#7b4a24'],
  ['grau', 'Grau', '#8c8c8c'],
  ['schwarz', 'Schwarz', '#151515'],
];
const FLAGLAY292 = [
  ['plain', 'Einfarbig'],
  ['h2', 'Zwei Streifen quer'],
  ['v2', 'Zwei Streifen senkrecht'],
  ['h3', 'Drei Streifen quer'],
  ['v3', 'Drei Streifen senkrecht'],
  ['kreuz', 'Skandinavisches Kreuz'],
  ['kreuzm', 'Kreuz in der Mitte'],
  ['andreas', 'Schräges Kreuz (Andreaskreuz)'],
  ['schraeg', 'Schräg geteilt'],
  ['dreieck', 'Dreieck am Mast'],
  ['rahmen', 'Mit Rahmen'],
  ['viertel', 'Geviert'],
];
const FLAGPAT292 = [
  ['none', 'Kein Muster'],
  ['streifen', 'Feine Streifen'],
  ['schach', 'Schachbrett'],
  ['rauten', 'Rauten'],
  ['punkte', 'Punkte'],
  ['wellen', 'Wellen'],
];
// Zeichen auf der Flagge: Vektor-Zeichen lassen sich einfärben, Bildzeichen nicht
const FLAGSYM292 = [
  ['stern5', '★', 'Stern (5 Zacken)'],
  ['stern6', '✶', 'Stern (6 Zacken)'],
  ['stern8', '✷', 'Stern (8 Zacken)'],
  ['stern4', '✦', 'Stern (4 Zacken)'],
  ['kreis', '●', 'Kreis'],
  ['mond', '☾', 'Halbmond'],
  ['sonne', '☀', 'Sonne'],
  ['kreuz', '✚', 'Kreuz'],
  ['herz', '♥', 'Herz'],
  ['krone', '👑', 'Krone'],
  ['adler', '🦅', 'Adler'],
  ['loewe', '🦁', 'Löwe'],
  ['lilie', '⚜️', 'Lilie'],
  ['burg', '🏰', 'Burg'],
  ['wappen', '🛡️', 'Dein Wappen'],
];
const FLAG_MAX292 = 12;
const flagCol292 = (k) => (FLAGCOL292.find((x) => x[0] === k) || FLAGCOL292[0])[2];
const num292 = (v, lo, hi, d) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
function flagItemClean292(it) {
  if (!it || typeof it !== 'object') return null;
  return {
    k: pickKey29(FLAGSYM292, it.k, 'stern5'),
    x: num292(it.x, 0, 150, 75),
    y: num292(it.y, 0, 100, 50),
    z: num292(it.z, 6, 80, 24),
    c: pickKey29(FLAGCOL292, it.c, 'gelb'),
    r: num292(it.r, 0, 345, 0) - (num292(it.r, 0, 345, 0) % 15),
  };
}
function flagClean292(f) {
  if (!f || typeof f !== 'object') return null;
  const c = Array.isArray(f.c) ? f.c : [];
  return {
    lay: pickKey29(FLAGLAY292, f.lay, 'h3'),
    c: [
      pickKey29(FLAGCOL292, c[0], 'schwarz'),
      pickKey29(FLAGCOL292, c[1], 'rot'),
      pickKey29(FLAGCOL292, c[2], 'gelb'),
    ],
    pat: pickKey29(FLAGPAT292, f.pat, 'none'),
    pc: pickKey29(FLAGCOL292, f.pc, 'weiss'),
    items: (Array.isArray(f.items) ? f.items : [])
      .slice(0, FLAG_MAX292)
      .map(flagItemClean292)
      .filter(Boolean),
  };
}
const flagOf292 = (l = s) => (isHist26(l) ? flagClean292(l.hist26.flag292) : null);
// Vorschlag aus dem Wappen, solange noch keine eigene Flagge gestaltet wurde
const T2F292 = {
  gold: 'gelb',
  silber: 'weiss',
  rot: 'rot',
  blau: 'blau',
  gruen: 'gruen',
  schwarz: 'schwarz',
  purpur: 'purpur',
};
function flagFromArms292(a) {
  a = armsClean29(a) || armsClean29({ c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' });
  return flagClean292({
    lay: a.div === 'spalt' ? 'v2' : a.div === 'plain' ? 'plain' : 'h2',
    c: [T2F292[a.c1], T2F292[a.c2], 'weiss'],
    items: [{ k: 'wappen', x: 75, y: 50, z: 46 }],
  });
}
// Die Flagge, die das Spiel überall zeigt
const myFlag292 = (l = s) => flagOf292(l) || (myArms292(l) ? flagFromArms292(myArms292(l)) : null);

function starPts292(n, outer, inner) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? inner : outer,
      ang = (Math.PI / n) * i - Math.PI / 2;
    pts.push((Math.cos(ang) * rad).toFixed(2) + ',' + (Math.sin(ang) * rad).toFixed(2));
  }
  return pts.join(' ');
}
// Ein Zeichen, um (0,0) gezeichnet, Größe z = Durchmesser
function flagSym292(it, l) {
  const R = it.z / 2,
    f = flagCol292(it.c);
  switch (it.k) {
    case 'stern5':
      return '<polygon points="' + starPts292(5, R, R * 0.4) + '" fill="' + f + '"/>';
    case 'stern6':
      return '<polygon points="' + starPts292(6, R, R * 0.55) + '" fill="' + f + '"/>';
    case 'stern8':
      return '<polygon points="' + starPts292(8, R, R * 0.6) + '" fill="' + f + '"/>';
    case 'stern4':
      return '<polygon points="' + starPts292(4, R, R * 0.35) + '" fill="' + f + '"/>';
    case 'kreis':
      return '<circle r="' + R + '" fill="' + f + '"/>';
    case 'mond': {
      // Äußerer Bogen links herum, innerer Bogen (kleinerer Kreis) zurück – dazwischen liegt die Sichel
      const x = (R * 0.5).toFixed(2),
        y = (R * 0.866).toFixed(2),
        r = (R * 0.95).toFixed(2);
      return (
        '<path d="M' +
        x +
        ' ' +
        -y +
        'A' +
        R +
        ' ' +
        R +
        ' 0 1 0 ' +
        x +
        ' ' +
        y +
        'A' +
        r +
        ' ' +
        r +
        ' 0 0 1 ' +
        x +
        ' ' +
        -y +
        'Z" fill="' +
        f +
        '"/>'
      );
    }
    case 'sonne':
      return (
        '<polygon points="' +
        starPts292(12, R, R * 0.7) +
        '" fill="' +
        f +
        '"/><circle r="' +
        R * 0.55 +
        '" fill="' +
        f +
        '"/>'
      );
    case 'kreuz':
      return (
        '<rect x="' +
        -R * 0.22 +
        '" y="' +
        -R +
        '" width="' +
        R * 0.44 +
        '" height="' +
        R * 2 +
        '" fill="' +
        f +
        '"/><rect x="' +
        -R +
        '" y="' +
        -R * 0.22 +
        '" width="' +
        R * 2 +
        '" height="' +
        R * 0.44 +
        '" fill="' +
        f +
        '"/>'
      );
    case 'herz':
      return (
        '<path d="M0 ' +
        R * 0.9 +
        'C' +
        -R * 1.3 +
        ' ' +
        -R * 0.1 +
        ' ' +
        -R * 0.6 +
        ' ' +
        -R * 1.05 +
        ' 0 ' +
        -R * 0.35 +
        'C' +
        R * 0.6 +
        ' ' +
        -R * 1.05 +
        ' ' +
        R * 1.3 +
        ' ' +
        -R * 0.1 +
        ' 0 ' +
        R * 0.9 +
        'Z" fill="' +
        f +
        '"/>'
      );
    case 'wappen': {
      const a = myArms292(l || s) || armsClean29({ c1: 'gold', c2: 'schwarz', div: 'plain', ch: 'loewe' }),
        w = it.z * 0.95;
      return (
        '<g transform="translate(' +
        (-w / 2).toFixed(2) +
        ' ' +
        ((-w * 1.05) / 2).toFixed(2) +
        ') scale(' +
        (w / 100).toFixed(4) +
        ')">' +
        armsSVG29(a, 100)
          .replace(/^<svg[^>]*>/, '')
          .replace(/<\/svg>$/, '') +
        '</g>'
      );
    }
    default: {
      const e = (FLAGSYM292.find((x) => x[0] === it.k) || [])[1] || '★';
      return (
        '<text x="0" y="0" font-size="' +
        it.z +
        '" text-anchor="middle" dominant-baseline="central">' +
        e +
        '</text>'
      );
    }
  }
}
function flagField292(f) {
  const [a, b, c] = f.c.map(flagCol292),
    W = 150,
    H = 100,
    r = (x, y, w, h, col) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + col + '"/>';
  let out = r(0, 0, W, H, a);
  switch (f.lay) {
    case 'h2':
      out += r(0, H / 2, W, H / 2, b);
      break;
    case 'v2':
      out += r(W / 2, 0, W / 2, H, b);
      break;
    case 'h3':
      out += r(0, H / 3, W, H / 3, b) + r(0, (H * 2) / 3, W, H / 3 + 0.5, c);
      break;
    case 'v3':
      out += r(W / 3, 0, W / 3, H, b) + r((W * 2) / 3, 0, W / 3 + 0.5, H, c);
      break;
    case 'kreuz':
      out += r(40, 0, 22, H, b) + r(0, 39, W, 22, b) + r(45, 0, 12, H, c) + r(0, 44, W, 12, c);
      break;
    case 'kreuzm':
      out += r(63, 0, 24, H, b) + r(0, 38, W, 24, b);
      break;
    case 'andreas':
      out +=
        '<path d="M0 0L' + W + ' ' + H + 'M' + W + ' 0L0 ' + H + '" stroke="' + b + '" stroke-width="18"/>';
      break;
    case 'schraeg':
      out += '<polygon points="' + W + ',0 ' + W + ',' + H + ' 0,' + H + '" fill="' + b + '"/>';
      break;
    case 'dreieck':
      out += r(0, H / 2, W, H / 2, b) + '<polygon points="0,0 62,50 0,' + H + '" fill="' + c + '"/>';
      break;
    case 'rahmen':
      out += r(10, 10, W - 20, H - 20, b);
      break;
    case 'viertel':
      out += r(W / 2, 0, W / 2, H / 2, b) + r(0, H / 2, W / 2, H / 2, b);
      break;
  }
  return out;
}
let flagN292 = 0;
function flagPattern292(f, id) {
  if (f.pat === 'none') return { defs: '', layer: '' };
  const col = flagCol292(f.pc),
    p = {
      streifen: '<rect width="10" height="3" fill="' + col + '"/>',
      schach:
        '<rect width="5" height="5" fill="' +
        col +
        '"/><rect x="5" y="5" width="5" height="5" fill="' +
        col +
        '"/>',
      rauten: '<polygon points="5,0 10,5 5,10 0,5" fill="' + col + '"/>',
      punkte: '<circle cx="5" cy="5" r="1.8" fill="' + col + '"/>',
      wellen: '<path d="M0 5Q2.5 1 5 5T10 5" fill="none" stroke="' + col + '" stroke-width="1.4"/>',
    }[f.pat];
  return {
    defs:
      '<pattern id="' +
      id +
      '" width="10" height="' +
      (f.pat === 'streifen' ? 6 : 10) +
      '" patternUnits="userSpaceOnUse">' +
      p +
      '</pattern>',
    layer: '<rect width="150" height="100" fill="url(#' + id + ')" opacity="0.38"/>',
  };
}
// Die Flagge als SVG. opts.edit = Index des gewählten Zeichens im Editor (oder -1)
function flagSVG292(f, px = 72, opts = {}) {
  f = flagClean292(f);
  if (!f) return '';
  const id = 'flagpat292_' + ++flagN292,
    pat = flagPattern292(f, id),
    edit = opts.edit != null;
  return (
    '<svg class="flag292' +
    (edit ? ' flag292-edit' : '') +
    '"' +
    (opts.svgId ? ' id="' + opts.svgId + '"' : '') +
    ' viewBox="0 0 150 100" width="' +
    px +
    '" height="' +
    Math.round((px * 2) / 3) +
    '" role="img" aria-label="Flagge"' +
    (edit
      ? ' style="touch-action:none;max-width:100%;height:auto" onpointerdown="flagTap292(event)" onpointermove="flagMove292(event)" onpointerup="flagUp292(event)" onpointercancel="flagUp292(event)"'
      : '') +
    '><defs>' +
    pat.defs +
    '</defs>' +
    flagField292(f) +
    pat.layer +
    f.items
      .map(
        (it, i) =>
          '<g data-i="' +
          i +
          '" transform="translate(' +
          it.x +
          ' ' +
          it.y +
          ') rotate(' +
          it.r +
          ')"' +
          (edit ? ' style="cursor:grab"' : '') +
          '>' +
          flagSym292(it, opts.l) +
          (edit && i === opts.edit
            ? '<circle r="' +
              (it.z / 2 + 3) +
              '" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/><circle r="' +
              (it.z / 2 + 3) +
              '" fill="none" stroke="#000" stroke-width="0.6"/>'
            : '') +
          '</g>',
      )
      .join('') +
    '<rect width="150" height="100" fill="none" stroke="#3b2a12" stroke-width="1.5"/></svg>'
  );
}

// --- Flaggen-Editor ---
let flagDraft292 = null,
  flagSel292 = -1,
  flagDrag292 = null;
const flagSelect292 = (id, list, cur, label, onchange, name = (x) => x[1]) =>
  '<div class="field"><label for="' +
  id +
  '">' +
  label +
  '</label><select id="' +
  id +
  '" onchange="' +
  onchange +
  '">' +
  list
    .map(
      (x) =>
        '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(name(x)) + '</option>',
    )
    .join('') +
  '</select></div>';
function flagRender292(onlyFlag = false) {
  const f = flagDraft292;
  if (!f || typeof $ !== 'function') return;
  const box = $('#flag292prev');
  if (box) box.innerHTML = flagSVG292(f, 300, { edit: flagSel292, svgId: 'flag292svg', l: s });
  if (onlyFlag) return;
  const tools = $('#flag292tools');
  if (tools) tools.innerHTML = flagToolsHTML292();
}
function flagToolsHTML292() {
  const f = flagDraft292,
    it = f.items[flagSel292];
  const add =
    '<div class="button-row">' +
    btn('➕ Zeichen hinzufügen', 'flagAdd292()', 'secondary', f.items.length >= FLAG_MAX292) +
    '</div>';
  if (!it)
    return (
      '<p class="small">' +
      (f.items.length
        ? 'Tippe auf ein Zeichen, um es auszuwählen und zu verschieben.'
        : 'Noch keine Zeichen auf der Flagge.') +
      '</p>' +
      add
    );
  return (
    '<p class="small"><b>Zeichen ' +
    (flagSel292 + 1) +
    ' von ' +
    f.items.length +
    '</b> – mit dem Finger ziehen, auf die Flagge tippen oder die Pfeile nutzen.</p>' +
    flagSelect292('flag292sym', FLAGSYM292, it.k, 'Zeichen', 'flagItemSet292()', (x) => x[1] + ' ' + x[2]) +
    flagSelect292('flag292symc', FLAGCOL292, it.c, 'Farbe des Zeichens', 'flagItemSet292()') +
    '<div class="button-row flag292-pad">' +
    btn('⬅️', 'flagNudge292(-5,0)', 'secondary') +
    btn('⬆️', 'flagNudge292(0,-5)', 'secondary') +
    btn('⬇️', 'flagNudge292(0,5)', 'secondary') +
    btn('➡️', 'flagNudge292(5,0)', 'secondary') +
    '</div><div class="button-row">' +
    btn('➖ Kleiner', 'flagSize292(-4)', 'secondary', it.z <= 6) +
    btn('➕ Größer', 'flagSize292(4)', 'secondary', it.z >= 80) +
    btn('↻ Drehen', 'flagTurn292()', 'secondary') +
    '</div><div class="button-row">' +
    btn('⧉ Kopieren', 'flagCopy292()', 'secondary', f.items.length >= FLAG_MAX292) +
    btn('🗑️ Entfernen', 'flagDel292()', 'secondary') +
    btn('Fertig', 'flagPick292(-1)', 'secondary') +
    '</div>' +
    add
  );
}
function flagModal292(draft) {
  const l = s;
  if (!isHist26(l)) return toast('Flaggen gibt es im historischen Modus.');
  flagDraft292 = flagClean292(draft) || myFlag292(l) || flagClean292({});
  flagSel292 = -1;
  const f = flagDraft292;
  modal(
    '🏳️ Flagge gestalten',
    '<p class="small">Bis zu drei Farben, eine Aufteilung, ein Muster und bis zu ' +
      FLAG_MAX292 +
      ' Zeichen wie Sterne, Mond oder dein Wappen. Die Zeichen kannst du frei verschieben. Die Flagge gehört deinem Haus und erscheint überall, wo dein Reich auftaucht.</p>' +
      '<div id="flag292prev" class="flag292-preview" style="display:flex;justify-content:center;margin:8px 0">' +
      flagSVG292(f, 300, { edit: -1, svgId: 'flag292svg', l }) +
      '</div>' +
      '<div id="flag292tools">' +
      flagToolsHTML292() +
      '</div>' +
      '<details class="flag292-base"><summary><b>Farben, Aufteilung und Muster</b></summary>' +
      flagSelect292('flag292lay', FLAGLAY292, f.lay, 'Aufteilung', 'flagBase292()') +
      flagSelect292('flag292c1', FLAGCOL292, f.c[0], '1. Farbe', 'flagBase292()') +
      flagSelect292('flag292c2', FLAGCOL292, f.c[1], '2. Farbe', 'flagBase292()') +
      flagSelect292('flag292c3', FLAGCOL292, f.c[2], '3. Farbe', 'flagBase292()') +
      flagSelect292('flag292pat', FLAGPAT292, f.pat, 'Muster', 'flagBase292()') +
      flagSelect292('flag292pc', FLAGCOL292, f.pc, 'Farbe des Musters', 'flagBase292()') +
      '</details>' +
      '<div class="button-row">' +
      btn('Speichern', 'flagSave292()', 'primary') +
      btn('Vom Wappen übernehmen', 'flagFromArmsDraft292()', 'secondary') +
      btn('Abbrechen', 'closeModal()', 'secondary') +
      '</div>',
  );
}
function flagBase292() {
  const g = (id) => $('#' + id)?.value;
  flagDraft292 = flagClean292({
    ...flagDraft292,
    lay: g('flag292lay'),
    c: [g('flag292c1'), g('flag292c2'), g('flag292c3')],
    pat: g('flag292pat'),
    pc: g('flag292pc'),
  });
  flagRender292();
}
function flagFromArmsDraft292() {
  flagDraft292 = flagFromArms292(myArms292(s));
  flagSel292 = -1;
  flagModalKeep292();
}
// Dialog neu aufbauen, ohne den Entwurf zu verlieren
function flagModalKeep292() {
  const sel = flagSel292;
  flagModal292(flagDraft292);
  flagSel292 = sel;
  flagRender292();
}
function flagPick292(i) {
  flagSel292 = i >= 0 && flagDraft292?.items[i] ? i : -1;
  flagRender292();
}
function flagAdd292(k = 'stern5') {
  const f = flagDraft292;
  if (!f || f.items.length >= FLAG_MAX292) return;
  const n = f.items.length;
  f.items.push(
    flagItemClean292({ k, x: 20 + ((n * 22) % 110), y: 20 + Math.floor(n / 5) * 25, z: 18, c: 'gelb' }),
  );
  flagSel292 = f.items.length - 1;
  flagRender292();
}
function flagItemSet292() {
  const it = flagDraft292?.items[flagSel292];
  if (!it) return;
  Object.assign(it, flagItemClean292({ ...it, k: $('#flag292sym')?.value, c: $('#flag292symc')?.value }));
  flagRender292();
}
function flagNudge292(dx, dy) {
  const it = flagDraft292?.items[flagSel292];
  if (!it) return;
  Object.assign(it, flagItemClean292({ ...it, x: it.x + dx, y: it.y + dy }));
  flagRender292();
}
function flagSize292(d) {
  const it = flagDraft292?.items[flagSel292];
  if (!it) return;
  it.z = num292(it.z + d, 6, 80, it.z);
  flagRender292();
}
function flagTurn292() {
  const it = flagDraft292?.items[flagSel292];
  if (!it) return;
  it.r = (it.r + 15) % 360;
  flagRender292();
}
function flagCopy292() {
  const f = flagDraft292,
    it = f?.items[flagSel292];
  if (!it || f.items.length >= FLAG_MAX292) return;
  f.items.push(flagItemClean292({ ...it, x: it.x + 12, y: it.y + 8 }));
  flagSel292 = f.items.length - 1;
  flagRender292();
}
function flagDel292() {
  const f = flagDraft292;
  if (!f?.items[flagSel292]) return;
  f.items.splice(flagSel292, 1);
  flagSel292 = -1;
  flagRender292();
}
// Bildschirm-Koordinaten → Flaggen-Koordinaten (0–150 × 0–100)
function flagPoint292(ev) {
  const svg = $('#flag292svg'),
    box = svg?.getBoundingClientRect?.();
  if (!box || !box.width) return null;
  return { x: ((ev.clientX - box.left) / box.width) * 150, y: ((ev.clientY - box.top) / box.height) * 100 };
}
function flagTap292(ev) {
  const f = flagDraft292;
  if (!f) return;
  const g = ev.target?.closest?.('[data-i]'),
    p = flagPoint292(ev);
  if (g) {
    const i = Number(g.getAttribute('data-i'));
    // Nur die Flagge neu zeichnen – die Knöpfe darunter erst nach dem Ziehen, damit nichts unter dem Finger springt
    if (i !== flagSel292) {
      flagSel292 = i;
      flagRender292(true);
    }
    if (p) {
      const it = f.items[i];
      flagDrag292 = { i, dx: it.x - p.x, dy: it.y - p.y, moved: false };
      $('#flag292svg')?.setPointerCapture?.(ev.pointerId);
    }
    ev.preventDefault?.();
    return;
  }
  // Tippen auf eine freie Stelle: das gewählte Zeichen dorthin setzen
  const it = f.items[flagSel292];
  if (it && p) {
    Object.assign(it, flagItemClean292({ ...it, x: p.x, y: p.y }));
    flagRender292();
  }
}
function flagMove292(ev) {
  const d = flagDrag292,
    it = d && flagDraft292?.items[d.i];
  if (!it) return;
  const p = flagPoint292(ev);
  if (!p) return;
  Object.assign(it, flagItemClean292({ ...it, x: p.x + d.dx, y: p.y + d.dy }));
  d.moved = true;
  const g = $('#flag292svg')?.querySelector?.('[data-i="' + d.i + '"]');
  if (g) g.setAttribute('transform', 'translate(' + it.x + ' ' + it.y + ') rotate(' + it.r + ')');
  ev.preventDefault?.();
}
function flagUp292() {
  if (!flagDrag292) return;
  flagDrag292 = null;
  flagRender292();
}
function flagSaveLife292(l, f) {
  if (!isHist26(l)) return '';
  const clean = flagClean292(f);
  if (!clean) return '';
  const first = !l.hist26.flag292;
  l.hist26.flag292 = clean;
  const text = first ? 'Dein Haus hisst eine eigene Flagge.' : 'Die Flagge deines Hauses wird neu gestaltet.';
  chronOwn28(l, '🏳️', text);
  addLog(l, '🏳️ ' + text, l.adv27 ? 'Abenteuer' : 'Herrschaft', 'good');
  return 'Flagge gespeichert.';
}
function flagSave292(f) {
  const msg = flagSaveLife292(s, f || flagDraft292);
  if (!msg) return;
  flagDraft292 = null;
  forceClose();
  finish(msg);
}

// --- Anzeige ---
// Wappen-Dialog: Hinweis auf die eigene Flagge statt der einfachen Flaggen-Vorschau
const armsModalBase292 = armsModal29;
armsModal29 = function () {
  const r = armsModalBase292();
  if (!isHist26(s) || typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML?.includes('arms29prev')) return r;
  d.innerHTML = d.innerHTML
    .replace(/<svg class="flag29"[\s\S]*?<\/svg>/, flagOf292(s) ? flagSVG292(flagOf292(s), 108) : '')
    .replace(
      '<div class="button-row">',
      '<p class="small">Die Flagge gestaltest du getrennt – mit drei Farben, Mustern und Sternen.</p><div class="button-row">' +
        btn('🏳️ Flagge gestalten', 'flagModal292()', 'secondary') +
        '</div><div class="button-row">',
    );
  return r;
};
// Vorschau im Wappen-Dialog: nur das Wappen und die eigene Flagge
armsPreview29 = function () {
  const box = typeof $ === 'function' ? $('#arms29prev') : null;
  if (box) box.innerHTML = armsSVG29(armsForm29(), 84) + (flagOf292(s) ? flagSVG292(flagOf292(s), 108) : '');
};
// Neue Häuser beginnen mit dem Wappen ihres Hauses statt einem leeren Standard
const armsModalDefault292 = armsModal29;
armsModal29 = function () {
  const l = s;
  if (isHist26(l) && !l.hist26.arms29 && l.hist26.house) {
    l.hist26.arms29 = houseArms292(l.hist26.house, l);
    try {
      return armsModalDefault292();
    } finally {
      delete l.hist26.arms29;
    }
  }
  return armsModalDefault292();
};

// Startseite: Reichsname statt Name des Hauptlandes, dazu Wappen und Flagge
function homeLand292(l) {
  const t = myTerr26(l);
  if (!t) return '';
  if (mainState60(l) && isUnited27(l)) {
    if (l.hist26.realm28) return realmFull28(l);
    return unitedNames27(l);
  }
  return t.n;
}
const simpleHomeBase292 = simpleHome;
simpleHome = function (...args) {
  let html = simpleHomeBase292(...args);
  const l = s;
  if (!isHist26(l)) return html;
  const t = myTerr26(l);
  if (t) {
    const want = homeLand292(l);
    if (want && want !== t.n)
      html = html.replace(
        '<br><span class="small">' + esc(t.n) + '</span>',
        '<br><span class="small">' + esc(want) + '</span>',
      );
  }
  const tag = '<section class="card hist-card hist-home">',
    a = myArms292(l),
    f = mainState60(l) ? myFlag292(l) : flagOf292(l);
  if (!a && !f) return html;
  // Das Wappen der Version 29 durch Wappen + Flagge ersetzen
  html = html.replace(/<div class="arms29-home"[^>]*>[\s\S]*?<\/svg><\/div>/, '');
  return html.replace(
    tag,
    tag +
      '<div class="arms29-home" style="float:right;margin:0 0 6px 10px;display:flex;gap:6px;align-items:center">' +
      (f ? flagSVG292(f, 54, { l }) : '') +
      (a ? armsSVG29(a, 44) : '') +
      '</div>',
  );
};

// „Meine Herrschaft“: Flaggen-Knopf und Flagge
const myRealmModalBase292 = myRealmModal26;
myRealmModal26 = function () {
  const r = myRealmModalBase292();
  if (!isHist26(s) || !mainState60(s) || typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML?.includes('armsModal29()')) return r;
  const f = myFlag292(s),
    k = d.innerHTML.indexOf('<div class="dip26 realm29">');
  if (k < 0) return r;
  const html = d.innerHTML,
    end = html.indexOf('</b>', k);
  d.innerHTML =
    html.slice(0, end + 4) +
    (f ? '<span style="float:right;margin-right:6px">' + flagSVG292(f, 54, { l: s }) + '</span>' : '') +
    html
      .slice(end + 4)
      .replace(
        btn(armsOf29(s) ? '🛡️ Wappen ändern' : '🛡️ Wappen gestalten', 'armsModal29()', 'secondary'),
        (m) =>
          m + btn(flagOf292(s) ? '🏳️ Flagge ändern' : '🏳️ Flagge gestalten', 'flagModal292()', 'secondary'),
      );
  return r;
};
// Reich → Hof und Dynastie
const dynHofItemsBase292 = dynHofItems26;
dynHofItems26 = function () {
  let html = dynHofItemsBase292();
  if (!isHist26(s)) return html;
  const f = myFlag292(s);
  html += simpleItem(
    f ? flagSVG292(f, 30, { l: s }) : '🏳️',
    'Flagge',
    flagOf292(s) ? 'Flagge deines Hauses ändern' : 'Eine eigene Flagge gestalten – mit Sternen und Mustern',
    'flagModal292()',
  );
  return html;
};

// Länderprofil: Wappen des herrschenden Hauses, bei eigenen Ländern die Flagge
const terrModalBase292 = terrModal26;
terrModal26 = function (id) {
  const r = terrModalBase292(id);
  if (!isHist26(s) || typeof $ !== 'function') return r;
  const d = $('#dialogs'),
    ru = rulerOf26(s, id);
  if (!d?.innerHTML || !ru?.house) return r;
  const a = houseArms292(ru.house, s),
    mine = ru.me || myLands26(s).includes(id),
    f = mine ? myFlag292(s) : null;
  if (!a) return r;
  const badge =
    '<span class="arms292-terr" style="float:right;margin:0 0 4px 8px;display:flex;gap:6px;align-items:center" title="' +
    esc(armsNote292(ru.house)) +
    '">' +
    (f ? flagSVG292(f, 48, { l: s }) : '') +
    armsSVG29(a, 40) +
    '</span>';
  d.innerHTML = d.innerHTML.replace('<p><b>', badge + '<p><b>');
  return r;
};

// Staatenwelt: Wappen statt Symbol in der Liste
const worldModalBase292 = worldModal26;
worldModal26 = function (filter) {
  const r = worldModalBase292(filter);
  if (!isHist26(s) || typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML?.includes('terrModal26(')) return r;
  d.innerHTML = d.innerHTML.replace(
    /onclick="terrModal26\(&#39;([a-z0-9_-]+)&#39;\)"><span class="simple-icon" aria-hidden="true">((?:<svg class="sym34"[\s\S]*?<\/svg>)|[^<]*)<\/span>/g,
    (m, id, icon) => {
      const ru = rulerOf26(s, id);
      if (!ru?.house) return m;
      const a = houseArms292(ru.house, s);
      return a
        ? 'onclick="terrModal26(&#39;' +
            id +
            '&#39;)"><span class="simple-icon arms292-icon" aria-hidden="true">' +
            armsSVG29(a, 28) +
            '</span>'
        : m;
    },
  );
  return r;
};

// Heiratsverhandlungen: Wappen des Hauses der Kandidatin oder des Kandidaten
const marriageModalBase292 = marriageModal26;
marriageModal26 = function () {
  const r = marriageModalBase292();
  if (!isHist26(s) || typeof $ !== 'function') return r;
  const d = $('#dialogs');
  if (!d?.innerHTML?.includes('matchModal26(')) return r;
  const list = matchList26(s),
    byKey = Object.fromEntries(list.map((c) => [String(c.key), c]));
  d.innerHTML = d.innerHTML.replace(
    /onclick="matchModal26\(&#39;([^&]+)&#39;\)"><span class="simple-icon" aria-hidden="true">((?:<svg class="sym34"[\s\S]*?<\/svg>)|[^<]*)<\/span>/g,
    (m, key, icon) => {
      const c = byKey[key];
      const a = c?.h ? houseArms292(c.h, s) : null;
      return a
        ? 'onclick="matchModal26(&#39;' +
            key +
            '&#39;)"><span class="simple-icon arms292-icon" aria-hidden="true">' +
            armsSVG29(a, 28) +
            '</span>'
        : m;
    },
  );
  return r;
};

// Stammbaum: kleines Wappen bei Personen aus einem Adelshaus
const treeNodeBase292 = treeNode25;
treeNode25 = function (p) {
  const html = treeNodeBase292(p);
  if (!s || !isHist26(s)) return html;
  const own = p === 'self' || ['child', 'grandchild', 'sibling', 'father', 'gdad'].includes(p?.role),
    house = p?.house26 || (own && noble26(s) ? s.hist26.house : '');
  const a = house ? houseArms292(house, s) : null;
  if (!a) return html;
  return html.replace(
    '<span class="tree-avatar25">',
    '<span class="tree-avatar25" style="position:relative"><span class="arms292-tree" style="position:absolute;right:-6px;bottom:-4px">' +
      armsSVG29(a, 18) +
      '</span>',
  );
};
