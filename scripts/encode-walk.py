"""Encodes the walk to the sanctuary doors for the home page (src/scripts/walk.ts).

usage: python scripts/encode-walk.py <folder with 0000.png ...> <ffmpeg> [wide-l wide-s tall]
Many key frames and no B-frames, so a browser can show any moment of the shot at once while someone scrolls.
"""
import subprocess, sys, os

frames, ff = sys.argv[1], sys.argv[2]
sizes = {
    'wide-l': ('scale=1920:1080', 25),
    'wide-s': ('scale=1280:720:flags=lanczos', 24),
    'tall': ('crop=864:1080,scale=768:960:flags=lanczos', 25),
}
os.makedirs('public/walk', exist_ok=True)
for name in sys.argv[3:] or sizes:
    size, crf = sizes[name]
    out = f'public/walk/{name}.mp4'
    subprocess.run([
        ff, '-v', 'error', '-y', '-framerate', '60', '-i', f'{frames}/%04d.png',
        '-vf', f'{size},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-g', '6', '-keyint_min', '6', '-sc_threshold', '0', '-bf', '0', '-refs', '2',
        '-threads', '4', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-movflags', '+faststart', '-an', out], check=True)
    print(name, round(os.path.getsize(out) / 1e6, 2), 'MB')
