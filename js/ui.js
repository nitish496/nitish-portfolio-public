/* Shared helpers and the event bus. Every module imports from here; keep it small. */

const rmQuery = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

export const reducedMotion = () => Boolean(rmQuery && rmQuery.matches);

export const onReducedMotionChange = (fn) => {
    if (!rmQuery) return () => {};
    const h = () => fn(rmQuery.matches);
    if (rmQuery.addEventListener) {
        rmQuery.addEventListener('change', h);
        return () => rmQuery.removeEventListener('change', h);
    }
    rmQuery.addListener(h);
    return () => rmQuery.removeListener(h);
};

/* Scrolls to an element, clear of the fixed nav. A long way is a jump with a short glide at the end:
   racing past the whole page only shows a blur, or nothing at all while the browser catches up. */
export const glideTo = (el) => {
    if (!el) return;
    stopSweep();
    const far = el.getBoundingClientRect().top, near = innerHeight * 0.5;
    if (Math.abs(far) > innerHeight * 1.5) {
        const jump = () => {
            document.documentElement.classList.toggle('at-end', el.id === 'contact');
            const d = el.getBoundingClientRect().top;
            scrollBy({ top: d - Math.sign(d) * near, behavior: 'instant' });
        };
        if (!reducedMotion() && document.body.animate) { sweep(Math.sign(far), () => { jump(); el.scrollIntoView({ block: 'start', behavior: 'instant' }); }); return; }
        jump();
    }
    el.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'instant' : 'smooth' });
};

/* The five paints cross the screen one after the other; change() runs while they cover it. A second jump replaces the first. */
let sweeping = null;
export const stopSweep = () => { if (sweeping) sweeping(); };
const sweep = (dir, change) => {
    stopSweep();
    const box = document.createElement('div'), all = [];
    box.className = 'sweep'; box.setAttribute('aria-hidden', 'true');
    const end = () => { if (sweeping === end) sweeping = null; all.forEach((a) => a.cancel()); box.remove(); };
    sweeping = end;
    const run = (from, to, easing) => Promise.all([...box.children].map((s, i) => {
        const a = s.animate([{ transform: `translateX(${from}%)` }, { transform: `translateX(${to}%)` }], { duration: 300, delay: (dir > 0 ? i : 4 - i) * 45, easing, fill: 'both' });
        all.push(a); return a.finished;
    }));
    for (const c of ['#7466ff', '#ff7fb0', '#fff6ea', '#ffb02e', '#ff5a1c']) { const s = document.createElement('i'); s.style.background = c; box.append(s); }
    document.body.append(box);
    run(-101 * dir, 0, 'cubic-bezier(0.5, 0, 0.2, 1)')
        .then(() => { if (sweeping !== end) throw 0; change(); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }) // the new place is drawn before it is uncovered
        .then(() => { if (sweeping !== end) throw 0; return run(0, 101 * dir, 'cubic-bezier(0.6, 0, 0.3, 1)'); }).then(end, () => {});
};

/* Icon from the local sprite. Names: see assets/icons.svg (ids without the "i-" prefix). */
export const icon = (name, cls = '') =>
    `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="assets/icons.svg#i-${name}"></use></svg>`;

export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Event bus on window. */
export const emit = (name, detail = {}) => window.dispatchEvent(new CustomEvent(name, { detail }));
export const on = (name, fn) => {
    const h = (e) => fn(e.detail || {});
    window.addEventListener(name, h);
    return () => window.removeEventListener(name, h);
};

/* Some browsers leave a video that had loaded nothing stuck on its first play until someone seeks.
   If nothing has moved shortly after play and nothing is on its way, load it again and carry on. */
export const steadyVideo = (v) => {
    let tries = 0;
    v.addEventListener('play', () => setTimeout(() => {
        if (v.paused || v.currentTime > 0 || v.readyState > 2 || v.networkState === 2 || tries > 1) return;
        tries++;
        v.load();
        v.play().catch(() => {});
    }, 1500));
};

export const toast = (text) => emit('toast', { text });

export async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        ta.remove();
        return ok;
    }
}
