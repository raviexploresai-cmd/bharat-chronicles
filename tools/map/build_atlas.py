"""Build the atlas data: base geography and dated political extents, projected into map units.

usage: python build_atlas.py <natural-earth dir> <cliopatria.geojson> <data/atlas dir> <output dir>
Natural Earth is public domain. Cliopatria is CC BY 4.0 (Bennett et al. 2025, doi:10.1038/s41597-025-04516-9).
"""
import json, os, pickle, sys
import numpy as np, yaml
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString
import shapely
from shapely.ops import unary_union, polylabel, linemerge
from shapely.validation import make_valid
import proj
from build_paths import path, polys

ne, clio, cfg, out = sys.argv[1:5]
FRAME = box(-12, -12, proj.W + 12, proj.H + 12)
GEO = box(50, -2, 106, 45)


def to_map(g):
    return shapely.transform(g, lambda c: np.column_stack(proj.forward(c[:, 0], c[:, 1])))


def densify(g, d=.4):
    return g.segmentize(d)


def load(name): return json.load(open(f'{ne}/{name}.json'))['features']


# ---- base geography
land = unary_union([make_valid(shape(f['geometry'])).intersection(GEO) for f in load('ne_10m_land') + load('ne_10m_minor_islands')])
land_m = make_valid(to_map(densify(land))).intersection(FRAME)
land_s = MultiPolygon([p for p in polys(land_m.simplify(.22)) if p.area > .35])
# reservoirs built after 1947 would mislead on a historical map
RES = {'Reservoir'}
lakes = unary_union([make_valid(shape(f['geometry'])) for f in load('ne_10m_lakes') if f['properties'].get('featurecla') not in RES and shape(f['geometry']).intersects(GEO)])
lakes_m = MultiPolygon([p for p in polys(to_map(lakes).intersection(FRAME).simplify(.2)) if p.area > .5])

KEEP = {  # Natural Earth name -> (map label, rank, optional label words)
    'Indus': ('Indus', 1), 'Ganges': ('Ganga', 1), 'Brahmaputra': ('Brahmaputra', 1), 'Yarlung': ('Yarlung Tsangpo', 2), 'Dihang': ('Brahmaputra', 2),
    'Yamuna': ('Yamuna', 1), 'Narmada': ('Narmada', 1), 'Godavari': ('Godavari', 1), 'Krishna': ('Krishna', 1), 'Kaveri': ('Kaveri', 1), 'Cauvery': ('Kaveri', 1),
    'Mahanadi': ('Mahanadi', 1), 'Tapi': ('Tapti', 2), 'Tapti': ('Tapti', 2), 'Sutlej': ('Sutlej', 1), 'Chenab': ('Chenab', 2), 'Jhelum': ('Jhelum', 2), 'Ravi': ('Ravi', 2), 'Beas': ('Beas', 3),
    'Chambal': ('Chambal', 2), 'Betwa': ('Betwa', 3), 'Son': ('Son', 2), 'Ghaghara': ('Ghaghara', 2), 'Gandak': ('Gandak', 3), 'Kosi': ('Kosi', 3), 'Gomti': ('Gomti', 3),
    'Tungabhadra': ('Tungabhadra', 2), 'Bhima': ('Bhima', 3), 'Penner': ('Penner', 3), 'Luni': ('Luni', 3), 'Meghna': ('Meghna', 2), 'Padma': ('Padma', 2), 'Jamuna': ('Jamuna', 2),
    'Helmand': ('Helmand', 2), 'Kabul': ('Kabul', 2), 'Amu Darya': ('Oxus', 1), 'Panj': ('Panj', 2), 'Syr Darya': ('Jaxartes', 2), 'Irrawaddy': ('Irrawaddy', 2), 'Ayeyarwady': ('Irrawaddy', 2), 'Salween': ('Salween', 3),
    'Godävari': ('Godavari', 1), 'Mahäna Nadï': ('Mahanadi', 1), 'Ghäghara': ('Ghaghara', 2), 'Amu  Darya': ('Oxus', 1), 'Syr  Darya': ('Jaxartes', 2),
    'Kolidam': ('Kaveri', 1), 'Mahaweli': ('Mahaweli', 3), 'Sapt': ('Kosi', 3), 'Tista': ('Tista', 3), 'Palar': ('Palar', 3), 'Brahmani': ('Brahmani', 3), 'Mahi': ('Mahi', 3),
    'Shiquan': ('Indus', 1), 'Damqogkanbab': ('Yarlung Tsangpo', 2), 'Banas': ('Banas', 3), 'Indravati': ('Indravati', 3), 'Pamir': ('Panj', 2),
    'Tarim': ('Tarim', 3), 'Wainganga': ('Wainganga', 3), 'Mahaweli Ganga': ('Mahaweli', 3), 'Harirud': ('Hari Rud', 3), 'Vaigai': ('Vaigai', 3), 'Sharda': ('Sharda', 3),
}
rivers = {}
names = set()
for f in load('ne_10m_rivers_lake_centerlines'):
    g = shape(f['geometry'])
    if not g.intersects(GEO): continue
    p = f['properties']; n = p.get('name_en') or p.get('name') or ''
    names.add((n, p.get('name'), p.get('scalerank')))
    k = KEEP.get(n) or KEEP.get(p.get('name') or '')
    if not k and (p.get('scalerank') or 9) > 6: continue
    lab, rank = k or ('', 3)
    rivers.setdefault((lab, rank), []).append(g)
