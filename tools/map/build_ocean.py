"""Base map for the Indian Ocean trade pages: 25-122E, 12S-44N, plate carree with true scale at 20 degrees.
usage: python build_ocean.py <terrarium z5 tiles> <natural-earth dir> <output dir>"""
import glob, json, math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
import shapely
from shapely.geometry import shape, box, MultiPolygon
from shapely.ops import unary_union
from shapely.validation import make_valid
src, ne, out = sys.argv[1:4]
LON0, LON1, LAT0, LAT1 = 25, 122, -12, 44
K = math.cos(math.radians(20)); W = 1000.0; S = W / ((LON1 - LON0) * K); H = (LAT1 - LAT0) * S
Z = 5
T = {tuple(map(int, os.path.basename(p)[:-4].split('_')[1:])): p for p in glob.glob(f'{src}/{Z}_*.png')}
xs = sorted({k[0] for k in T}); ys = sorted({k[1] for k in T})
dem = np.zeros((len(ys) * 256, len(xs) * 256), np.float32)
for (x, y), p in T.items():
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
    dem[(y - ys[0]) * 256:(y - ys[0] + 1) * 256, (x - xs[0]) * 256:(x - xs[0] + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
PW = 1800; PH = round(PW * H / W)
u, v = np.meshgrid((np.arange(PW) + .5) / PW, (np.arange(PH) + .5) / PH)
lon = LON0 + u * (LON1 - LON0); lat = LAT1 - v * (LAT1 - LAT0)
n = 2 ** Z * 256; r = np.radians(lat)
z = map_coordinates(dem, [(1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n - ys[0] * 256 - .5, (lon + 180) / 360 * n - xs[0] * 256 - .5], order=1, mode='nearest')
land = np.maximum(z, 0); m = (LAT1 - LAT0) * 111000 / PH
def shade(h, s, ex):
    dy, dx = np.gradient(gaussian_filter(h, s), m); dx = dx * ex; dy = dy * ex; a, e = math.radians(315), math.radians(42)
    return (-dx * math.sin(a) * math.cos(e) + dy * math.cos(a) * math.cos(e) + math.sin(e)) / np.sqrt(dx ** 2 + dy ** 2 + 1) - math.sin(e)
s = np.tanh(1.5 * (.7 * shade(land, .9, 22) + .5 * shade(land, 3.5, 45)))
dark = np.clip(-s, 0, 1) * .55; lite = np.clip(s, 0, 1) * .45; sea = z < 0
dep = np.clip(-gaussian_filter(np.minimum(z, 0), 2), 0, 6000)
A = np.where(sea, .04 + .09 * np.clip(dep / 200, 0, 1) ** .5 + .15 * (dep / 6000) ** .7, np.where(lite > dark, lite, dark))
L = np.where(~sea & (lite > dark), 255, 0).astype(np.uint8)
Image.fromarray(np.dstack([L, (A * 255).astype(np.uint8)]), 'LA').convert('RGBA').save(f'{out}/ocean-1800.webp', quality=30, alpha_quality=25, method=6)
G = box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)
from build_paths import path, polys
g = unary_union([make_valid(shape(f['geometry'])).intersection(G) for f in json.load(open(f'{ne}/ne_50m_land.json'))['features']])
g = shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON0) * K * S, (LAT1 - c[:, 1]) * S])).simplify(.25)
g = MultiPolygon([p for p in polys(g) if p.area > .6])
json.dump({'w': W, 'h': round(H, 1), 'lon0': LON0, 'lat1': LAT1, 'kx': K * S, 'ky': S, 'land': path(g)}, open(f'{out}/ocean.json', 'w'), separators=(',', ':'))
print(PW, PH, round(H, 1), os.path.getsize(f'{out}/ocean-1800.webp') // 1024, 'KB', os.path.getsize(f'{out}/ocean.json') // 1024, 'KB')
