/* Original, deterministic raster portraits. A portrait is painted once per visible combination;
   cached images preserve all V10 customisation and are never stored in saved games. */
APPEARANCE.nose = [
  ['natural', 'Natürlich'],
  ['small', 'Schmal'],
  ['wide', 'Breit'],
  ['long', 'Länglich'],
];
APPEARANCE.details = [
  ['none', 'Keine'],
  ['freckles', 'Sommersprossen'],
  ['dimples', 'Grübchen'],
  ['beauty', 'Muttermal'],
];
EXTRA_LOOK_DEFAULTS.nose = 'natural';
EXTRA_LOOK_DEFAULTS.details = 'none';
const portraitFallbackV11 = portrait;
const portraitCacheV11 = new Map();
function shadeV11(hex, amount) {
  const n = parseInt(hex.slice(1), 16),
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (
    '#' +
    c
      .map((x) =>
        Math.max(0, Math.min(255, Math.round(amount >= 0 ? x + (255 - x) * amount : x * (1 + amount))))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
function paintPortraitV11(a, age, rank = null, crownStyle = 0) {
  const canvas = document.createElement('canvas'),
    N = 224;
  canvas.width = N;
  canvas.height = N;
  const c = canvas.getContext('2d');
  if (!c) return null;
  c.scale(N / 220, N / 220);
  const baby = age < 6,
    old = age >= 65,
    mature = age >= 42,
    skin = a.skin,
    // Ab 50 werden die Haare grau, mit 85 fast weiß (Version 27)
    hair =
      age >= 85
        ? shadeV11(a.hair, 0.74)
        : old
          ? shadeV11(a.hair, 0.5)
          : age >= 50
            ? shadeV11(a.hair, 0.17)
            : a.hair,
    style = age < 2 ? 'buzz' : a.styles;
  const hDark = shadeV11(hair, -0.47),
    hSoft = shadeV11(hair, 0.24),
    sDark = shadeV11(skin, -0.3),
    sLight = shadeV11(skin, 0.3);
  function radial(x, y, r, stops) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    for (const [p, v] of stops) g.addColorStop(p, v);
    return g;
  }
  function linear(x, y, x2, y2, stops) {
    const g = c.createLinearGradient(x, y, x2, y2);
    for (const [p, v] of stops) g.addColorStop(p, v);
    return g;
  }
  function path(fill, draw, stroke, width = 1) {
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
  }
  function ellipse(x, y, rx, ry, fill, stroke, width = 1, angle = 0) {
    path(fill, (q) => q.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2), stroke, width);
  }
  function line(color, width, draw) {
    path(null, draw, color, width);
  }
  let seed = 217;
  const r = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  c.fillStyle = radial(72, 40, 220, [
    [0, '#e1ece7'],
    [0.6, '#a4c4bf'],
    [1, '#476b70'],
  ]);
  c.fillRect(0, 0, 220, 220);
  ellipse(110, 97, 76, 78, '#eff9ef30');
  ellipse(110, 216, 100, 23, '#254a5359');
  const longHair = ['long', 'bob', 'wavy', 'braids', 'ponytail'].includes(style);
  if (longHair) {
    path(
      linear(47, 30, 168, 188, [
        [0, hDark],
        [0.45, hair],
        [1, hDark],
      ]),
      (q) => {
        q.moveTo(48, 85);
        q.bezierCurveTo(32, 23, 85, 12, 110, 16);
        q.bezierCurveTo(165, 7, 183, 59, 172, 111);
        q.bezierCurveTo(
          174,
          151,
          style === 'bob' ? 168 : 186,
          175,
          style === 'bob' ? 162 : 181,
          style === 'bob' ? 152 : 198,
        );
        q.lineTo(42, style === 'bob' ? 151 : 198);
        q.bezierCurveTo(54, 143, 39, 120, 48, 85);
        q.closePath();
      },
    );
  }
  if (style === 'bun')
    ellipse(
      133,
      26,
      28,
      25,
      radial(127, 16, 30, [
        [0, hSoft],
        [0.5, hair],
        [1, hDark],
      ]),
    );
  if (style === 'ponytail')
    ellipse(
      165,
      116,
      22,
      57,
      linear(141, 65, 191, 169, [
        [0, hair],
        [1, hDark],
      ]),
      null,
      0,
      -0.2,
    );
  const top = baby ? 31 : 25,
    eyeY = baby ? 99 : 96,
    chin = baby ? 164 : 174,
    wide = { round: 58, square: 55, long: 46, heart: 55, oval: 52 }[a.face] || 52;
  const fx = baby ? wide + 3 : wide,
    jaw = a.face === 'square' ? 43 : a.face === 'heart' ? 29 : a.face === 'round' ? 41 : 35;
  path(
    linear(40, 181, 173, 218, [
      [0, shadeV11(a.clothes, -0.3)],
      [0.45, shadeV11(a.clothes, 0.12)],
      [1, shadeV11(a.clothes, -0.43)],
    ]),
    (q) => {
      q.moveTo(15, 220);
      q.bezierCurveTo(21, 190, 43, 182, 89, 177);
      q.lineTo(131, 177);
      q.bezierCurveTo(177, 181, 199, 191, 205, 220);
      q.closePath();
    },
  );
  path(
    linear(82, 170, 137, 190, [
      [0, sDark],
      [0.46, skin],
      [1, shadeV11(skin, -0.18)],
    ]),
    (q) => {
      q.moveTo(88, 145);
      q.lineTo(132, 145);
      q.lineTo(133, 178);
      q.quadraticCurveTo(111, 198, 87, 178);
      q.closePath();
    },
  );
  path(
    null,
    (q) => {
      q.moveTo(84, 179);
      q.quadraticCurveTo(110, 207, 136, 179);
    },
    shadeV11(a.clothes, -0.3),
    7,
  );
  line('#ffffff2c', 1.8, (q) => {
    q.moveTo(31, 209);
    q.quadraticCurveTo(55, 187, 78, 185);
    q.moveTo(142, 185);
    q.quadraticCurveTo(171, 191, 188, 208);
  });
  for (const x of [110 - fx, 110 + fx]) {
    ellipse(
      x,
      110,
      10,
      19,
      linear(x - 7, 94, x + 8, 124, [
        [0, sLight],
        [0.6, skin],
        [1, sDark],
      ]),
    );
    ellipse(x, 111, 4, 10, shadeV11(skin, -0.18));
  }
  const facePath = (q) => {
    q.moveTo(110, top);
    q.bezierCurveTo(78, top - 5, 110 - fx - 5, 58, 110 - fx, 89);
    q.bezierCurveTo(110 - fx - 1, 125, 110 - jaw - 6, 151, 110 - jaw, 157);
    q.quadraticCurveTo(110, chin + 13, 110 + jaw, 157);
    q.bezierCurveTo(110 + jaw + 6, 150, 110 + fx + 1, 125, 110 + fx, 89);
    q.bezierCurveTo(110 + fx + 4, 58, 142, top - 5, 110, top);
    q.closePath();
  };
  path(
    radial(92, 75, 111, [
      [0, sLight],
      [0.4, skin],
      [0.79, shadeV11(skin, -0.1)],
      [1, sDark],
    ]),
    facePath,
  );
  c.save();
  c.beginPath();
  facePath(c);
  c.clip();
  ellipse(
    82,
    123,
    27,
    19,
    radial(82, 123, 28, [
      [0, '#ba5d512c'],
      [1, '#ba5d5100'],
    ]),
  );
  ellipse(
    139,
    123,
    25,
    19,
    radial(139, 123, 26, [
      [0, '#a8564a24'],
      [1, '#a8564a00'],
    ]),
  );
  ellipse(
    107,
    58,
    45,
    33,
    radial(107, 58, 50, [
      [0, '#ffffff2e'],
      [1, '#ffffff00'],
    ]),
  );
  if (mature) {
    for (const offset of [0, 5])
      line('#68413920', 1, (q) => {
        q.moveTo(84, 64 + offset);
        q.quadraticCurveTo(110, 60 + offset, 136, 64 + offset);
      });
  }
  if (old) {
    for (const x of [74, 146]) {
      line('#68413944', 1.1, (q) => {
        q.moveTo(x, 111);
        q.quadraticCurveTo(x + (x < 110 ? -4 : 4), 120, x + (x < 110 ? -8 : 8), 125);
      });
    }
  }
  if (a.details === 'freckles') {
    for (let i = 0; i < 36; i++) {
      const x = 76 + r() * 68,
        y = 106 + r() * 17;
      ellipse(x, y, 0.6 + r() * 0.7, 0.6 + r() * 0.55, '#76452c55');
    }
  }
  if (a.details === 'beauty') ellipse(141, 133, 1.8, 1.8, shadeV11(skin, -0.67));
  c.restore();
  const brow = a.browColor === 'auto' ? hair : a.browColor;
  const eyeSpacing = baby ? 23 : 24,
    eyeWide = a.eyeShape === 'round' ? 13 : a.eyeShape === 'narrow' ? 14 : 15,
    eyeH = a.eyeShape === 'round' ? 8.1 : a.eyeShape === 'narrow' ? 4.1 : 6.4;
  for (const side of [-1, 1]) {
    const x = 110 + side * eyeSpacing;
    ellipse(
      x,
      eyeY + 2,
      17,
      11,
      radial(x, eyeY, 19, [
        [0, shadeV11(skin, -0.18)],
        [1, '#00000000'],
      ]),
    );
    path(
      '#f5eee7',
      (q) => {
        q.moveTo(x - eyeWide, eyeY);
        q.quadraticCurveTo(x, eyeY - eyeH * 1.6, x + eyeWide, eyeY);
        q.quadraticCurveTo(x, eyeY + eyeH * 1.3, x - eyeWide, eyeY);
        q.closePath();
      },
      shadeV11(skin, -0.36),
      0.7,
    );
    ellipse(
      x,
      eyeY,
      eyeH * 0.87,
      eyeH * 0.87,
      radial(x - 1, eyeY - 1, eyeH, [
        [0, shadeV11(a.eyes, 0.36)],
        [0.6, a.eyes],
        [1, shadeV11(a.eyes, -0.7)],
      ]),
    );
    ellipse(x, eyeY, eyeH * 0.42, eyeH * 0.42, '#171a1c');
    ellipse(x - 1.6, eyeY - 2.2, 1.5, 1.5, '#fff');
    ellipse(x + 2, eyeY + 2, 0.65, 0.65, '#ffffff88');
    line(shadeV11(hair, -0.6), 0.95, (q) => {
      q.moveTo(x - eyeWide, eyeY);
      q.quadraticCurveTo(x, eyeY - eyeH * 1.65, x + eyeWide, eyeY);
    });
    if (a.brows !== 'none') {
      const bh = { soft: 3.3, straight: 2.8, arched: 3.1, thick: 5, fine: 1.55 }[a.brows] || 3;
      line(brow, bh, (q) => {
        q.moveTo(x - 15, eyeY - 15 + (side === 1 ? 0 : 1));
        q.quadraticCurveTo(
          x,
          eyeY - (a.brows === 'arched' ? 23 : a.brows === 'straight' ? 15 : 19),
          x + 15,
          eyeY - 15,
        );
      });
    }
    if (old)
      line('#68413955', 0.7, (q) => {
        q.moveTo(x - eyeWide + 1, eyeY + 10);
        q.quadraticCurveTo(x, eyeY + 13, x + eyeWide - 1, eyeY + 10);
      });
  }
  const nw = a.nose === 'wide' ? 11 : a.nose === 'small' ? 6.5 : 8.5,
    ny = a.nose === 'long' ? 128 : 124;
  path(
    linear(100, 105, 121, 125, [
      [0, '#ffffff00'],
      [0.48, '#ffffff30'],
      [1, shadeV11(skin, -0.22)],
    ]),
    (q) => {
      q.moveTo(108, 96);
      q.quadraticCurveTo(120, 116, 110 + nw, ny);
      q.quadraticCurveTo(110, ny + 7, 110 - nw, ny);
      q.quadraticCurveTo(107, 115, 108, 96);
    },
  );
  ellipse(110 - nw * 0.58, ny + 1.5, 2.1, 1.2, shadeV11(skin, -0.46));
  ellipse(110 + nw * 0.58, ny + 1.5, 2.1, 1.2, shadeV11(skin, -0.46));
  const mid = baby ? 143 : 145,
    m = a.mouth === 'grin' ? 21 : 17,
    smile = a.mouth === 'neutral' ? -1 : a.mouth === 'grin' ? 7 : 4;
  if (age >= 14 && a.beard !== 'none') {
    const b = a.beardColor === 'auto' ? hair : a.beardColor,
      bd = shadeV11(b, -0.23);
    if (['full', 'longbeard', 'stubble'].includes(a.beard)) {
      c.globalAlpha = a.beard === 'stubble' ? 0.28 : 0.85;
      path(
        linear(64, 130, 148, 185, [
          [0, bd],
          [0.5, b],
          [1, bd],
        ]),
        (q) => {
          q.moveTo(110 - fx + 3, 119);
          q.quadraticCurveTo(78, 158, 91, 157);
          q.quadraticCurveTo(110, 169, 129, 157);
          q.quadraticCurveTo(145, 152, 110 + fx - 3, 119);
          q.quadraticCurveTo(162, 164, 132, a.beard === 'longbeard' ? 194 : 171);
          q.quadraticCurveTo(
            110,
            a.beard === 'longbeard' ? 211 : 185,
            88,
            a.beard === 'longbeard' ? 194 : 171,
          );
          q.quadraticCurveTo(58, 164, 110 - fx + 3, 119);
          q.closePath();
        },
      );
      c.globalAlpha = 1;
    }
    if (['mustache', 'full', 'longbeard', 'circle', 'goatee'].includes(a.beard)) {
      path(b, (q) => {
        q.moveTo(90, 139);
        q.quadraticCurveTo(95, 129, 110, 133);
        q.quadraticCurveTo(125, 129, 130, 139);
        q.quadraticCurveTo(110, 135, 90, 139);
      });
    }
    if (['circle', 'goatee'].includes(a.beard))
      path(b, (q) => {
        q.moveTo(93, 153);
        q.quadraticCurveTo(110, 163, 127, 153);
        q.quadraticCurveTo(125, 177, 110, 179);
        q.quadraticCurveTo(95, 177, 93, 153);
      });
  }
  path(shadeV11(skin, -0.4), (q) => {
    q.moveTo(110 - m, mid - smile);
    q.quadraticCurveTo(101, mid - 3, 110, mid - 1);
    q.quadraticCurveTo(119, mid - 3, 110 + m, mid - smile);
    q.quadraticCurveTo(110, mid + 14 + smile, 110 - m, mid - smile);
    q.closePath();
  });
  if (smile > 0)
    path('#fff8e9', (q) => {
      q.moveTo(110 - m + 2, mid - smile + 1);
      q.quadraticCurveTo(110, mid + 5, 110 + m - 2, mid - smile + 1);
      q.quadraticCurveTo(110, mid + 10, 110 - m + 2, mid - smile + 1);
    });
  line('#ffffff38', 1.3, (q) => {
    q.moveTo(103, mid + 10);
    q.quadraticCurveTo(110, mid + 12, 117, mid + 10);
  });
  if (a.details === 'dimples') {
    ellipse(110 - m - 6, mid + 2, 1.8, 2.3, '#76503f51');
    ellipse(110 + m + 6, mid + 2, 1.8, 2.3, '#76503f51');
  }
  if (style !== 'bald') {
    const hg = linear(64, 18, 162, 100, [
      [0, hDark],
      [0.34, hSoft],
      [0.67, hair],
      [1, hDark],
    ]);
    const curls = ['curl', 'afro', 'wavy'].includes(style);
    if (curls) {
      const count = style === 'afro' ? 21 : 15,
        rad = style === 'afro' ? 20 : 14;
      for (let i = 0; i < count; i++) {
        const t = Math.PI + (i * Math.PI) / (count - 1),
          x = 110 + Math.cos(t) * 56,
          y = 71 + Math.sin(t) * 46;
        ellipse(
          x,
          y,
          rad + r() * 4,
          rad + r() * 3,
          radial(x - 5, y - 7, rad + 8, [
            [0, hSoft],
            [0.58, hair],
            [1, hDark],
          ]),
        );
      }
    } else if (style === 'buzz')
      path(
        linear(64, 25, 154, 70, [
          [0, hSoft],
          [1, hDark],
        ]),
        (q) => {
          q.moveTo(110 - fx, 83);
          q.bezierCurveTo(49, 17, 92, 18, 111, 19);
          q.bezierCurveTo(151, 17, 174, 42, 110 + fx, 83);
          q.quadraticCurveTo(110, 43, 110 - fx, 83);
          q.closePath();
        },
      );
    else {
      path(hg, (q) => {
        q.moveTo(110 - fx - 2, 93);
        q.bezierCurveTo(40, 44, 58, 16, 110, 17);
        if (style === 'spiky') {
          q.lineTo(101, 4);
          q.lineTo(123, 19);
          q.lineTo(143, 7);
          q.lineTo(144, 26);
          q.lineTo(164, 18);
        }
        q.bezierCurveTo(184, 40, 180, 69, 110 + fx, 89);
        if (style === 'fringe') {
          q.quadraticCurveTo(142, 73, 137, 66);
          q.quadraticCurveTo(119, 85, 110, 70);
          q.quadraticCurveTo(89, 80, 74, 67);
        } else if (style === 'swept' || style === 'undercut') {
          q.quadraticCurveTo(151, 60, 145, 43);
          q.quadraticCurveTo(108, 73, 72, 48);
        } else if (longHair) {
          q.quadraticCurveTo(146, 47, 114, 42);
          q.quadraticCurveTo(78, 65, 65, 88);
        } else q.quadraticCurveTo(110, 52, 68, 64);
        q.closePath();
      });
    }
    c.save();
    c.globalAlpha = 0.3;
    if (!curls && style !== 'buzz') {
      for (let i = 0; i < 18; i++) {
        let x = 65 + i * 5,
          j = r() * 7;
        line(i % 2 ? hDark : hSoft, 0.8, (q) => {
          q.moveTo(x, 30 + j);
          q.quadraticCurveTo(x - 12, 44 + j, x - 7, 54 + j);
        });
      }
    }
    if (longHair) {
      for (let i = 0; i < 7; i++) {
        const x = 47 + i * 3;
        line(i % 2 ? hDark : hSoft, 1.2, (q) => {
          q.moveTo(x, 66);
          q.quadraticCurveTo(x - 4, 120, x + 2, style === 'bob' ? 147 : 192);
        });
        line(i % 2 ? hDark : hSoft, 1.2, (q) => {
          q.moveTo(220 - x, 66);
          q.quadraticCurveTo(222 - x, 120, 220 - x, style === 'bob' ? 147 : 192);
        });
      }
    }
    c.restore();
    if (style === 'braids') {
      for (const side of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const x = 110 + side * (58 + i * 0.5),
            y = 100 + i * 13;
          ellipse(
            x,
            y,
            7.5,
            11,
            radial(x - 2, y - 3, 10, [
              [0, hSoft],
              [0.6, hair],
              [1, hDark],
            ]),
            null,
            0,
            side * (i % 2 ? 0.4 : -0.4),
          );
        }
    }
  }
  if (a.glasses !== 'none') {
    const dark = a.glasses === 'dark',
      round = a.glasses === 'round';
    for (const side of [-1, 1]) {
      const x = 110 + side * 24;
      c.beginPath();
      if (round) c.ellipse(x, 96, 19, 15, 0, 0, Math.PI * 2);
      else c.roundRect ? c.roundRect(x - 19, 83, 38, 27, 5) : c.rect(x - 19, 83, 38, 27);
      c.fillStyle = dark ? '#263845c7' : '#ffffff21';
      c.fill();
      c.strokeStyle = '#36464d';
      c.lineWidth = 2.8;
      c.stroke();
      line('#ffffff85', 1.2, (q) => {
        q.moveTo(x - 12, 87);
        q.lineTo(x - 4, 85);
      });
    }
    line('#36464d', 3, (q) => {
      q.moveTo(105, 92);
      q.quadraticCurveTo(110, 88, 115, 92);
    });
  }
  // Version 32: Rangkronen (js/77-kronen-flaggen-haare.js) ersetzen die einfache Zackenkrone
  if (
    Number.isInteger(rank) &&
    rank >= 0 &&
    rank <= 4 &&
    !(typeof crownV32 === 'function' && crownV32(c, rank, crownStyle))
  ) {
    const high = rank === 0,
      mid = rank === 1,
      baseY = 48,
      left = high ? 53 : mid ? 59 : 66,
      right = 220 - left,
      topY = high ? 6 : mid ? 11 : 20;
    const gold = linear(
      left,
      topY,
      right,
      baseY,
      crownStyle === 3
        ? [
            [0, '#627987'],
            [0.23, '#eef5f7'],
            [0.45, '#a8b8c2'],
            [0.65, '#e1edf0'],
            [1, '#697f8a'],
          ]
        : [
            [0, '#a96914'],
            [0.23, '#ffe9a1'],
            [0.45, '#dca536'],
            [0.65, '#fff2b1'],
            [1, '#a86b18'],
          ],
    );
    if (high) {
      path(
        crownStyle === 1
          ? '#96263e'
          : crownStyle === 2
            ? '#26468b'
            : crownStyle === 3
              ? '#657d92'
              : '#702d4b',
        (q) => {
          q.moveTo(left + 7, baseY - 5);
          q.bezierCurveTo(left + 5, 9, 92, 8, 110, 15);
          q.bezierCurveTo(132, 5, right - 8, 11, right - 7, baseY - 5);
          q.closePath();
        },
        '#8e5e1c',
        2,
      );
      for (const x of [left + 9, 110, right - 9])
        line('#e8bf57', 4, (q) => {
          q.moveTo(x, baseY - 8);
          q.quadraticCurveTo(x === 110 ? 110 : 110 + (x - 110) * 0.55, 9, 110, topY + 7);
        });
    }
    path(
      gold,
      (q) => {
        q.moveTo(left, baseY - 3);
        q.lineTo(left - 4, baseY - 29);
        q.lineTo(left + 20, baseY - 15);
        q.lineTo(left + 31, topY + 8);
        q.lineTo(110, baseY - 20);
        q.lineTo(right - 31, topY + 8);
        q.lineTo(right - 20, baseY - 15);
        q.lineTo(right + 4, baseY - 29);
        q.lineTo(right, baseY - 3);
        q.closePath();
      },
      '#80551e',
      1.8,
    );
    path(
      gold,
      (q) => {
        q.moveTo(left, baseY - 9);
        q.quadraticCurveTo(110, baseY - 4, right, baseY - 9);
        q.lineTo(right - 1, baseY + 3);
        q.quadraticCurveTo(110, baseY + 9, left + 1, baseY + 3);
        q.closePath();
      },
      '#80551e',
      1.8,
    );
    line('#fff0ad', 2.2, (q) => {
      q.moveTo(left + 4, baseY - 6);
      q.quadraticCurveTo(110, baseY, right - 4, baseY - 6);
    });
    for (const [x, clr] of [
      [left + 18, '#3a8b87'],
      [
        110,
        crownStyle === 1
          ? '#c83251'
          : crownStyle === 2
            ? '#3067d9'
            : crownStyle === 3
              ? '#c3d6e0'
              : high
                ? '#923a58'
                : '#256ca5',
      ],
      [right - 18, '#3a8b87'],
    ])
      ellipse(x, baseY - 1, x === 110 ? 5 : 3.3, x === 110 ? 4 : 3, clr, '#fff0ab', 1.2);
    if (high) {
      ellipse(110, topY + 7, 4, 4, '#ffe6a1', '#80551e', 1);
      line('#dcb249', 2.4, (q) => {
        q.moveTo(110, topY + 5);
        q.lineTo(110, topY - 2);
        q.moveTo(106, topY + 1);
        q.lineTo(114, topY + 1);
      });
    }
  }
  // Version 27: Falten und Kleidung nach Epoche (js/48-optik.js)
  if (typeof portraitExtrasV27 === 'function') portraitExtrasV27(c, a, age, rank);
  return canvas.toDataURL('image/webp', 0.86);
}
function crownFallbackV14(raw, age, rank) {
  const html = portraitFallbackV11(raw, age);
  if (rank == null) return html;
  const end = html.lastIndexOf('</span>');
  return end < 0
    ? html
    : html.slice(0, end) +
        '<span class="portrait-crown-v14 crown-rank-' +
        rank +
        '" aria-hidden="true"><i></i></span>' +
        html.slice(end);
}
portrait = function (raw, age = 18, royalRank = null) {
  const rank = Number.isInteger(royalRank) && royalRank >= 0 && royalRank <= 4 ? royalRank : null,
    a = validAppearance(raw),
    stage =
      age < 2
        ? 0
        : age < 6
          ? 4
          : age < 14
            ? 10
            : age < 25
              ? 18
              : age < 42
                ? 32
                : age < 65
                  ? 50
                  : age < 80
                    ? 70
                    : 85,
    crownStyle =
      rank != null && typeof s !== 'undefined' && s?.royal && raw === s.appearance ? s.royal.crown19 || 0 : 0,
    key = JSON.stringify([
      a,
      stage,
      rank,
      crownStyle,
      typeof portraitKeyV27 === 'function' ? portraitKeyV27() : '',
    ]);
  let url = portraitCacheV11.get(key);
  if (!url) {
    try {
      url = paintPortraitV11(a, stage, rank, crownStyle);
      if (!url || url === 'data:,') return crownFallbackV14(raw, age, rank);
      portraitCacheV11.set(key, url);
      if (portraitCacheV11.size > 96) portraitCacheV11.delete(portraitCacheV11.keys().next().value);
    } catch (e) {
      return crownFallbackV14(raw, age, rank);
    }
  }
  return (
    '<span class="portrait portrait-raster' +
    (rank != null ? ' portrait-royal royal-rank-' + rank : '') +
    '" aria-hidden="true"><img draggable="false" alt="" src="' +
    url +
    '"></span>'
  );
};
const npcAppearanceV10 = npcAppearance;
npcAppearance = function (p) {
  if (p.appearance) return validAppearance(p.appearance, p.gender);
  const base = npcAppearanceV10(p);
  let h = 0;
  for (const ch of String(p.id)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return validAppearance(
    {
      ...base,
      skin: APPEARANCE.skin[h % APPEARANCE.skin.length][0],
      hair: APPEARANCE.hair[h % 13][0],
      eyes: APPEARANCE.eyes[(h >>> 5) % 10][0],
      face: APPEARANCE.face[(h >>> 8) % 5][0],
      nose: APPEARANCE.nose[(h >>> 10) % 4][0],
      details: h % 5 === 0 ? 'freckles' : h % 7 === 0 ? 'beauty' : 'none',
      glasses: p.age > 30 && h % 7 === 0 ? 'round' : 'none',
    },
    p.gender,
  );
};
