#!/usr/bin/env python3
"""Baut dist/data/karten.json aus den historischen Grenzen von „historical-basemaps“
(https://github.com/aourednik/historical-basemaps, GPL-3.0, André Ourednik und Mitwirkende).

Aufruf:  python3 werkzeuge/karten-bauen.py <Pfad zu historical-basemaps/geojson> dist/data/karten.json

Für jedes Stichjahr werden die Flächen auf Mitteleuropa zugeschnitten, vereinfacht und gleich in die
Bildkoordinaten der Spielkarte (320 × 360, wie worldModal26) umgerechnet.
"""
import json, sys, math

YEARS = [1000, 1100, 1200, 1279, 1300, 1400, 1492, 1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800,
         1815, 1871, 1880, 1900, 1914, 1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010]
# Sichtbarer Ausschnitt der Spielkarte (Länge 5,5–17°, Breite 46,2–55,2°) und etwas Rand
W, H, LON0, LON1, LAT0, LAT1 = 320, 360, 5.5, 17.0, 46.2, 55.2
BOX = (3.5, 19.0, 44.8, 56.6)
TOL = 0.035  # Vereinfachung in Grad


def px(lon, lat):
    return ((lon - LON0) / (LON1 - LON0) * (W - 20) + 10, (LAT1 - lat) / (LAT1 - LAT0) * (H - 20) + 10)


def clip(ring, box):
    """Sutherland–Hodgman gegen ein Rechteck."""
    x0, x1, y0, y1 = box
    edges = [(lambda p: p[0] >= x0, lambda a, b: (x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0]))),
             (lambda p: p[0] <= x1, lambda a, b: (x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0]))),
             (lambda p: p[1] >= y0, lambda a, b: (a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0)),
             (lambda p: p[1] <= y1, lambda a, b: (a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1))]
    out = ring
    for inside, cut in edges:
        if not out:
            break
        src, out = out, []
        prev = src[-1]
        for cur in src:
            if inside(cur):
                if not inside(prev):
                    out.append(cut(prev, cur))
                out.append(cur)
            elif inside(prev):
                out.append(cut(prev, cur))
            prev = cur
    return out


def dp(pts, tol):
    if len(pts) < 3:
        return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    dx, dy = bx - ax, by - ay
    n = math.hypot(dx, dy) or 1e-12
    best, idx = -1, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        d = abs(dy * x - dx * y + bx * ay - by * ax) / n if (dx or dy) else math.hypot(x - ax, y - ay)
        if d > best:
            best, idx = d, i
    if best <= tol:
        return [pts[0], pts[-1]]
    return dp(pts[: idx + 1], tol)[:-1] + dp(pts[idx:], tol)


def area(r):
    return abs(sum(r[i][0] * r[i - 1][1] - r[i - 1][0] * r[i][1] for i in range(len(r)))) / 2


def rings(geom):
    if not geom:
        return []
    if geom['type'] == 'Polygon':
        return [geom['coordinates'][0]]
    if geom['type'] == 'MultiPolygon':
        return [p[0] for p in geom['coordinates']]
    return []


def path(r):
    pts = [px(x, y) for x, y in r]
    return 'M' + 'L'.join('%g %g' % (round(x, 1), round(y, 1)) for x, y in pts) + 'Z'


def build(src, year):
    d = json.load(open('%s/world_%d.geojson' % (src, year), encoding='utf-8'))
    feats = {}
    for f in d['features']:
        name = (f['properties'].get('NAME') or '').strip()
        for ring in rings(f['geometry']):
            r = clip([tuple(p[:2]) for p in ring], BOX)
            if len(r) < 3:
                continue
            closed = r + [r[0]]
            r = dp(closed, TOL)[:-1]
            if len(r) < 3 or area(r) < 0.02:
                continue
            feats.setdefault(name, []).append(path(r))
    return [[n, ''.join(ps)] for n, ps in sorted(feats.items(), key=lambda kv: -len(kv[1]))]


def main(src, out):
    data = {
        'quelle': 'historical-basemaps (André Ourednik u. a.), GPL-3.0 – https://github.com/aourednik/historical-basemaps',
        'jahre': YEARS,
        'karten': {str(y): build(src, y) for y in YEARS},
    }
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
