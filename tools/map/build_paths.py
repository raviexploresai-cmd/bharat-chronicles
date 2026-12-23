"""SVG path helpers shared by the map builders."""
from shapely.geometry import Polygon, MultiPolygon, LineString, GeometryCollection


def polys(g):
    if g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    if isinstance(g, (MultiPolygon, GeometryCollection)): return [p for q in g.geoms for p in polys(q)]
    return []


def path(g, nd=1, close=True):
    def ring(cs):
        q = [(round(x, nd), round(y, nd)) for x, y in cs]
        s, px, py = [], None, None
        for x, y in q:
            if (x, y) == (px, py): continue
            s.append((x, y)); px, py = x, y
        if len(s) < (4 if close else 2): return ''
        if close and s[0] == s[-1]: s = s[:-1]
        d = 'M' + f(s[0][0]) + ' ' + f(s[0][1]) + 'l'
        for (a, b), (c, e) in zip(s, s[1:]): d += f(round(c - a, nd)) + ' ' + f(round(e - b, nd)) + ' '
        return d.strip() + ('z' if close else '')
    def f(v): return ('%.*f' % (nd, v)).rstrip('0').rstrip('.') or '0'
    if close: return ''.join(ring(p.exterior.coords) + ''.join(ring(i.coords) for i in p.interiors) for p in polys(g))
    ls = [g] if isinstance(g, LineString) else list(getattr(g, 'geoms', []))
    return ''.join(ring(l.coords) for l in ls if isinstance(l, LineString))
