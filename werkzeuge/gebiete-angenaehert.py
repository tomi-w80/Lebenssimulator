#!/usr/bin/env python3
"""Angenäherte Umrisse für Herrschaften, die in OpenHistoricalMap fehlen.

Setzt den Umriss aus heutigen Gemeindegrenzen zusammen (Eurostat GISCO LAU 2024,
© EuroGeographics für die Verwaltungsgrenzen) und trägt ihn mit "a": 1 ("angenähert")
in dist/data/gebiete.json ein. Nach werkzeuge/gebiete-bauen.py ausführen.

Aufruf: python3 werkzeuge/gebiete-angenaehert.py PFAD/ZU/DEE09_LAU_RG_01M_2024_4326.geojson
(Datei aus dem Repository euraf/eu-nuts-lau, Ordner v1/DE)

Welche Gemeinden zu einer Herrschaft gehören, steht in NAEHERUNG mit Begründung.
"""
import json
import os
import sys

from shapely.geometry import shape, mapping
from shapely.ops import unary_union

NAEHERUNG = {
    # Grafschaft Wernigerode: Wernigerode mit Drübeck, Darlingerode, Ilsenburg, Silstedt,
    # Reddeber, Langeln, Wasserleben und Veckenstedt (Ämter- und Schoßliste 1543/44,
    # Wikipedia „Grafschaft Wernigerode“). Diese Orte liegen heute in den Gemeinden
    # Wernigerode, Ilsenburg (Harz) und Nordharz; Nordharz umfasst zusätzlich einige
    # Nachbardörfer, daher nur angenähert.
    'wernigerode': ['Wernigerode, Stadt', 'Ilsenburg (Harz), Stadt', 'Nordharz'],
}

ZIEL = os.path.join(os.path.dirname(__file__), '..', 'dist', 'data', 'gebiete.json')


def ringe(geom):
    teile = [geom] if geom.geom_type == 'Polygon' else list(geom.geoms)
    out = []
    for p in teile:
        for ring in [p.exterior, *p.interiors]:
            out.append([[round(x, 3), round(y, 3)] for x, y in ring.coords])
    return out


def main():
    lau = json.load(open(sys.argv[1], encoding='utf-8'))
    nach_name = {f['properties']['LAU_NAME']: shape(f['geometry']) for f in lau['features']}
    daten = json.load(open(ZIEL, encoding='utf-8'))
    for gid, namen in NAEHERUNG.items():
        fehlt = [n for n in namen if n not in nach_name]
        if fehlt:
            sys.exit('Gemeinde nicht gefunden: ' + ', '.join(fehlt))
        if gid in daten['gebiete'] and not all(v.get('a') for v in daten['gebiete'][gid]):
            print(gid, 'hat schon einen Umriss aus OpenHistoricalMap – übersprungen')
            continue
        g = unary_union([nach_name[n] for n in namen]).buffer(0.002).buffer(-0.002)
        g = g.simplify(0.0008, preserve_topology=True)
        daten['gebiete'][gid] = [{'f': None, 't': None, 'a': 1, 'r': ringe(g)}]
        print(gid, 'angenähert aus', ', '.join(namen), '–', len(daten['gebiete'][gid][0]['r']), 'Ring(e)')
    daten['quelle_angenaehert'] = 'Heutige Gemeindegrenzen: Eurostat GISCO LAU 2024, © EuroGeographics'
    json.dump(daten, open(ZIEL, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
