"""Light for the opening film's landscape: python scripts/warm-film.py <wide|mid> <out folder> [frame frame ...]

A 2D pass over the rendered frames in art/out/film, so nothing is rendered again. It only adds light at the sides:
Henry's sunset and castle on the left, his moon and ruin on the right, a thin mist over the horizon and a few specks of
mineral dust. The stone, the letters and the middle of the picture are left as they were.
Everything that moves repeats every 240 frames, the length of the loop (frames 270 to 509), so the loop has no seam.
"""
import os, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np

cv2.setNumThreads(1)
kind, out, *only = sys.argv[1:]
src = f'art/out/film/{kind}'
os.makedirs(out, exist_ok=True)
H, W = cv2.imread(f'{src}/000.png').shape[:2]
# Where the sides end and where the horizon is, as parts of the picture
L, R, HOR = {'wide': (.27, .71, .40), 'mid': (.17, .83, .40)}[kind]
y, x = np.mgrid[0:H, 0:W].astype(np.float32); x /= W; y /= H
step = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
left, right = 1 - step(L - .11, L, x), step(R, R + .09, x)
sky = 1 - step(HOR + .02, HOR + .14, y)
# Blue, green, red. The gold goes only to what is already warm (see one()), so the green haze stays green
gain = 1 + (left * sky)[..., None] * np.float32([.8, 1.0, .9]) + (right * sky)[..., None] * np.float32([.75, .95, .85])

rng = np.random.default_rng(7)
def cloud(seed):
    r = np.random.default_rng(seed); n = np.zeros((H // 4, W // 4), np.float32)
    for k, a in ((5, 1.), (10, .55), (20, .3)):
        n += a * cv2.resize(r.standard_normal((max(2, k), k * 2)).astype(np.float32), (W // 4, H // 4), interpolation=cv2.INTER_CUBIC)
    return cv2.resize(np.clip(n * .28 + .5, 0, 1), (W, H), interpolation=cv2.INTER_LINEAR)
A, B = cloud(3), cloud(11)
band = np.exp(-((y - HOR - .015) / .07) ** 2) * np.clip(left + right, 0, 1)
tint = left[..., None] * np.float32([17, 26, 25]) + right[..., None] * np.float32([21, 28, 21])

N = 26 if kind == 'wide' else 14
motes = [dict(x=(rng.uniform(.03, L) if i % 2 else rng.uniform(R, .97)), y=rng.uniform(.10, .56), at=rng.uniform(), r=rng.uniform(.9, 2.1) * W / 2240 * (1 if kind == 'wide' else 1.7),
              dx=rng.uniform(-.012, .012), dy=-rng.uniform(.02, .06), a=rng.uniform(.25, .6), gold=i % 3 != 0) for i in range(N)]

def one(f):
    im = cv2.imread(f'{src}/{f:03d}.png').astype(np.float32)
    p = ((f - 270) % 240) / 240; c = 2 * np.pi * p; come = min(1, f / 70)
    mist = float(step(60, 150, np.float32(f)))  # after the landscape has come into view
    fog = np.clip(.5 + (A - .5) * np.cos(c) + (B - .5) * np.sin(c), 0, 1)
    add = tint * (band * fog * mist)[..., None]
    for m in motes:
        t = (p + m['at']) % 1; a = m['a'] * np.sin(np.pi * t) ** 2 * come
        px, py = (m['x'] + m['dx'] * t) * W, (m['y'] + m['dy'] * t) * H; q = int(m['r'] * 4) + 2; ix, iy = int(px), int(py)
        y0, y1, x0, x1 = max(0, iy - q), min(H, iy + q), max(0, ix - q), min(W, ix + q)
        if y1 <= y0 or x1 <= x0: continue
        gy, gx = np.mgrid[y0:y1, x0:x1]
        add[y0:y1, x0:x1] += (a * np.exp(-((gx - px) ** 2 + (gy - py) ** 2) / (2 * m['r'] ** 2)))[..., None] * np.float32([95, 165, 205] if m['gold'] else [130, 190, 95])
    warm = np.clip((im[..., 2] - im[..., 1] * .92) / 12, 0, 1) * left * sky
    v = im * (gain + warm[..., None] * np.float32([-.2, .05, .7]))
    v = np.where(v > 150, 150 + (v - 150) * .5, v) * (gain > 1.001) + im * (gain <= 1.001)  # a soft ceiling for the brightest cloud
    noise = np.random.default_rng(f).uniform(-.5, .5, (H, W, 1)).astype(np.float32)        # hides steps in the dark
    cv2.imwrite(f'{out}/{f:03d}.png', np.clip(v + add + noise * (gain.max(-1, keepdims=True) > 1.001), 0, 255).round().astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])

frames = [int(f) for f in only] or range(510)
with ThreadPoolExecutor(4) as ex: list(ex.map(one, frames))
print(kind, len(list(frames)), 'frames')
