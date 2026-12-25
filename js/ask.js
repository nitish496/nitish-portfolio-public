/* ask.js: the rule of this site. The arm does nothing until a visitor says yes.
   Any element with data-ask="<id>" holds a question and its buttons. stage.js registers what each yes does;
   without WebGL a yes still completes, so no question is ever a dead end. */
import { copyText, reducedMotion, toast } from './ui.js';
import { profile } from './data.js';

const acts = new Map(), declines = new Map(), state = new Map();
export const onYes = (id, fn) => acts.set(id, fn);
export const onNo = (id, fn) => declines.set(id, fn);
export const answered = (id) => state.get(id);

const say = (box, key) => {
    const q = box.querySelector('[data-q]'), text = box.dataset[key];
    if (q && text) q.textContent = text;
};

/* Every question is a small control box: a lamp, a key that goes down, five lights that run while the arm works,
   and a stamp when it is done. The words and buttons come from the page; only the decoration is added here. */
const dress = (box) => {
    if (box.classList.contains('is-box')) return;
    box.classList.add('is-box');
    const q = box.querySelector('[data-q]'), lamp = document.createElement('i'), run = document.createElement('span'), stamp = document.createElement('span');
    lamp.className = 'ask-lamp'; run.className = 'ask-run'; stamp.className = 'ask-stamp';
    for (let i = 0; i < 5; i++) run.append(document.createElement('i'));
    stamp.textContent = 'Approved';
    for (const e of [lamp, run, stamp]) e.setAttribute('aria-hidden', 'true');
    q.before(lamp); box.append(run, stamp);
};

/* Without the 3D there is nothing to post or to press: the question says what the button really does.
   If the 3D turns up late (or its context comes back), the original words return. */
const plain = () => {
    const flat = document.documentElement.classList.contains('no-gl');
    document.querySelectorAll('[data-plain]').forEach((box) => {
        const d = box.dataset, q = box.querySelector('[data-q]'), yes = box.querySelector('[data-yes]');
        if (!q || !yes || (d.flat === '1') === flat) return;
        if (!d.full) d.full = [q.textContent, yes.textContent, d.done || '', d.again || ''].join('|');
        const [tq, ty, td, ta] = (flat ? d.plain : d.full).split('|');
        d.done = td; d.again = ta;
        if (state.get(d.ask) === 'yes' && !box.classList.contains('is-busy')) { q.textContent = td; yes.textContent = ta || ty; } // say what happened, in the new words
        else if (!box.classList.contains('is-busy')) { q.textContent = tq; yes.textContent = ty; }
        d.flat = flat ? '1' : '0';
    });
};

export function init() {
    document.querySelectorAll('[data-ask]').forEach(dress);
    plain();
    addEventListener('stage-ready', plain);
    new MutationObserver(plain).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); // the 3D can also drop out and come back
    document.addEventListener('click', async (e) => {
        const yes = e.target.closest('button[data-yes]'), no = e.target.closest('button[data-no]');
        const btn = yes || no, box = btn && btn.closest('[data-ask]');
        if (!box || box.classList.contains('is-busy')) return;
        const id = box.dataset.ask;
        if (no) {
            state.set(id, 'no'); say(box, 'no');
            box.classList.add('is-no');
            if (declines.has(id)) declines.get(id)();
            return;
        }
        state.set(id, 'yes');
        const d = box.dataset;
        if (d.again2 && d.ran) { [d.done, d.done2] = [d.done2, d.done]; [d.again, d.again2] = [d.again2, d.again]; }
        d.ran = '1';
        box.classList.remove('is-no', 'is-yes');
        void box.offsetWidth; // so that the stamp comes down again the second time
        box.classList.add('is-busy');
        btn.setAttribute('aria-disabled', 'true');
        if (id === 'email') toast((await copyText(profile.email)) ? 'Email address copied' : profile.email);
        // a yes given while the 3D is still loading waits for it
        if (document.documentElement.classList.contains('gl-wait')) await new Promise((r) => addEventListener('stage-ready', r, { once: true }));
        try { if (acts.has(id)) await acts.get(id)({ still: reducedMotion() }); } catch (err) { console.warn('[ask]', id, err); }
        box.classList.remove('is-busy');
        box.classList.add('is-yes');
        btn.removeAttribute('aria-disabled');
        say(box, 'done');
        if (box.dataset.again) btn.textContent = box.dataset.again;
        if (box.hasAttribute('data-once')) {
            const had = box.contains(document.activeElement);
            box.classList.add('is-done');
            if (had) { const q = box.querySelector('[data-q]'); if (q) { q.tabIndex = -1; q.focus({ preventScroll: true }); } }
        }
    });
}