riv = []
for (lab, rank), gs in sorted(rivers.items(), key=lambda t: t[0][1]):
    m = to_map(unary_union(gs)).intersection(FRAME)
    m = linemerge(m) if isinstance(m, MultiLineString) else m
    d = path(m.simplify(.25), 1, False)
    if d:
        L = max([m] if isinstance(m, LineString) else list(m.geoms), key=lambda l: l.length)
        riv.append({'n': lab, 'r': rank, 'd': d, **({'l': path(L.simplify(1.6), 1, False)} if lab and rank < 3 else {})})
grat = ''.join(path(LineString(list(zip(*proj.forward(np.full(60, lo), np.linspace(-2, 44, 60))))).intersection(FRAME).simplify(.1), 1, False) for lo in range(45, 116, 5)) + \
       ''.join(path(LineString(list(zip(*proj.forward(np.linspace(44, 114, 90), np.full(90, la))))).intersection(FRAME).simplify(.1), 1, False) for la in range(0, 46, 5))
trop = path(LineString(list(zip(*proj.forward(np.linspace(44, 114, 90), np.full(90, 23.44))))).intersection(FRAME).simplify(.1), 1, False)
json.dump({'w': proj.W, 'h': round(proj.H, 1), 'land': path(land_s), 'lakes': path(lakes_m), 'rivers': riv, 'graticule': grat, 'tropic': trop},
          open(f'{out}/base.json', 'w'), separators=(',', ':'))
