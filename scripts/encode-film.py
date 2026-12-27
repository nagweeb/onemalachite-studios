"""Rendered frames to what the home page plays: python scripts/encode-film.py art/out/film [test] [wide|mid]
   The folder holds wide/ and mid/, made by art/film.py. Each is the opening (frames 0 to 269) and a loop of the finished picture
   (270 to 509) that joins it without a seam. Written in two sizes, in H.264 for every device and AV1 where it decodes in hardware,
   plus the first and last picture as stills. Needs Pillow, numpy and imageio-ffmpeg."""
import os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import imageio_ffmpeg
src = sys.argv[1]; test = 'test' in sys.argv
FF = imageio_ffmpeg.get_ffmpeg_exe(); OUT = 'public/film'
for d in (OUT, 'src/assets/film'): os.makedirs(d, exist_ok=True)
LAST, LOOP = 269, 240
sizes = {'wide': {'l': (2240, 960), 's': (1494, 640)}, 'mid': {'l': (1080, 1188), 's': (720, 792)}}
kinds = [k for k in sizes if k in sys.argv] or list(sizes)
# The picture's own black is lifted to sit just under the page background (#0d1513).
FLOOR = (9, 15, 13); LOW = (3, 5, 4)
grade = 'lutrgb=' + ':'.join(f"{c}='clip((val-{l})*{255 - f}/{255 - l}+{f},{f},255)'" for c, f, l in zip('rgb', FLOOR, LOW))
def film(job):
    kind, part, size, codec = job; w, h = sizes[kind][size]; name = f'{OUT}/{kind}-{part}-{size}-{codec}.mp4'
    first, count = (0, LAST + 1) if part == 'film' else (LAST + 1, LOOP)
    # A trace of grain keeps the dark gradients from banding.
    look = ['-vf', f'{grade},scale={w}:{h}:flags=lanczos:out_color_matrix=bt709:out_range=tv,noise=c0s=2:c0f=t,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
    how = {'h264': ['-c:v', 'libx264', '-preset', 'veryfast' if test else 'slow', '-crf', '21' if size == 'l' else '22', '-aq-mode', '3', '-maxrate', '6M', '-bufsize', '9M', '-g', '60'],
           'av1': ['-c:v', 'libaom-av1', '-crf', '30', '-b:v', '0', '-cpu-used', '5', '-row-mt', '1', '-tiles', '2x1', '-g', '90']}[codec]
    subprocess.run([FF, '-y', '-loglevel', 'error', '-framerate', '30', '-start_number', str(first), '-i', f'{src}/{kind}/%03d.png', '-frames:v', str(count), *look, *how, '-an', '-movflags', '+faststart', name], check=True)
    return name, os.path.getsize(name)
f, l = np.array(FLOOR, np.float32), np.array(LOW, np.float32)
def still(kind, frame, name):
    a = np.asarray(Image.open(f'{src}/{kind}/{frame:03d}.png').convert('RGB'), np.float32)
    Image.fromarray(np.clip(np.maximum(a - l, 0) * (255 - f) / (255 - l) + f, 0, 255).astype(np.uint8)).save(f'src/assets/film/{kind}-{name}.png')
for kind in kinds: still(kind, 0, 'first'); still(kind, LAST, 'last')
with ThreadPoolExecutor(3) as pool:
    for name, size in pool.map(film, [(k, p, s, c) for k in kinds for p in ('film', 'loop') for s in ('l', 's') for c in (['h264'] if test else ['h264', 'av1'])]): print(name, round(size / 1024), 'KB')
