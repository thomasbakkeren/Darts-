// Tekent assets/icon.png, splash-icon.png en favicon.png: NODE_PATH moet playwright kunnen vinden.
const { chromium } = require('playwright');
const path = require('path');

const pt = (r, a) => `${(r * Math.sin(a)).toFixed(2)},${(-r * Math.cos(a)).toFixed(2)}`;
const wedge = (r1, r2, i, fill) => {
  const a = ((i - 0.5) * Math.PI) / 10, b = ((i + 0.5) * Math.PI) / 10;
  return `<path fill="${fill}" d="M${pt(r1, a)}L${pt(r2, a)}A${r2},${r2} 0 0 1 ${pt(r2, b)}L${pt(r1, b)}A${r1},${r1} 0 0 0 ${pt(r1, a)}Z"/>`;
};
let board = '<circle r="425" fill="#1C1C1E"/>';
for (let i = 0; i < 20; i++) {
  const odd = i % 2;
  const ring = odd ? '#F2F2F7' : '#FF9F0A';
  board += wedge(60, 380, i, odd ? '#1D4ED8' : '#FFFFFF') + wedge(210, 245, i, ring) + wedge(345, 380, i, ring);
}
board += '<circle r="62" fill="#1C1C1E"/><circle r="34" fill="#FF9F0A"/>';
const svg = (size, bg) =>
  `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-512 -512 1024 1024" style="display:block">${bg}${board}</svg>`;

(async () => {
  const browser = await chromium.launch();
  const jobs = [['icon', 1024, '<rect x="-512" y="-512" width="1024" height="1024" fill="#1D4ED8"/>'], ['splash-icon', 512, ''], ['favicon', 48, '']];
  for (const [name, size, bg] of jobs) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(svg(size, bg));
    await page.screenshot({ path: path.join(__dirname, '../assets', `${name}.png`), omitBackground: !bg });
  }
  await browser.close();
})();
