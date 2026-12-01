// Draws the README's chart of cost per chat (docs/media/cost-per-chat-light.svg and -dark.svg) from
// docs/media/cost-per-chat.csv: one bar per Claude Code chat, oldest first, in three eras (2D builds, 3D builds,
// after the workflow overhaul of 13 Oct 2026), each with its median as a line.
//
//   node tools/cost-chart.mjs                # draw from the CSV
//   node tools/cost-chart.mjs usage.txt      # first rewrite the CSV from a saved `node tools/usage.mjs` report
//
// The CSV holds date, chat id and $ for the chats from 24 Sep to 21 Oct 2026 (the prototype's build time). The
// usage report needs the chat logs on the PC that ran the chats, so the CSV is what the repo keeps.

import fs from 'node:fs';

const CSV = 'docs/media/cost-per-chat.csv';
const FROM = '2026-09-24', TO = '2026-10-21';
const ERAS = [
  { name: '2D builds', dates: '24 Sep to 4 Oct', to: '2026-10-04' },
  { name: '3D builds', dates: '5 to 12 Oct', to: '2026-10-12' },
  { name: 'After the overhaul', dates: '13 to 21 Oct', to: TO },
];
const THEMES = {
  light: { surface: '#fcfcfb', ink: '#0b0b0b', ink2: '#52514e', muted: '#898781', grid: '#e1e0d9', axis: '#c3c2b7', bar: '#2a78d6' },
  dark: { surface: '#1a1a19', ink: '#f0efec', ink2: '#c3c2b7', muted: '#898781', grid: '#2c2c2a', axis: '#383835', bar: '#3987e5' },
};

const report = process.argv[2];
if (report) {
  const rows = fs.readFileSync(report, 'utf8').split(/\r?\n/).map(l => l.trim().split(/\s+/))
    .filter(p => /^\d{4}-\d\d-\d\d$/.test(p[0]) && p[0] >= FROM && p[0] <= TO);
  fs.writeFileSync(CSV, 'date,chat,usd\n' + rows.map(p => `${p[0]},${p[1]},${(+p[3]).toFixed(2)}`).join('\n') + '\n');
  console.log(`${CSV}: ${rows.length} chats`);
}

const chats = fs.readFileSync(CSV, 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(','))
  .map(([date, id, usd]) => ({ date, id, usd: +usd }));
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
let start = 0;
for (const e of ERAS) {
  e.from = start;
  e.n = chats.filter(c => c.date <= e.to).length - start;
  e.median = median(chats.slice(start, start + e.n).map(c => c.usd));
  start += e.n;
}
const total = chats.reduce((s, c) => s + c.usd, 0);

const W = 860, H = 400, L = 48, R = 16, TOP = 112, BOTTOM = 344;   // plot box
const YMAX = 50, slot = (W - L - R) / chats.length, barW = 4.5;
const x = i => L + i * slot, y = v => BOTTOM - (BOTTOM - TOP) * v / YMAX;
const f = n => n.toFixed(1).replace(/\.0$/, '');
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

for (const [mode, c] of Object.entries(THEMES)) {
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" font-family='${FONT}'>`);
  o.push(`<title>Cost per chat, ${chats.length} chats in order</title>`);
  o.push(`<desc>${ERAS.map(e => `${e.name}, ${e.dates}: ${e.n} chats, median $${e.median.toFixed(2)}`).join('. ')}.</desc>`);
  o.push(`<rect width="${W}" height="${H}" rx="8" fill="${c.surface}"/>`);
  o.push(`<text x="${L}" y="30" font-size="16" font-weight="600" fill="${c.ink}">Cost per chat, in the order the chats were held</text>`);
  o.push(`<text x="${L}" y="50" font-size="12.5" fill="${c.ink2}">${chats.length} Claude Code chats, 24 Sep to 21 Oct 2026, $${Math.round(total).toLocaleString('en-US')} in total at API prices. One bar is one chat.</text>`);
  for (let v = 0; v <= YMAX; v += 10) {
    o.push(`<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? c.grid : c.axis}" stroke-width="1"/>`);
    o.push(`<text x="${L - 8}" y="${y(v) + 4}" font-size="12" text-anchor="end" fill="${c.muted}">$${v}</text>`);
  }
  chats.forEach((ch, i) => {
    const bx = x(i) + (slot - barW) / 2, top = y(ch.usd), h = BOTTOM - top, r = Math.min(2, h);
    o.push(`<path d="M${f(bx)} ${BOTTOM}V${f(top + r)}q0 ${-r} ${r} ${-r}h${f(barW - 2 * r)}q${r} 0 ${r} ${r}V${BOTTOM}z" fill="${c.bar}"/>`);
  });
  ERAS.forEach((e, k) => {
    const x0 = x(e.from), x1 = x(e.from + e.n), my = y(e.median);
    if (k) o.push(`<line x1="${f(x0)}" x2="${f(x0)}" y1="${TOP - 44}" y2="${BOTTOM}" stroke="${c.axis}" stroke-width="1" stroke-dasharray="3 3"/>`);
    o.push(`<text x="${f(x0 + 6)}" y="${TOP - 30}" font-size="13" font-weight="600" fill="${c.ink}">${e.name}</text>`);
    o.push(`<text x="${f(x0 + 6)}" y="${TOP - 14}" font-size="12" fill="${c.ink2}">${e.dates} · ${e.n} chats · median $${e.median.toFixed(2)}</text>`);
    o.push(`<line x1="${f(x0 + 3)}" x2="${f(x1 - 3)}" y1="${f(my)}" y2="${f(my)}" stroke="${c.surface}" stroke-width="5"/>`);
    o.push(`<line x1="${f(x0 + 3)}" x2="${f(x1 - 3)}" y1="${f(my)}" y2="${f(my)}" stroke="${c.ink}" stroke-width="2"/>`);
  });
  o.push(`<text x="${L}" y="${BOTTOM + 22}" font-size="12" fill="${c.muted}">Oldest chat on the left. The black line in each part is its median.</text>`.replace('black', mode === 'dark' ? 'white' : 'black'));
  o.push(`<text x="${W - R}" y="${BOTTOM + 22}" font-size="12" text-anchor="end" fill="${c.muted}">Source: tools/usage.mjs (ccusage)</text>`);
  o.push('</svg>');
  const file = `docs/media/cost-per-chat-${mode}.svg`;
  fs.writeFileSync(file, o.join('\n') + '\n');
  console.log(`${file}: ${chats.length} bars, medians ${ERAS.map(e => e.median.toFixed(2)).join(' / ')}`);
}
