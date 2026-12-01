// Draws the site's bitmap icons from site/favicon.svg in headless Chrome:
//   site/favicon.ico           16 and 32 px (PNG images inside an ICO file), transparent
//   site/apple-touch-icon.png  180 px on the page's background colour (iOS fills transparency with black)
//
//   node tools/icons.mjs
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
].find(p => p && fs.existsSync(p));
if (!CHROME) throw new Error('Chrome not found; set CHROME_PATH');

const svg = fs.readFileSync('site/favicon.svg', 'utf8');
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  const page = await browser.newPage();
  const draw = async (size, bg, pad) => {
    await page.setViewport({ width: size, height: size });
    await page.setContent(`<html><body style="margin:0;background:${bg}"><div style="width:${size}px;height:${size}px;
      box-sizing:border-box;padding:${pad}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body></html>`);
    return page.screenshot({ type: 'png', omitBackground: bg === 'transparent' });
  };
  const pngs = [await draw(16, 'transparent', 0), await draw(32, 'transparent', 0)];
  // ICO: 6-byte header, one 16-byte entry per image, then the PNG data
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach((png, i) => {
    const size = [16, 32][i], e = 6 + 16 * i;
    head.writeUInt8(size, e); head.writeUInt8(size, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(png.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += png.length;
  });
  fs.writeFileSync('site/favicon.ico', Buffer.concat([head, ...pngs]));
  fs.writeFileSync('site/apple-touch-icon.png', await draw(180, '#f7f1e6', 18));
  for (const f of ['site/favicon.ico', 'site/apple-touch-icon.png']) console.log(`icons: ${f} (${fs.statSync(f).size} bytes)`);
} finally {
  await browser.close();
}
