#!/usr/bin/env node
// Debug boot: capture page errors and the loading/status text.
import {chromium} from 'playwright';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader']
});
const page = await browser.newPage({viewport: {width: 1400, height: 940}});
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('console', msg => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
await page.goto('http://127.0.0.1:3460/Animation/projects/beringia-crossing/index.html', {waitUntil: 'networkidle'});
// Wait a bit for boot to attempt.
await page.waitForTimeout(15000);
const state = await page.evaluate(() => ({
  renderSafe: window.renderSafe,
  renderError: window.renderError,
  loadingText: document.querySelector('#loading')?.textContent || '(loading removed)',
  statusText: document.querySelector('#status')?.textContent || '(none)',
  hasShots: typeof window.getShots,
  hasNarration: typeof window.narration,
}));
console.log('STATE:', JSON.stringify(state, null, 2));
console.log('ERRORS:', JSON.stringify(errors, null, 2));
await browser.close();
