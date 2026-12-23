"""Shared map projection for every Bharat Chronicles base map.

Lambert conformal conic, standard parallels 12N and 32N, origin 22N 79E, on a sphere.
World units run 0..1000 across the frame (1 unit = 4.3 km). Keep in step with src/lib/projection.ts.
"""
import math
import numpy as np

R = 6371.0
LAT0, LON0, SP1, SP2 = map(math.radians, (22.0, 79.0, 12.0, 32.0))
XMIN, XMAX, YMIN, YMAX = -2150.0, 2150.0, -2030.0, 2120.0  # km
SCALE = 1000.0 / (XMAX - XMIN)
W, H = 1000.0, (YMAX - YMIN) * SCALE

_n = math.log(math.cos(SP1) / math.cos(SP2)) / math.log(
    math.tan(math.pi / 4 + SP2 / 2) / math.tan(math.pi / 4 + SP1 / 2))
_F = math.cos(SP1) * math.tan(math.pi / 4 + SP1 / 2) ** _n / _n
_rho0 = R * _F / math.tan(math.pi / 4 + LAT0 / 2) ** _n


def forward(lon, lat):
    lon = np.radians(np.asarray(lon, float))
    lat = np.radians(np.clip(np.asarray(lat, float), -80, 89))
    rho = R * _F / np.tan(math.pi / 4 + lat / 2) ** _n
    th = _n * (lon - LON0)
    x = rho * np.sin(th)
    y = _rho0 - rho * np.cos(th)
    return (x - XMIN) * SCALE, (YMAX - y) * SCALE


def inverse(u, v):
    x = np.asarray(u, float) / SCALE + XMIN
    y = YMAX - np.asarray(v, float) / SCALE
    rho = np.sqrt(x ** 2 + (_rho0 - y) ** 2)
    th = np.arctan2(x, _rho0 - y)
    lat = 2 * np.arctan((R * _F / rho) ** (1 / _n)) - math.pi / 2
    return np.degrees(th / _n + LON0), np.degrees(lat)
