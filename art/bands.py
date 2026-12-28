"""Natural malachite, close up: growth bands around several centres, drawn from distance fields.
Usage: python art/bands.py <out.jpg>   (numpy, scipy, Pillow)"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

W, H, Q = 2000, 1500, 2
w, h = W * Q // 2, H * Q // 2
rng = np.random.default_rng(29)
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)


def noise(scale, seed):
    g = np.random.default_rng(seed).standard_normal((h // 8 + 2, w // 8 + 2)).astype(np.float32)
    g = gaussian_filter(g, scale / 8, mode='wrap')
    g /= g.std()
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))


# A slow warp so the rings drift, then a finer one so no line is ruled
px = xx + noise(190, 1) * 58 + noise(60, 2) * 11 + noise(20, 7) * 1.6
py = yy + noise(190, 3) * 58 + noise(60, 4) * 11 + noise(20, 8) * 1.6

# Growth centres (x, y, head start, stretch): each point belongs to the bud that reaches it first
buds = [(1330, 560, 300, 1.0), (690, 1180, 120, 0.86), (1830, 1180, 150, 1.12), (420, 330, 90, 1.05),
        (1080, 1440, 30, 0.9), (1880, 160, 60, 1.0), (980, 60, 10, 1.1)]
d = np.stack([np.hypot((px - x) * s, (py - y) / s) - r for x, y, r, s in buds])
o = np.sort(d, axis=0)
t, seam = o[0], o[1] - o[0]
who = d.argmin(0)

# One sequence of bands, as if every bud grew through the same seasons
n = 1600
seq = np.zeros(n, np.float32)
i = 0
while i < n:
    k = int(rng.choice([4, 6, 9, 14, 22, 36], p=[.2, .24, .22, .18, .11, .05]))
    seq[i:i + k] = rng.beta(1.5, 1.6)
    i += k
seq = gaussian_filter(seq, 1.1)
fine = gaussian_filter(rng.standard_normal(n).astype(np.float32), 0.8)
u = np.clip(t + 420, 0, n - 1.01)
at = lambda a: a[u.astype(int)] * (1 - u % 1) + a[u.astype(int) + 1] * (u % 1)
v = at(seq) + at(fine) * 0.07

# Fibres run across the bands, away from each centre
ang = np.zeros_like(t)
for j, (x, y, r, s) in enumerate(buds):
    m = who == j
    ang[m] = np.arctan2(py[m] - y, px[m] - x)
fib = np.random.default_rng(5).standard_normal(4096).astype(np.float32)
fib = gaussian_filter(fib, 1.2, mode='wrap')
v += fib[((ang + np.pi) / (2 * np.pi) * 4095).astype(int)] * 0.045
v += noise(120, 9) * 0.05

stops = np.array([0, .18, .38, .58, .78, 1.0])
cols = np.array([[3, 22, 16], [5, 48, 34], [11, 86, 60], [26, 130, 92], [70, 176, 132], [150, 214, 178]], np.float32)
v = np.clip(v * 0.9 + 0.02, 0, 1)
rgb = np.dstack([np.interp(v, stops, cols[:, c]) for c in range(3)]).astype(np.float32)

# Where two buds meet the stone darkens, and a little copper shows in the seam
s = np.exp(-(seam / 9) ** 2)[..., None]
rgb = rgb * (1 - 0.85 * s)
cu = (np.exp(-(seam / 3.2) ** 2) * np.clip(noise(45, 11) - 0.1, 0, 1.4))[..., None]
rgb += np.float32([188, 104, 58]) * cu * 0.75

# Polished face under one soft light from the upper right
relief = gaussian_filter(v, 2.2)
gy, gx = np.gradient(relief)
light = np.clip(0.9 + (gx * -0.75 + gy * 0.65) * 5, 0.6, 1.35)
fall = 0.42 + 0.78 * np.exp(-(((xx - 1380) / 980) ** 2 + ((yy - 560) / 760) ** 2))
rgb *= (light * fall)[..., None]
rgb += np.random.default_rng(6).normal(0, 2.0, rgb.shape[:2])[..., None]
Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).save(sys.argv[1], quality=90)
