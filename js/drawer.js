/* drawer.js: the full case study for any project, in a <dialog>.
   Deep links: #/project/<id>. Prev/next follow page order. Esc, the X, or the backdrop close it. */
import { projects, topBuilds } from './data.js';
import { escapeHtml as esc, icon, on } from './ui.js';
import { player, playerHtml } from './player.js';
import { statusText } from './sections.js';

const ROUTE = /^#\/project\/([\w-]+)$/;
const VERIFIED = { code: 'Checked against the code', readme: 'From the README', 'self-reported': 'Self-reported' };
const byId = (id) => projects.find((p) => p.id === id);
const order = () => {
    const top = topBuilds.map(byId).filter(Boolean);
    const rest = projects.filter((p) => !topBuilds.includes(p.id) && !p.old);
    return [...top, ...rest, ...projects.filter((p) => p.old)];
};

let dlg, body, count, current = null, opener = null, pushed = false, closing = 0;

export function init() {
    dlg = document.getElementById('drawer');
    body = document.getElementById('drawerBody');
    count = document.getElementById('drawerCount');
    if (!dlg || !body) return;

    document.addEventListener('click', (e) => {
        const a = e.target.closest('[data-open]');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        open(a.dataset.open, { push: true, from: a });
    });
    on('open-project', ({ id }) => open(id, { push: true }));
    // the palette can jump to a section while a case study is open: that section takes over its history entry
    on('leave-project', ({ id, then }) => {
        pushed = false;
        opener = null;
        history.replaceState(null, '', `#${id}`);
        close(false);
        dlg.addEventListener('close', then, { once: true });
    });
    dlg.addEventListener('click', (e) => {
        if (e.target === dlg) { requestClose(); return; } // backdrop
        const s = e.target.closest('[data-step]');
        if (s) step(+s.dataset.step);
        if (e.target.closest('[data-close]')) requestClose();
    });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); requestClose(); });
    dlg.addEventListener('keydown', (e) => {
        if (e.target.closest('input, textarea, video')) return;
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
    });
    addEventListener('hashchange', route);
    route();
}

function route() {
    const m = ROUTE.exec(location.hash);
    if (m && byId(m[1])) open(m[1], { push: false });
    else if (dlg.open) close(false);
}

function open(id, { push = false, from = null } = {}) {
    const p = byId(id);
    if (!p) return;
    if (!dlg.open) opener = from || document.activeElement;
    current = id;
    document.querySelectorAll('.build-video video').forEach((v) => v.pause()); // one soundtrack at a time
    fill(p);
    if (push && location.hash !== `#/project/${id}`) {
        // from one case study to another: replace, so closing goes back to the page and not to the first one
        if (dlg.open && ROUTE.test(location.hash)) history.replaceState({ project: id }, '', `#/project/${id}`);
        else { history.pushState({ project: id }, '', `#/project/${id}`); pushed = true; }
    }
    body.querySelectorAll('.player').forEach(player);
    clearTimeout(closing); // reopened while it was still sliding out
    closing = 0;
    dlg.classList.remove('is-closing');
    if (!dlg.open) {
        document.documentElement.style.overflow = 'hidden';
        dlg.showModal();
    }
    body.scrollTop = 0;
    dlg.querySelector('[data-close]').focus({ preventScroll: true });
}

function step(dir) {
    const list = order();
    const i = list.findIndex((p) => p.id === current);
    const next = list[(i + dir + list.length) % list.length];
    if (!next) return;
    open(next.id, { push: false });
    history.replaceState({ project: next.id }, '', `#/project/${next.id}`);
}

function requestClose() {
    if (pushed && ROUTE.test(location.hash)) { pushed = false; history.back(); return; }
    close(true);
}

function close(clearHash) {
    if (!dlg.open || closing) return;
    dlg.querySelectorAll('video').forEach((v) => v.pause());
    dlg.classList.add('is-closing');
    closing = setTimeout(() => {
        closing = 0;
        dlg.close();
        dlg.classList.remove('is-closing');
        document.documentElement.style.overflow = '';
        if (clearHash && ROUTE.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
        if (opener && opener.focus) opener.focus({ preventScroll: true });
        opener = null;
    }, 260);
}

function evidence(p) {
    const items = (p.evidence || []).filter((e) => !/^nitish-portfolio\//i.test(String(e)));
    if (!items.length) return '';
    const repo = p.links && p.links.repo;
    const li = items.map((path) => {
        const parts = String(path).split('/');
        if (repo && parts.length > 1 && /[\w-]/.test(parts[0])) {
            const rest = parts.slice(1).join('/');
            if (rest) return `<li><a href="${esc(repo)}/${rest.endsWith('/') ? 'tree' : 'blob'}/HEAD/${esc(rest)}" target="_blank" rel="noopener noreferrer">${esc(path)}</a></li>`;
        }
        return `<li>${esc(path)}</li>`;
    }).join('');
    return `<section class="d-sec d-ev"><h3>Where to check it</h3><ul>${li}</ul></section>`;
}

function fill(p) {
    const list = order();
    const i = list.findIndex((x) => x.id === p.id);
    if (count) count.textContent = `${i + 1} / ${list.length}`;
    const cs = p.caseStudy || {};
    const L = p.links || {};
    const d = p.demo;
    body.innerHTML = `
      <h2 class="d-title" id="drawerTitle" data-face="${esc(p.id)}">${esc(p.title)}</h2>
      <p class="d-meta">${[p.old ? 'Early experiment' : p.status && statusText(p.status), p.demo ? 'Shown in the demo video' : VERIFIED[p.verified] || p.verified].filter(Boolean).map(esc).join('. ')}.</p>
      <p class="d-sum">${esc(p.summary)}</p>
      ${d && d.video ? playerHtml(d, 'd-video') : ''}
      ${cs.problem ? `<section class="d-sec"><h3>The problem</h3><p>${esc(cs.problem)}</p></section>` : ''}
      ${cs.approach ? `<section class="d-sec"><h3>How it works</h3><p>${esc(cs.approach)}</p></section>` : ''}
      ${cs.highlights && cs.highlights.length ? `<section class="d-sec"><h3>Highlights</h3><ul>${cs.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></section>` : ''}
      ${cs.role ? `<section class="d-sec"><h3>What I did</h3><p>${esc(cs.role)}</p></section>` : ''}
      ${cs.next ? `<section class="d-sec"><h3>Still open</h3><p>${esc(cs.next)}</p></section>` : ''}
      <section class="d-sec"><h3>Stack</h3><p>${p.stack.map(esc).join(', ')}</p></section>
      ${evidence(p)}
      <div class="d-actions">
        ${d && d.link ? `<a class="btn btn--ink" href="${esc(d.link)}" target="_blank" rel="noopener noreferrer">${esc(d.linkLabel || 'Live demo')}</a>` : ''}
        ${L.repo ? `<a class="btn ${d && d.link ? '' : 'btn--ink'}" href="${esc(L.repo)}" target="_blank" rel="noopener noreferrer">${icon('github')}Code on GitHub</a>` : ''}
        ${L.live ? `<a class="btn" href="${esc(L.live)}" target="_blank" rel="noopener noreferrer">Open the live site</a>` : ''}
        ${L.contact ? `<a class="btn" href="${esc(L.contact)}">${icon('mail')}Ask me about it</a>` : ''}
      </div>`;
}
