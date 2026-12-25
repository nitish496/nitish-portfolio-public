/* sections.js: builds the content blocks from data.js. */
import { projects, topBuilds, cards, usedFor, hire, capabilities, certs, timeline, inProgress, profile } from './data.js';
import { emit, on, reducedMotion, escapeHtml as esc, icon } from './ui.js';
import { player, playerHtml } from './player.js';

const byId = (id) => projects.find((p) => p.id === id);
const $ = (id) => document.getElementById(id);
const STATUS = { shipped: 'Shipped', prototype: 'Prototype', 'in-progress': 'In progress', archived: 'Archived' };
export const statusText = (s) => STATUS[s] || String(s || '').replace(/-/g, ' ');
const firstSentence = (t) => (/^[\s\S]{20,}?[.!?](?=\s+[A-Z0-9("'])/.exec(String(t || '').trim()) || [t])[0];

/* What the arm asks at each build: [question, button, what it says afterwards, the button after that],
   and for a job that undoes itself the last two again for every second time. */
const ASKS = {
    jarvis: ['Can I press talk and play the demo?', 'Play the demo', 'Playing. It runs for 37 seconds.'],
    'ai-career-copilot': ['Can I score this résumé?', 'Score it', '72 out of 100. A sample, not a real résumé.', 'Score it again'],
    'cwt-x-sentiment-agent': ['Can I run the test?', 'Run the test', 'Blue and violet blocks train the model. Orange blocks test it.', 'Run it again'],
    'harbor-downloads': ['Can I bring in this download?', 'Unload it', 'Done. Ask again and I’ll put it back.', 'Put it back', 'Back on the ship. Ask again and I’ll unload it.', 'Unload it'],
    'still-photo-archive': ['Can I take a photo?', 'Take a photo', 'Printed, hung and added to favourites.', 'Take another'],
    sprinix: ['Can I run all six steps?', 'Approve run', 'All six steps ran, and each one was saved.', 'Run it again'],
};

function renderStack() {
    const el = $('stack');
    if (!el) return;
    el.innerHTML = topBuilds.map(byId).filter(Boolean).map((p) => {
        const a = ASKS[p.id], L = p.links || {};
        return `<article class="build" id="build-${esc(p.id)}" aria-labelledby="t-${esc(p.id)}">
          <div class="build-text">
            <h3 id="t-${esc(p.id)}" data-face="${esc(p.id)}">${esc(p.title)}</h3>
            <p class="build-sum">${esc(cards[p.id][0])}</p>
            <ol class="steps">${cards[p.id][1].map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
            <dl class="facts">${cards[p.id][2].map(([n, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl>
            <p class="build-meta">${p.status ? `<b>${esc(statusText(p.status))}.</b> ` : ''}${p.stack.map(esc).join(', ')}</p>
            <p class="actions">
              <a class="btn btn--ink" href="#/project/${esc(p.id)}" data-open="${esc(p.id)}" aria-label="Read the case study: ${esc(p.title)}">Read the case study</a>
              ${L.repo ? `<a class="btn" href="${esc(L.repo)}" target="_blank" rel="noopener noreferrer">${icon('github')}Code</a>` : ''}
            </p>
          </div>
          <div class="build-show">
            <div class="build-spot gl-only" data-spot="${esc(p.id)}" aria-hidden="true"></div>
            ${a ? `<div class="ask${p.demo ? '' : ' gl-only'}" data-ask="${esc(p.id)}" data-done="${esc(a[2])}"${a[3] ? ` data-again="${esc(a[3])}"` : ''}${a[5] ? ` data-done2="${esc(a[4])}" data-again2="${esc(a[5])}"` : ''}><p data-q aria-live="polite">${esc(a[0])}</p><p class="ask-btns"><button type="button" data-yes>${esc(a[1])}</button></p></div>` : ''}
            ${p.demo ? playerHtml(p.demo, 'build-video', true) : ''}
          </div>
        </article>`;
    }).join('');
    on('step', ({ id, n }) => { const li = document.querySelectorAll(`#build-${id} .steps li`); li.forEach((e, i) => e.classList.toggle('is-now', i === n)); });
    // the demo starts inside the click itself: started later, a browser may refuse to play it with sound
    el.querySelectorAll('.build-video').forEach((f) => {
        const { v, start } = player(f), yes = f.closest('.build').querySelector('[data-yes]');
        yes.addEventListener('click', () => {
            f.hidden = false;
            v.preload = 'auto';
            start();
            f.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'smooth' });
        });
    });
}

function renderMore() {
    const el = $('moreList'), old = $('moreOld');
    if (el) el.innerHTML = projects.filter((p) => !topBuilds.includes(p.id) && !p.old).map((p) => `<li><a href="#/project/${esc(p.id)}" data-open="${esc(p.id)}">
        <i class="mini gl-only" data-mini="${esc(p.id)}" aria-hidden="true"></i><b data-face="${esc(p.id)}">${esc(p.title)}</b><span>${esc(firstSentence(p.summary))}</span><small>${p.stack.map(esc).join(', ')}</small></a></li>`).join('');
    const ex = projects.filter((p) => p.old);
    if (old) old.innerHTML = `Early experiments: ${ex.map((p, i) => `<a href="#/project/${esc(p.id)}" data-open="${esc(p.id)}">${esc(p.title)}</a>${i < ex.length - 2 ? ', ' : i === ex.length - 2 ? ' and ' : '.'}`).join('')}`;
}

function proofLink(x) {
    if (x.p) { const p = byId(x.p); return p ? `<a href="#/project/${esc(p.id)}" data-open="${esc(p.id)}">${esc(p.title)}</a>` : ''; }
    const c = certs.find((k) => k.id === x.c);
    if (!c) return '';
    const name = c.kind === 'internship' ? `${c.issuer} internship` : `${c.issuer} certificate`;
    return c.file ? `<a href="${esc(c.file)}" target="_blank" rel="noopener">${esc(name)}</a>` : esc(name);
}

function renderProof() {
    const all = $('proofList'), hits = $('skillHits'), bar = $('ledgerFilter'), count = $('ledgerCount');
    if (!all) return;
    all.innerHTML = capabilities.map((c) => `<section class="skill"><h3>${esc(c.title)}</h3><p>${c.tools.map(esc).join(', ')}</p><p class="used">${[...new Map(c.proof.map((x) => [x.p || x.c, x])).values()].map(proofLink).filter(Boolean).join(', ')}</p></section>`).join('');
    if (!bar || !hits) return;
    const tools = hire.tools.filter((t) => usedFor[t]);
    bar.innerHTML = ['All', ...tools].map((t, i) => `<button type="button" aria-pressed="${!i}" data-tool="${i ? esc(t) : ''}">${esc(t)}</button>`).join('');
    const pick = (tool) => {
        bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)));
        emit('key', { tool });
        all.hidden = !!tool; hits.hidden = !tool;
        if (!tool) { if (count) count.textContent = 'All six areas'; return; }
        const rows = usedFor[tool];
        hits.innerHTML = `<div class="hit-name"><p aria-hidden="true" class="hit-word">${[...tool].map((c, i) => `<span style="--n:${i}">${esc(c)}</span>`).join('')}</p></div>
          <ul class="hit-list">${rows.map(([ref, what], i) => { const p = byId(ref), link = proofLink(p ? { p: ref } : { c: ref }); return `<li style="--i:${i}"><b>${link}</b><span>${esc(what)}</span></li>`; }).join('')}</ul>`;
        const names = rows.map(([ref]) => (byId(ref) || {}).title || `the ${(certs.find((c) => c.id === ref) || {}).issuer} internship`);
        if (count) count.textContent = `${tool}: used in ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]}`;
        // in one column the screen is below the keys: bring both into view, the pressed key included
        if (innerWidth <= 1000 && $('skillScreen').getBoundingClientRect().top > innerHeight * 0.6) bar.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'instant' : 'smooth' });
    };
    bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.tool); });
}

