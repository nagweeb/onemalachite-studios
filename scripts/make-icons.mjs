// Generates the favicon set, the nav emblem and the Open Graph card from the official artwork.
// Run with `npm run icons`; outputs are committed, so the build doesn't depend on this script.
//
// Sources :
//   src/assets/media/malachite-logo.png       – the Malachite logo from onemalachite.com
//   src/assets/film/wide-last.png             – the finished picture of the opening film, for the social card
import sharp from 'sharp';
import { writeFile, readFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const p = (rel) => new URL(rel, root).pathname.replace(/^\/([A-Za-z]:)/, '$1');

const LOGO = p('src/assets/media/malachite-logo.png');
const OUT = p('public/');
await mkdir(OUT, { recursive: true });

// The gem cabochon (with its gold bezel) inside the 1536x1024 logo.
const GEM = { cx: 762, cy: 330, rx: 152, ry: 244 };

/** The official gem cut out on transparency, as a square PNG buffer of `size` px. */
async function gem(size, pad = 0.06) {
  const box = { left: GEM.cx - GEM.rx, top: GEM.cy - GEM.ry, width: GEM.rx * 2, height: GEM.ry * 2 };
  const mask = Buffer.from(
    `<svg width="${box.width}" height="${box.height}"><ellipse cx="${GEM.rx}" cy="${GEM.ry}" rx="${GEM.rx - 1}" ry="${GEM.ry - 1}" fill="#fff"/></svg>`,
  );
  const cut = await sharp(LOGO).extract(box).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const inner = Math.round(size * (1 - pad * 2));
  const scaled = await sharp(cut).resize({ height: inner, width: inner, fit: 'inside' }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: scaled, gravity: 'center' }])
    .png()
    .toBuffer();
}

/** Gem on the obsidian tile, for home-screen icons (iOS ignores transparency). */
async function tile(size) {
  const g = await gem(Math.round(size * 0.78), 0);
  const bg = Buffer.from(
    `<svg width="${size}" height="${size}"><defs><radialGradient id="r" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#0d2a20"/><stop offset="1" stop-color="#070908"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/></svg>`,
  );
  return sharp(bg).composite([{ input: g, gravity: 'center' }]).png().toBuffer();
}

// Small sizes come from the vector mark: the photo gem turns to mush below ~48px.
const svgMark = await readFile(p('public/favicon.svg'));
const fromSvg = (s) => sharp(svgMark, { density: 384 }).resize(s, s).png().toBuffer();

const png16 = await fromSvg(16);
const png32 = await fromSvg(32);
const png48 = await fromSvg(48);
await writeFile(OUT + 'favicon-16x16.png', png16);
await writeFile(OUT + 'favicon-32x32.png', png32);

// favicon.ico holding PNG-encoded 16, 32 and 48 px images.
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = 6 + dir.length;
  images.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...images.map((x) => x.data)]);
}
await writeFile(OUT + 'favicon.ico', ico([{ size: 16, data: png16 }, { size: 32, data: png32 }, { size: 48, data: png48 }]));

await writeFile(OUT + 'apple-touch-icon.png', await tile(180));
await writeFile(OUT + 'android-chrome-192x192.png', await tile(192));
await writeFile(OUT + 'android-chrome-512x512.png', await tile(512));

// Nav / footer emblem: the official gem on transparency (2x for retina).
await sharp(await gem(192, 0.02)).webp({ quality: 90 }).toFile(p('src/assets/media/gem-emblem.webp'));

// Open Graph card, 1200x630: the last picture of the opening film, cropped around the name.
await sharp(p('src/assets/film/wide-last.png'))
  .extract({ left: 304, top: 24, width: 1632, height: 857 })
  .resize(1200, 630)
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(OUT + 'og-image.jpg');

console.log('icons + og image written');
