"""Render the shaded-relief base from open elevation tiles.

usage: python build_relief.py <dir of terrarium z7 tiles> <output dir>
Output is an opaque grey WebP that the page multiplies over its own land and sea colours, so one file
serves both light and dark themes. height-640.png holds the heights for the 3D model.
"""
import glob, math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
import proj

src, out = sys.argv[1:3]
Z = 7
tiles = {tuple(map(int, os.path.basename(p)[:-4].split('_')[1:])): p for p in glob.glob(f'{src}/{Z}_*.png')}
xs = sorted({k[0] for k in tiles}); ys = sorted({k[1] for k in tiles})
dem = np.zeros((len(ys) * 256, len(xs) * 256), np.float32)
for (x, y), p in tiles.items():
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
    dem[(y - ys[0]) * 256:(y - ys[0] + 1) * 256, (x - xs[0]) * 256:(x - xs[0] + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

PW = 2600; PH = round(PW * proj.H / proj.W)
u, v = np.meshgrid((np.arange(PW) + .5) * proj.W / PW, (np.arange(PH) + .5) * proj.H / PH)
lon, lat = proj.inverse(u, v)
n = 2 ** Z * 256
px = (lon + 180) / 360 * n - xs[0] * 256 - .5
r = np.radians(lat)
py = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n - ys[0] * 256 - .5
z = map_coordinates(dem, [py, px], order=1, mode='nearest').astype(np.float32)
km = 1 / proj.SCALE * proj.W / PW

land = np.maximum(z, 0)
def shade(h, sigma, ex, az, alt=42):
    g = gaussian_filter(h, sigma)
    dy, dx = np.gradient(g, km * 1000)
    dx *= ex; dy *= ex
    a, e = math.radians(az), math.radians(alt)
    nrm = np.sqrt(dx ** 2 + dy ** 2 + 1)
    return (-dx * math.sin(a) * math.cos(e) + dy * math.cos(a) * math.cos(e) + math.sin(e)) / nrm - math.sin(e)
s = .50 * shade(land, 1.0, 9, 315) + .22 * shade(land, 1.0, 9, 270) + .55 * shade(land, 5, 22, 320)
s = np.tanh(s * 1.5)
dark = np.clip(-s, 0, 1) ** .9 * .62
lite = np.clip(s, 0, 1) ** .9 * .50
# altitude tone: high plateaus sit slightly deeper so the Himalayan front reads at a glance
tone = np.clip(gaussian_filter(land, 3) / 5200, 0, 1) ** .8 * .13
sea = z < 0
depth = np.clip(-gaussian_filter(np.minimum(z, 0), 2.5), 0, 5000)
sea_a = .05 + .10 * np.clip(depth / 200, 0, 1) ** .5 + .20 * (depth / 5000) ** .7
a_dark = np.where(sea, sea_a * .8, 1 - (1 - dark) * (1 - tone))
use_light = (~sea) & (lite > dark)
L = np.where(use_light, 255, 0).astype(np.uint8)
A = np.where(use_light, np.clip(lite - tone * .5, 0, 1), a_dark)
im = Image.fromarray(np.dstack([L, (A * 255).astype(np.uint8)]), 'LA').convert('RGBA')
flat = Image.new('RGBA', im.size, 'white'); flat.alpha_composite(im.convert('RGBA')); flat = flat.convert('L').convert('RGB')
flat.save(f'{out}/relief-2600.webp', quality=45, method=6)
flat.resize((1200, round(1200 * PH / PW)), Image.LANCZOS).save(f'{out}/relief-1200.webp', quality=60, method=6)
# height field for the 3D view: square-root encoded, sea level = 40
hs = 640
hz = np.asarray(Image.fromarray(gaussian_filter(z, 2.0)).resize((hs, round(hs * PH / PW)), Image.BILINEAR))
enc = np.where(hz >= 0, 40 + np.sqrt(np.clip(hz, 0, 8800) / 8800) * 215, 40 - np.sqrt(np.clip(-hz, 0, 6000) / 6000) * 40)
Image.fromarray(np.clip(enc, 0, 255).astype(np.uint8), 'L').save(f'{out}/height-640.png')
print('relief', PW, PH, 'units', proj.W, round(proj.H, 1), 'km/px', round(km, 2))