const month = (d) => { const [y, m] = String(d || '').split('-'); return m ? `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m - 1]} ${y}` : ''; };

function renderExperience() {
    const iEl = $('expInterns'), cEl = $('expCerts'), also = $('expAlso');
    if (iEl) iEl.innerHTML = certs.filter((c) => c.kind === 'internship').map((c) => `<article class="job">
        <div class="tag-spot gl-only" data-hang="tag:${esc(c.id)}" aria-hidden="true"></div>
        <div class="job-text"><div class="job-head"><h3>${esc(c.issuer)}</h3><p>${esc(c.title)}</p><p class="quiet">${esc((c.span || month(c.date)).split(' · ').join(', '))}</p></div>
        <div>${c.did ? `<ul class="job-did">${c.did.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : `<p>${esc(c.detail)}</p>`}
          ${c.certId ? `<p class="quiet">Certificate ${esc(c.certId)}, issued ${esc(c.issued)}.</p>` : ''}
          ${c.verifyUrl || c.file ? `<p class="actions">${c.verifyUrl ? `<a class="btn btn--ink" href="${esc(c.verifyUrl)}" target="_blank" rel="noopener noreferrer">Verify it online</a>` : ''}${c.file ? `<a class="btn" href="${esc(c.file)}" target="_blank" rel="noopener">Open the certificate</a>` : ''}</p>` : ''}</div></div>
      </article>`).join('');
    if (cEl) cEl.innerHTML = `<h3 class="sub">Certificates</h3><ul class="certs">${certs.filter((c) => c.kind !== 'internship').map((c) => `<li><i class="hang gl-only" data-hang="cert:${esc(c.id)}" aria-hidden="true"></i><b>${esc(c.title)}</b><span>${esc([c.issuer, month(c.date) || 'certificate of completion'].join(', '))}</span></li>`).join('')}</ul>`;
    if (also) also.innerHTML = `<div><h3 class="sub">Education</h3><p>${esc(profile.degree)}, ${esc(profile.university)}, ${esc(profile.years)}</p></div>
      <div><h3 class="sub">Clubs and events</h3><ul>${timeline.filter((t) => t.tag === 'club' || t.tag === 'event').map((t) => `<li>${esc(t.title)}, ${esc(t.meta)}</li>`).join('')}</ul></div>
      ${inProgress.length ? `<div><h3 class="sub">Studying now</h3><p>${inProgress.map(esc).join(', ')}</p></div>` : ''}`;
}

function footClock() {
    const el = $('footClock');
    if (!el) return;
    const tick = () => { el.textContent = `${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())} in Andhra Pradesh, India`; };
    tick();
    setInterval(tick, 30000);
}

export function init() {
    for (const f of [renderStack, renderMore, renderProof, renderExperience, footClock]) {
        try { f(); } catch (err) { console.warn('[sections]', f.name, err); }
    }
    // the last section is painted in the dark ground, which has to sit behind the 3D
    const c = $('contact');
    if (c && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => document.documentElement.classList.toggle('at-end', e.isIntersecting), { rootMargin: '0px 0px -50% 0px' }).observe(c);
}
