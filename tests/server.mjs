// Serves the built site the way GitHub Pages does: under the base path, with byte ranges and a real 404 page.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [dir = 'dist', port = '4340', base = '/onemalachite-studios/'] = process.argv.slice(2);
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg',
  svg: 'image/svg+xml', mp4: 'video/mp4', mp3: 'audio/mpeg', woff2: 'font/woff2', xml: 'application/xml', txt: 'text/plain', ico: 'image/x-icon', vtt: 'text/vtt',
};

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(dir, url.startsWith(base) ? url.slice(base.length) : '404.html');
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const found = url.startsWith(base) && fs.existsSync(file);
    if (!found) file = path.join(dir, '404.html');
    const { size } = fs.statSync(file);
    const head = { 'content-type': types[path.extname(file).slice(1)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' };
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '');
    if (range && found) {
      const from = Number(range[1]);
      const to = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
      res.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${size}`, 'content-length': to - from + 1 });
      fs.createReadStream(file, { start: from, end: to }).pipe(res);
    } else {
      res.writeHead(found ? 200 : 404, { ...head, 'content-length': size });
      fs.createReadStream(file).pipe(res);
    }
  })
  .listen(Number(port), () => console.log(`Serving ${dir} at http://localhost:${port}${base}`));
