#!/usr/bin/env node
// Сайтты тексеру: скриншоттар, axe, сілтемелер, мета. Қолдану: node audit.mjs <base-url> <out-dir> [path ...]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// playwright: жобадағы немесе жаһандық (NODE_PATH) орнатылғанын CommonJS арқылы аламыз
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');

const [base, out = 'qa-report', ...paths] = process.argv.slice(2);
if (!base) { console.error('Қолдану: node audit.mjs <base-url> <out-dir> [path ...]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const pages = paths.length ? paths : ['/'];
const widths = [360, 768, 1440];

// axe-core: жергілікті болмаса, npm-нен уақытша папкаға орнатамыз
async function axeSource() {
  const dir = path.join(out, '.axe');
  const req = createRequire(path.resolve(dir) + '/');
  try { return fs.readFileSync(req.resolve('axe-core/axe.min.js'), 'utf8'); } catch {}
  fs.mkdirSync(dir, { recursive: true });
  const { execSync } = await import('node:child_process');
  execSync('npm install --silent --no-save --prefix . axe-core', { cwd: dir, stdio: 'ignore' });
  return fs.readFileSync(path.join(dir, 'node_modules/axe-core/axe.min.js'), 'utf8');
}

const axe = await axeSource().catch(e => { console.error('axe-core жүктелмеді:', e.message); return null; });
const browser = await chromium.launch();
const results = [];
const checkedLinks = new Map();

for (const p of pages) {
  const url = new URL(p, base).href;
  const r = { url, screenshots: [], console: [], badResponses: [], meta: {}, axe: null, brokenLinks: [], overflow: {} };
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    if (w === 1440) {
      page.on('console', m => { if (m.type() === 'error') r.console.push(m.text()); });
      page.on('response', res => { if (res.status() >= 400) r.badResponses.push(`${res.status()} ${res.url()}`); });
    }
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => r.console.push('goto: ' + e.message));
    const name = `${(p.replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '') || 'root')}_${w}.png`;
    await page.screenshot({ path: path.join(out, name), fullPage: true });
    r.screenshots.push(name);
    r.overflow[w] = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (w === 1440) {
      r.meta = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || null,
        lang: document.documentElement.lang || null,
        h1: document.querySelectorAll('h1').length,
        imgNoAlt: [...document.images].filter(i => !i.hasAttribute('alt')).map(i => i.src).slice(0, 20),
        og: !!document.querySelector('meta[property="og:title"]'),
        links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href))],
      }));
      if (axe) {
        await page.addScriptTag({ content: axe });
        const ax = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations);
        r.axe = ax.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length }));
      }
    }
    await ctx.close();
  }
  for (const l of r.meta.links || []) {
    if (!l.startsWith(new URL(base).origin) || l.includes('#')) continue;
    if (!checkedLinks.has(l)) {
      const st = await fetch(l, { method: 'GET' }).then(x => x.status).catch(() => 0);
      checkedLinks.set(l, st);
    }
    const st = checkedLinks.get(l);
    if (st === 0 || st >= 400) r.brokenLinks.push(`${st} ${l}`);
  }
  delete r.meta.links;
  results.push(r);
}
await browser.close();

fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(results, null, 2));
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const html = `<!doctype html><html lang="kk"><meta charset="utf-8"><title>Сайт тексеру есебі</title>
<style>body{font:15px/1.5 Inter,system-ui,sans-serif;max-width:1100px;margin:40px auto;padding:0 20px;color:#0f172a}
h2{margin-top:48px;border-top:1px solid #e2e8f0;padding-top:24px}.bad{color:#b91c1c}.ok{color:#15803d}
img{max-width:32%;border:1px solid #e2e8f0;vertical-align:top}table{border-collapse:collapse}td,th{border:1px solid #e2e8f0;padding:4px 8px;text-align:left}</style>
<h1>Сайт тексеру есебі</h1><p>${esc(base)} · ${new Date().toLocaleString('kk-KZ')}</p>
${results.map(r => `<h2>${esc(r.url)}</h2>
<table><tr><th>title</th><td>${esc(r.meta.title || '—')}</td></tr><tr><th>description</th><td>${esc(r.meta.description || '—')}</td></tr>
<tr><th>lang</th><td>${esc(r.meta.lang || '—')}</td></tr><tr><th>h1 саны</th><td class="${r.meta.h1 === 1 ? 'ok' : 'bad'}">${r.meta.h1}</td></tr>
<tr><th>alt-сыз суреттер</th><td class="${r.meta.imgNoAlt?.length ? 'bad' : 'ok'}">${r.meta.imgNoAlt?.length ?? 0}</td></tr>
<tr><th>Open Graph</th><td>${r.meta.og ? 'бар' : '<span class=bad>жоқ</span>'}</td></tr>
<tr><th>Көлденең айналдыру</th><td>${Object.entries(r.overflow).map(([w, o]) => `${w}px: ${o ? '<span class=bad>бар</span>' : 'жоқ'}`).join(', ')}</td></tr></table>
<h3>Қолжетімділік (axe)</h3>${r.axe === null ? '<p>Тексерілмеді</p>' : r.axe.length ? '<ul>' + r.axe.map(v => `<li class="${['critical', 'serious'].includes(v.impact) ? 'bad' : ''}"><b>${v.impact}</b> ${esc(v.id)} — ${esc(v.help)} (${v.nodes})</li>`).join('') + '</ul>' : '<p class=ok>Қате жоқ</p>'}
<h3>Сынған сілтемелер / қате жауаптар / консоль</h3><ul>${[...r.brokenLinks, ...r.badResponses, ...r.console].map(x => `<li class=bad>${esc(x)}</li>`).join('') || '<li class=ok>Жоқ</li>'}</ul>
<div>${r.screenshots.map(s => `<img src="${s}" alt="${s}">`).join(' ')}</div>`).join('')}</html>`;
fs.writeFileSync(path.join(out, 'report.html'), html);
console.log(JSON.stringify(results.map(r => ({ url: r.url, axe: r.axe?.length ?? 'n/a', broken: r.brokenLinks.length, console: r.console.length })), null, 1));
console.log('Есеп:', path.join(out, 'report.html'));
