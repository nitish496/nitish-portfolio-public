// Regression check: every feature a visitor can use, on the real page with the real security headers.
// Usage: node tools/check.js [part] [only]   (parts: features, asks, fallbacks, physics, passes, sizes; default all, side by side)
// only: a comma list that splits a slow part, e.g. "asks letter,jarvis" "features home" and "features pages", or "sizes 320,390"
// Needs Playwright with Chromium.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const HEAD = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'))).headers[0].headers;
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg', mp4: 'video/mp4', pdf: 'application/pdf' };
const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    for (const h of HEAD) r.setHeader(h.key, h.value);
    r.setHeader('Content-Type', TYPE[f.split('.').pop()] || 'application/octet-stream');
    fs.createReadStream(f).pipe(r);
});
let bad = 0;
const ok = (name, yes, note = '') => { if (!yes) bad++; console.log(yes ? 'ok  ' : 'FAIL', name, yes ? '' : note); };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

(async () => {
    await new Promise((r) => server.listen(0, r));
    const url = `http://localhost:${server.address().port}/`;
    const browser = await chromium.launch({ args: GL });
    const page = async (opt = {}, hash = '', before, block) => {
        const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opt });
        await c.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
        const p = await c.newPage(); p.errs = [];
        p.on('pageerror', (e) => p.errs.push(e.message));
        p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|WebGL/.test(m.text())) p.errs.push(m.text()); });
        p.on('response', (r) => { if (r.status() >= 400) p.errs.push(`${r.status()} ${r.url()}`); });
        if (before) await p.addInitScript(before);
        if (block) await p.route(block, (r) => r.abort());
        await p.goto(url + hash);
        if (opt.javaScriptEnabled !== false) await p.waitForFunction(() => !document.querySelector('.gl-wait') && (!document.getElementById('stage') || document.documentElement.matches('.gl-ready, .no-gl')), null, { timeout: 45000 });
        await p.waitForTimeout(600);
        return p;
    };
    const only = process.argv[3] && process.argv[3].split(','), pick = (list) => list.filter((k) => !only || only.includes(String([].concat(k)[0])));
    const parts = {
        async features() {
            if (!only || only.includes('home')) {
            const p = await page();
            ok('WebGL stage starts', await p.evaluate(() => document.documentElement.classList.contains('gl-ready')));
            await p.keyboard.press('Control+k');
            await p.fill('#paletteInput', 'still'); await p.keyboard.press('Enter');
            await p.waitForTimeout(500);
            ok('search opens a case study', (await p.textContent('#drawerTitle')) === 'STILL Photo Archive' && p.url().endsWith('#/project/still-photo-archive'));
            await p.keyboard.press('ArrowRight');
            ok('arrow key steps to the next one', (await p.textContent('#drawerTitle')) === 'SPRINIX');
            await p.keyboard.press('Escape');
            const shut = () => p.waitForFunction(() => !document.getElementById('drawer').open, null, { timeout: 5000 }).then(() => true, () => false);
            ok('Escape closes it', (await shut()) && !p.url().includes('project'), p.url());
            await p.keyboard.press('/');
            const found = async (q) => { await p.fill('#paletteInput', q); return p.locator('#paletteList li').allTextContents(); };
            ok('search "python" finds Jarvis', (await found('python')).some((t) => t.startsWith('Jarvis')));
            const shown = await p.evaluate(() => [...document.querySelectorAll('.build h3, .more-list b, .more-old a')].map((e) => e.textContent));
            const listed = (await found('')).filter((t) => /Project$|Experiment$/.test(t)).map((t) => t.replace(/(Project|Experiment)$/, ''));
            ok('search lists the projects in page order', shown.join() === listed.join(), listed);
            await p.fill('#paletteInput', 'internships'); await p.keyboard.press('Enter'); await p.waitForTimeout(1800);
            const top = await p.evaluate(() => document.getElementById('journey').getBoundingClientRect().top);
            ok('search jumps to a section', top > 40 && top < 160, top);
            await p.click('#ledgerFilter [data-tool="React"]');
            ok('skill filter', (await p.locator('.hit-list li:visible').count()) === 3 && /^React: used in .+ and /.test(await p.textContent('#ledgerCount')));
            await p.click('#ledgerFilter [data-tool=""]');
            ok('filter resets', (await p.locator('.skill:visible').count()) === 6);
            ok('all builds listed', (await p.locator('.build').count()) === 6 && (await p.locator('.more-list li').count()) === 6 && (await p.locator('.more-old a').count()) === 4);
            await p.evaluate(() => document.querySelector('.more-list a').click()); await p.waitForTimeout(400);
            await p.click('[data-close]'); await shut(); await p.waitForTimeout(100);
            ok('focus returns to the link', await p.evaluate(() => document.activeElement.matches('.more-list a')));
            const links = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href))].filter((h) => h.startsWith(location.origin)).map((h) => h.split('#')[0]));
            const gone = []; for (const l of new Set(links)) if ((await p.request.get(l)).status() !== 200) gone.push(l);
            ok('local links and PDFs exist', !gone.length, gone);
            ok('no errors, CSP respected', !p.errs.length, p.errs);
            await p.click('#ledgerFilter [data-tool="Python"]');
            ok('the skill name is never jumbled', (await p.evaluate(async () => { const seen = new Set(); for (let i = 0; i < 12; i++) { seen.add(document.querySelector('.hit-word').textContent); await new Promise((n) => setTimeout(n, 40)); } return [...seen].join(); })) === 'Python');
            ok('the video length is the same everywhere', /0:37$/.test(await p.textContent('.player-time')));
            await p.click('.nav-links a[href="#contact"]'); await p.waitForTimeout(1500);
            const end = await p.evaluate(() => document.getElementById('contact').getBoundingClientRect().top);
            ok('Contact in the menu lands on it', Math.abs(end) < 120, end);
            await p.goBack(); await p.waitForTimeout(600);
            ok('Back returns to where the link was pressed', (await p.evaluate(() => !location.hash && scrollY > 500 && Math.abs(document.getElementById('contact').getBoundingClientRect().top) > 500)));
            await p.evaluate(() => document.getElementById('journey').scrollIntoView({ behavior: 'instant' }));
            const y0 = await p.evaluate(() => scrollY);
            await p.click('.nav-cv'); await p.waitForURL('**/resume.html'); await p.goBack(); await p.waitForTimeout(2500);
            ok('Back from the résumé returns to the same place', Math.abs((await p.evaluate(() => scrollY)) - y0) < 60, await p.evaluate(() => scrollY));
            await p.reload(); await p.waitForTimeout(3500);
            ok('a reload starts at the opening', (await p.evaluate(() => scrollY)) === 0, await p.evaluate(() => scrollY));
            }
            if (!only || only.includes('pages')) {
            const h = await page({}, '#journey'); await h.reload(); await h.waitForTimeout(3000);
            ok('a reload of a section link starts at the opening', (await h.evaluate(() => scrollY)) === 0, await h.evaluate(() => scrollY));
            const m = await page({ viewport: { width: 500, height: 800 } });
            ok('phone: links are in a menu', !(await m.isVisible('.nav-links a[href="#work"]')) && (await m.isVisible('#navMenu')));
            await m.click('#navMenu'); await m.click('.nav-links a[href="#journey"]'); await m.waitForTimeout(1500);
            const jt = await m.evaluate(() => document.getElementById('journey').getBoundingClientRect().top);
            ok('phone: the menu goes there and closes', jt > 40 && jt < 160 && !(await m.isVisible('.nav-links a[href="#work"]')), jt);
            ok('phone: no errors', !m.errs.length, m.errs);
            const d = await page({}, '#/project/sprinix');
            ok('deep link opens a case study', (await d.textContent('#drawerTitle')) === 'SPRINIX');
            const r = await page({}, 'resume.html');
            const pdf = (await r.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })).toString('latin1');
            const fits = await r.evaluate(() => { const e = document.getElementById('cv'); e.style.minHeight = 0; return e.offsetHeight; });
            ok('résumé prints on one page, nothing cut off', fits <= 1122 && (pdf.match(/\/Type\s*\/Page\b/g) || []).length === 1, fits);
            ok('résumé has no errors', !r.errs.length, r.errs);
            }
        },
        async asks() {
            const p = await page();
            const yes = async (id) => {
                await p.evaluate((i) => document.querySelector(`[data-ask="${i}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
                await p.click(`[data-ask="${id}"] button[data-yes]`);
                await p.waitForFunction((i) => { const b = document.querySelector(`[data-ask="${i}"]`); return !b.classList.contains('is-busy') && b.querySelector('[data-q]').textContent === b.dataset.done; }, id, { timeout: 60000 }).then(() => ok(`yes: ${id}`, true), () => ok(`yes: ${id}`, false));
            };
            await p.click('[data-ask="letter"] button[data-no]'); await p.waitForTimeout(200);
            ok('not yet is respected', /wait here/.test(await p.textContent('[data-ask="letter"] [data-q]')));
            ok('the arm writes the name', await p.waitForFunction(() => document.getElementById('stage').written() === 1, null, { timeout: 30000 }).then(() => true, () => false));
            for (const id of pick(['letter', 'jarvis', 'ai-career-copilot', 'cwt-x-sentiment-agent', 'harbor-downloads', 'still-photo-archive', 'sprinix', 'email'])) await yes(id);
            if (!only || only.includes('harbor-downloads')) {
                const label = () => p.textContent('[data-ask="harbor-downloads"] [data-yes]'), first = await label();
                await yes('harbor-downloads');
                ok('harbor: the button says what it does next', first === 'Put it back' && (await label()) === 'Unload it');
            }
            if (!only || only.includes('jarvis')) {
            ok('demo video plays', await p.isVisible('.build-video video') && await p.evaluate(() => document.querySelector('.build-video video').currentTime > 1));
            await p.evaluate(() => document.querySelector('#build-jarvis [data-open]').click()); await p.waitForTimeout(400);
            ok('opening a case study pauses the demo', await p.evaluate(() => document.querySelector('.build-video video').paused));
            await p.keyboard.press('Escape');
            }
            if (!only || only.includes('email')) ok('email is on the clipboard', (await p.evaluate(() => navigator.clipboard.readText())) === 'nitish.25bca7459@vitapstudent.ac.in');
            ok('no errors', !p.errs.length, p.errs);
        },
        async fallbacks() {
            const q = await page();
            const H = () => q.evaluate(() => document.getElementById('stage').letter());
            const before = await H();
            await q.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' })); await q.waitForTimeout(2500);
            ok('unanswered: the dots stay unpainted', before === 'held' && (await H()) === 'held', await H());
            const n = await page({}, '', () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
            ok('no WebGL: no skeleton left behind', !(await n.locator('.sk').isVisible()));
            ok('no WebGL: plain page, name as text', await n.evaluate(() => !document.documentElement.classList.contains('gl') && document.querySelector('.hero-letters span').getBoundingClientRect().height > 100));
            ok('no WebGL: only questions that still work', (await n.locator('.ask:visible').count()) === 2, await n.locator('.ask:visible').count());
            ok('no WebGL: no skeleton at any time', await n.evaluate(() => !document.documentElement.classList.contains('gl-wait')));
            ok('no WebGL: the last button copies, it does not post', (await n.textContent('[data-ask="email"] [data-yes]')) === 'Copy it');
            const j = await page({ javaScriptEnabled: false });
            ok('no JavaScript: content is there', (await j.locator('.nojs-list').count()) === 3 && (await j.locator('.ask:visible').count()) === 0);
            const r = await page({ reducedMotion: 'reduce' });
            await r.click('[data-ask="letter"] button[data-yes]'); await r.waitForTimeout(700);
            await q.evaluate(() => document.getElementById('journey').scrollIntoView({ behavior: 'instant' })); await q.waitForTimeout(2500);
            ok('tags and certificates hang', (await q.evaluate(() => document.getElementById('stage').hung())) === 7);
            ok('nothing comes off the wire when the page is thrown about', await q.evaluate(async () => { let worst = 0; for (let i = 0; i < 24; i++) { scrollBy({ top: i % 2 ? 340 : -300, behavior: 'instant' }); await new Promise((n) => requestAnimationFrame(n)); worst = Math.max(worst, document.getElementById('stage').stretch()); } return worst; }) < 0.04);
            const c = await page({ viewport: { width: 390, height: 844 } }, '#contact');
            const ct = await c.evaluate(() => document.getElementById('contact').getBoundingClientRect().top);
            ok('a link to a section lands on it', Math.abs(ct) < 120, ct);
            await c.click('#ledgerFilter [data-tool="pandas"]'); await c.waitForTimeout(1500);
            ok('phone: the answer to a key is on the screen', await c.evaluate(() => { const b = document.querySelector('.hit-word').getBoundingClientRect(); return b.top > 60 && b.bottom < innerHeight; }));
            ok('all six smaller builds have an object', (await q.locator('[data-mini]').count()) === 6 && (await q.evaluate(() => document.getElementById('stage').minis())) === 6);
            ok('reduced motion: the star dust is dust', await r.evaluate(() => document.getElementById('stage').dust().big) < 0.2, await r.evaluate(() => document.getElementById('stage').dust().big));
            ok('reduced motion: straight to the result', await r.evaluate(() => document.querySelector('[data-ask="letter"]').classList.contains('is-done')));
            ok('no errors', ![...q.errs, ...r.errs].length && !n.errs.filter((e) => !/WebGL|THREE/.test(e)).length, [...q.errs, ...r.errs, ...n.errs]);
        },
        async physics() {
            const d = await page();
            await d.waitForFunction(() => { const s = document.getElementById('stage'); return s.written() === 1 && !s.busy(); }, null, { timeout: 60000 }); // at rest: nothing else keeps the stars moving
            const nb = await d.locator('.hero-letters').boundingBox();
            await d.mouse.move(nb.x + 60, nb.y + nb.height * 0.6); await d.mouse.move(nb.x + nb.width * 0.6, nb.y + nb.height * 0.6, { steps: 12 });
            for (let i = 0; i < 5; i++) await d.mouse.move(nb.x + nb.width * 0.6 + i * 3, nb.y + nb.height + 90 + i);
            const flew = await d.evaluate(() => document.getElementById('stage').dust().off);
            ok('star dust flies back when the pointer leaves', flew > 0 && await d.waitForFunction(() => document.getElementById('stage').dust().off < 0.02, null, { timeout: 20000 }).then(() => true, () => false), flew);
            const f = await page({}, '', null, '**/claude-101.jpg');
            await f.evaluate(() => document.getElementById('journey').scrollIntoView({ behavior: 'instant' })); await f.waitForTimeout(3500);
            ok('one certificate that does not load leaves the others hanging', (await f.evaluate(() => document.getElementById('stage').hung())) === 6, await f.evaluate(() => document.getElementById('stage').hung()));
        },
        async passes() {
            const p = await page(), r = await page({ reducedMotion: 'reduce' }), ids = ['about', 'work', 'more', 'proof', 'journey', 'contact'];
            const at = (q, id) => q.evaluate(async (i) => {
                scrollTo({ top: i ? document.getElementById(i).getBoundingClientRect().top + scrollY : 0, behavior: 'instant' });
                await new Promise((n) => setTimeout(n, 400));
                return [...document.querySelectorAll('.ground')].filter((g) => getComputedStyle(g).visibility === 'visible').map((g) => g.className.split('--')[1]).join();
            }, id);
            for (const [name, q] of [['', p], ['reduced motion, ', r]]) {
                const seen = []; for (const id of ids) seen.push(await at(q, id));
                ok(`${name}every section stands on its own ground`, seen.every((s, i) => s.split(',')[0] === ids[i]), seen);
                ok(`${name}scrolling back takes the grounds away again`, (await at(q, '')) === '');
            }
            for (const id of ['about', 'journey']) {
                const top = await p.evaluate(async (i) => {
                    const wait = () => new Promise((n) => requestAnimationFrame(() => requestAnimationFrame(n))), y = document.getElementById(i).getBoundingClientRect().top + scrollY;
                    for (let d = 1.3; d >= -0.4; d -= 0.05) { scrollTo({ top: y - innerHeight * d, behavior: 'instant' }); await wait(); }
                    return document.querySelector(`.ground--${i}`).getBoundingClientRect().top;
                }, id);
                ok(`${id}: scrolled slowly, its ground reaches the top`, top <= 0, top);
            }
            await at(p, '');
            await p.evaluate(() => { document.querySelector('#navLinks a[href="#contact"]').click(); setTimeout(() => history.back(), 150); });
            await p.waitForTimeout(2500);
            ok('Back during a jump calls it off', await p.evaluate(() => scrollY < 50 && !location.hash));
            const l = await page({}, '#journey', () => document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.overflowAnchor = 'none'; })); // not every browser holds the place by itself
            await l.waitForTimeout(800);
            const ly = await l.evaluate(() => document.getElementById('journey').getBoundingClientRect().top);
            ok('a link straight to a section lands on it', ly > 0 && ly < 120, ly);
            await p.click('#navLinks a[href="#journey"]');
            ok('a long jump is swept over', await p.locator('.sweep').count() === 1);
            await p.waitForFunction(() => !document.querySelector('.sweep'), null, { timeout: 20000 });
            const y = await p.evaluate(() => document.getElementById('journey').getBoundingClientRect().top);
            ok('the sweep lands on the section and leaves nothing behind', y > 0 && y < 120, y);
            await r.click('#navLinks a[href="#journey"]');
            ok('reduced motion: no sweep', await r.locator('.sweep').count() === 0 && await r.evaluate(() => document.getElementById('journey').getBoundingClientRect().top) < 120);
            await p.click('#nav a[href^="resume.html"]').catch(() => p.goto(`${url}resume.html`)); await p.waitForSelector('#cv h1'); await p.goBack(); await p.waitForSelector('.gl-ready', { timeout: 45000 });
            await p.waitForTimeout(500);
            ok('to the résumé and back to the same place, with the 3D running', await p.evaluate(() => scrollY > innerHeight));
            ok('no errors', ![...p.errs, ...r.errs].length, [...p.errs, ...r.errs]);
        },
        async sizes() {
            await Promise.all(pick([[320, 640], [390, 844], [600, 900], [768, 1024], [820, 1100], [1024, 768], [1440, 900], [1920, 1080], [2560, 1300]]).map(async ([w, h]) => {
                const p = await page({ viewport: { width: w, height: h } });
                const o = await p.evaluate(() => {
                    const W = document.documentElement.clientWidth;
                    return [...document.querySelectorAll('main *, .nav *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1) && !e.closest('.sr-only, svg'); }).slice(0, 3).map((e) => e.className || e.tagName);
                });
                ok(`${w}px: nothing runs off the side`, !o.length, o);
                const far = await p.evaluate(() => Object.entries(document.getElementById('stage').reach()).filter(([, d]) => d > 0));
                ok(`${w}px: the arm can reach everything`, !far.length, far);
                ok(`${w}px: the page is no wider than the screen`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
                const small = await p.evaluate(() => [...document.querySelectorAll('button, .btn')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 40; }).length);
                ok(`${w}px: buttons are big enough to tap`, !small, small);
            }));
        },
    };
    const want = process.argv[2] ? [process.argv[2]] : Object.keys(parts);
    await Promise.all(want.map((k) => parts[k]().catch((e) => ok(k, false, e.message))));
    await browser.close(); server.close();
    console.log(bad ? `${bad} failed` : 'all passed');
    process.exit(bad ? 1 : 0);
})();
