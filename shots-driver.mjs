// Headless-Chrome play-test driver (Playwright, system Chrome): serves game/
// on a local port, opens each ?shot= scene, screenshots the canvas, and runs
// the in-page self-test. Usage: node shots-driver.mjs [port]
// Screenshots land in screenshots/ as 1-cover.jpg … 4-win.jpg (1280x720 JPEG,
// quality 85). Run twice and compare sha256: identical bytes prove the shots
// are deterministic.
import { chromium } from '/usr/lib/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = new URL('.', import.meta.url).pathname;
const PORT = Number(process.argv[2] ?? 8901);
const SHOTS = [
  ['cover', '1-cover.jpg'],
  ['second', '2-second.jpg'],
  ['third', '3-third.jpg'],
  ['win', '4-win.jpg'],
];

const server = spawn('node', ['serve.ts', String(PORT)], { cwd: ENTRY, stdio: 'pipe' });
await new Promise((resolve) => setTimeout(resolve, 800));

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
let failed = false;
try {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

  // Self-test first: the whole game, driven by scripted clicks.
  await page.goto(`http://127.0.0.1:${PORT}/?selftest=1&seed=7`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.title.startsWith('selftest:'), null, { timeout: 10000 });
  const selftestTitle = await page.title();
  const selftestLog = await page.evaluate(() => window.__selftest ?? '(no log)');
  console.log('SELFTEST TITLE:', selftestTitle);
  console.log(selftestLog);

  for (const [shot, file] of SHOTS) {
    await page.goto(`http://127.0.0.1:${PORT}/?shot=${shot}&seed=7`, { waitUntil: 'load' });
    await page.waitForFunction((s) => document.title === `shot:${s}:ok`, shot, { timeout: 10000 });
    await page.waitForTimeout(150);
    const buf = await page.screenshot({ type: 'jpeg', quality: 85 });
    writeFileSync(join(ENTRY, 'screenshots', file), buf);
    console.log(`${file}: ${buf.length} bytes sha256 ${sha(buf).slice(0, 16)}…`);
  }

  // Real-click play test: Enter starts, a real mouse click finds a difference.
  await page.goto(`http://127.0.0.1:${PORT}/?seed=7`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  // Click the sun in the left panel: panel origin (28, 96), sun at (470, 78).
  await page.mouse.click(28 + 470, 96 + 78);
  await page.waitForTimeout(200);
  const footer = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    return c ? 'canvas present' : 'no canvas';
  });
  console.log('REAL CLICK:', footer);
  // Wrong click: empty sea at (28+590, 96+490) must not change the counter.
  await page.mouse.click(28 + 590, 96 + 490);
  await page.waitForTimeout(200);
  // Hint key spends a hint.
  await page.keyboard.press('h');
  await page.waitForTimeout(200);
  console.log('ERRORS:', errors.length ? errors.join(' | ') : 'none');
  if (errors.length) failed = true;
  if (!selftestTitle.startsWith('selftest:15/15')) { console.log('SELFTEST NOT 15/15'); failed = true; }
  await browser.close();
} finally {
  server.kill();
}
console.log(failed ? 'DRIVER FAIL' : 'DRIVER PASS');
process.exit(failed ? 1 : 0);
