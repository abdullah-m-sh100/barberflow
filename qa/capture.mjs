// Responsive QA + screenshots without extra dependencies.
// Drives a local headless Chrome/Edge over the DevTools protocol.
//
//   node qa/capture.mjs --label after [--base http://localhost:3000] [--langs en,ar]
//                       [--shots 390,1440] [--pages /,/book,/login,/bookings,/admin]
//
// For signed-in pages it logs in through the local API with the test accounts
// in server/.env (read at runtime, never written anywhere). Writes JPEG
// screenshots to docs/redesign/screenshots/<label>/ and a JSON report with
// horizontal-overflow and console-error results for every width.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const BASE = arg('base', 'http://localhost:3000');
const API = arg('api', 'http://localhost:4000/api');
const LABEL = arg('label', 'after');
const LANGS = arg('langs', 'en,ar').split(',');
const PAGES = arg('pages', '/,/book,/login,/bookings,/admin').split(',');
const WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440, 1920];
const SHOTS = arg('shots', '390,1440').split(',').map(Number);
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'docs', 'redesign', 'screenshots', LABEL);
fs.mkdirSync(OUT, { recursive: true });

process.loadEnvFile(path.join(ROOT, 'server', '.env'));
async function login(email, password) {
  const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (!r.ok) throw new Error(`login failed for test account (${r.status})`);
  const j = await r.json();
  return JSON.stringify({ token: j.token, user: j.user });
}
const sessions = {
  '/bookings': await login(process.env.TEST_CUSTOMER_EMAIL, process.env.TEST_CUSTOMER_PASSWORD),
  '/admin': await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD),
};

const BROWSERS = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
const exe = BROWSERS.find((p) => fs.existsSync(p));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bf-qa-'));
const PORT = 9333;
const proc = spawn(exe, [`--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--headless=new', '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  target = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? 'exception');
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200));
});
const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++seq;
  pending.set(id, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

await send('Page.enable');
await send('Runtime.enable');
const host = new URL(BASE).hostname;

async function go(url) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    if ((await evaluate('document.readyState').catch(() => '')) === 'complete') break;
  }
  await sleep(1800); // data fetches, fonts, entrance animation
}

const report = [];
for (const lang of LANGS) {
  await send('Network.setCookie', { name: 'bf_lang', value: lang, domain: host, path: '/' });
  for (const page of PAGES) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await go(BASE);
    await evaluate(sessions[page] ? `localStorage.setItem('bf.session', ${JSON.stringify(sessions[page])})` : `localStorage.removeItem('bf.session')`);
    for (const width of WIDTHS) {
      const height = width < 768 ? 844 : width < 1280 ? 1024 : 900;
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      errors.length = 0;
      await go(BASE + page);
      // Show scroll-reveal content and measure.
      const m = await evaluate(`(() => {
        document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in'));
        return { sw: document.documentElement.scrollWidth, iw: innerWidth, sh: document.documentElement.scrollHeight,
                 dir: document.documentElement.dir || 'ltr', path: location.pathname };
      })()`);
      const entry = { lang, page, width, overflowPx: Math.max(0, m.sw - m.iw), dir: m.dir, landedOn: m.path, errors: [...new Set(errors)] };
      if (SHOTS.includes(width)) {
        await sleep(700);
        const h = Math.min(m.sh, 7000);
        const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 72, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } });
        const name = `${(page === '/' ? 'home' : page.slice(1))}-${lang}-${width}.jpg`;
        fs.writeFileSync(path.join(OUT, name), Buffer.from(shot.data, 'base64'));
        entry.screenshot = `screenshots/${LABEL}/${name}`;
      }
      report.push(entry);
      process.stdout.write(`${lang} ${page} ${width}: overflow ${entry.overflowPx}px, errors ${entry.errors.length}${entry.screenshot ? ' [shot]' : ''}\n`);
    }
  }
}
fs.writeFileSync(path.join(ROOT, 'docs', 'redesign', `qa-${LABEL}.json`), JSON.stringify(report, null, 2));
ws.close();
proc.kill();
await sleep(500);
fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
const bad = report.filter((r) => r.overflowPx > 0 || r.errors.length);
console.log(`\n${report.length} checks, ${bad.length} with overflow or console errors.`);
