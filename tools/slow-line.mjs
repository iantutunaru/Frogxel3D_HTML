// Serves a folder over a simulated line: every response waits LAT ms, then all bytes of all responses share one
// RATE bit/s budget (a single line, not per connection). Text files are gzipped as GitHub Pages does. Unlike
// Chrome's own network throttle, it slows down speculative prefetches too, so tools/click-trial.mjs measures them
// fairly. Checked with curl: I42 (330 kB gzipped) arrives in 1.81 s at 1.6 Mbit/s and 150 ms (1.80 s in theory).
//
//   node tools/site.mjs && node tools/slow-line.mjs _site 8140 1.6 150   # the slow line of the 2026-12-01 report
//   node tools/slow-line.mjs _site 8141 30 20                            # a fast line
//   LOG=1 node tools/slow-line.mjs ...                                   # print each response (prefetches marked)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const [dir, port, rateM = '1.6', lat = '150'] = process.argv.slice(2);
const BPS = (parseFloat(rateM) * 1e6) / 8, LAT = +lat, CHUNK = 4096;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tokens = 0, last = Date.now();
const BURST = Math.max(CHUNK, BPS * 0.02); // at most 20 ms of line time saved up
function refill() { const now = Date.now(); tokens = Math.min(BURST, tokens + ((now - last) / 1000) * BPS); last = now; }
http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(path.resolve(dir), p);
  if (!f.startsWith(path.resolve(dir)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const ext = path.extname(f), type = types[ext] || 'application/octet-stream';
  let body = fs.readFileSync(f);
  const gz = /^text|svg|json|manifest/.test(type);
  if (gz) body = zlib.gzipSync(body);
  const t0 = Date.now();
  await sleep(LAT);
  res.writeHead(200, { 'content-type': type, 'content-length': body.length, 'cache-control': 'max-age=600', ...(gz ? { 'content-encoding': 'gzip' } : {}) });
  // Token bucket shared by all responses: tokens accrue at BPS from real time, so a coarse timer (about 15 ms on
  // Windows) sends a bigger piece when it wakes late, instead of slowing the line down.
  for (let i = 0; i < body.length;) {
    refill();
    if (tokens < 1) { await sleep(2); continue; }
    const n = Math.min(Math.floor(tokens), body.length - i, 65536);
    tokens -= n; res.write(body.subarray(i, i + n)); i += n;
  }
  res.end();
  if (process.env.LOG) console.log(`${req.headers['sec-purpose'] || '-'} ${p} ${body.length}B ${Date.now() - t0}ms`);
}).listen(+port, () => console.log(`slow line on :${port}, ${rateM} Mbit/s, ${LAT} ms`));