print('base', os.path.getsize(f'{out}/base.json') // 1024, 'KB; rivers', len(riv), 'labelled', sorted({r['n'] for r in riv if r['n']}))

# ---- political extents
C = yaml.safe_load(open(f'{cfg}/polity-map.yaml')); Z = yaml.safe_load(open(f'{cfg}/editorial-zones.yaml'))
want = {}
for group in ('states', 'neighbours'):
    for r in C[group]: want.setdefault(r['clio'], []).append((group, r))
cache = '/tmp/clio/kept.pkl'
if os.path.exists(cache): feats = pickle.load(open(cache, 'rb'))
else:
    feats = [f for f in json.load(open(clio))['features'] if f['geometry'] and f['geometry']['coordinates'] and f['properties']['Type'] == 'POLITY']
    feats = [f for f in feats if shape(f['geometry']).intersects(GEO)]
    pickle.dump(feats, open(cache, 'wb'))
AREA = {}
for k, v in C.get('areas', {}).items():
    AREA[k] = box(*v['box'])
    if 'clio' in v: AREA[k] = unary_union([make_valid(shape(f['geometry'])) for f in feats if f['properties']['Name'] == v['clio'] and f['properties']['FromYear'] <= v['year'] <= f['properties']['ToYear']]).intersection(AREA[k])


def keep_areas(g, r):
    """Keep only, or leave out, the areas named in a rule. Slivers along a cut go; polygons that are not cut stay as they are."""
    if 'within' in r: g = g.intersection(unary_union([AREA[k] for k in r['within']])).normalize()
    for k in r.get('without', []):
        cut = lambda q: polys(q.difference(AREA[k]).buffer(-.03, join_style='mitre').buffer(.03, join_style='mitre')) if q.intersects(AREA[k]) else [q]
        g = MultiPolygon([c for q in polys(g) for c in cut(q)])
    return g


found = set(); recs = []
land_clip = land_m.buffer(1.2)
for f in feats:
    p = f['properties']
    for group, r in want.get(p['Name'], []):
        found.add(p['Name'])
        if 'year' not in r: a, b = max(p['FromYear'], r.get('from', -9999)), min(p['ToYear'], r.get('to', 1947))
        elif p['FromYear'] <= r['year'] <= p['ToYear']: a, b = r['from'], r['to']
        else: continue
        if a > b: continue
        g = to_map(densify(keep_areas(make_valid(shape(f['geometry'])).intersection(GEO), r)))
        g = make_valid(g).intersection(FRAME)
        g = make_valid(g.simplify(.45 if group == 'states' else .9))
        ps = [q for q in polys(g) if q.area > (.15 if r.get('small') else 1.2)]
        if not ps: continue
        mp = MultiPolygon(ps); big = max(ps, key=lambda q: q.area)
        c = polylabel(big, 1.0)
        # label room: how wide the shape is at the label point
        cut = LineString([(-50, c.y), (1050, c.y)]).intersection(big)
        wd = max((l.length for l in ([cut] if isinstance(cut, LineString) else getattr(cut, 'geoms', []))), default=0)
        recs.append({'e': r.get('entry', ''), 'n': r.get('name', p['Name']), 'a': a, 'b': b, 'k': r.get('as', 'neighbour') if group == 'states' else 'neighbour',
                     'd': path(mp), 'c': [round(c.x, 1), round(c.y, 1)], 'w': round(wd), 's': round(mp.area), 'note': r.get('note', '')})
for z in Z:
    g = Polygon(z['ring']); g = to_map(densify(g)).buffer(6).buffer(-6).buffer(-3).buffer(3)
    g = make_valid(g).intersection(land_clip).simplify(.4); c = polylabel(max(polys(g), key=lambda q: q.area), 1.0)
    recs.append({'e': z['entry'], 'n': z['name'], 'a': z['from'], 'b': z['to'], 'k': z['as'], 'd': path(g), 'c': [round(c.x, 1), round(c.y, 1)],
                 'w': round(g.bounds[2] - g.bounds[0]), 's': round(g.area), 'note': z['note'], 'own': 1})
# merge consecutive records whose shape is identical, then store notes once
recs.sort(key=lambda r: (r['e'], r['n'], r['k'], r['d'], r['a']))
m = []
for r in recs:
    if m and all(m[-1][k] == r[k] for k in 'enkd') and m[-1]['b'] + 1 >= r['a']: m[-1]['b'] = max(m[-1]['b'], r['b'])
    else: m.append(r)
notes = {}
for r in m:
    n = r.pop('note')
    if n and notes.setdefault(r['e'] + '|' + r['n'], n) != n: sys.exit(f"two different notes for {r['e']}, {r['n']}")
m.sort(key=lambda r: (r['k'] != 'neighbour', -r['s'], r['e'], r['n'], r['a']))
json.dump({'source': 'Cliopatria (Bennett et al. 2025), CC BY 4.0, simplified and selected; schematic cores by Bharat Chronicles', 'notes': notes, 'extents': m},
          open(f'{out}/extents.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('extents', len(m), os.path.getsize(f'{out}/extents.json') // 1024, 'KB; not found:', sorted(set(want) - found))
