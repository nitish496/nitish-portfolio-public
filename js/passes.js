/* passes.js: how one section hands over to the next. Every section has a ground of its own colour behind the 3D, and each
   ground arrives in its own way, tied to the scroll: scroll back and it goes back. Two of them also bring something that
   passes in front of the 3D. Nothing here holds the scroll. With reduced motion a new ground simply comes up with its section. */
import { onReducedMotionChange, reducedMotion } from './ui.js';

const PAINTS = ['#ff5a1c', '#ffb02e', '#fff6ea', '#ff7fb0', '#7466ff'];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const el = (cls, parent, tag = 'div') => { const d = document.createElement(tag); d.className = cls; parent.append(d); return d; };
const move = (d, x, y, more = '') => { d.style.transform = `translate3d(${x}, ${y}, 0) ${more}`; };

const NS = 'http://www.w3.org/2000/svg';
const shape = (parent, cls, box, d, fill) => {
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', box); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('class', cls);
    p.setAttribute('d', d); p.setAttribute('fill', fill); s.append(p); parent.append(s);
    return s;
};
// the wavy line of paint n, drawn from left to right or back
const crest = (n, down = 0, back = false) => {
    const pts = [];
    for (let x = 0; x <= 1440; x += 24) pts.push(`${x} ${(60 + down + Math.sin(x * 0.0062 + n * 0.55) * 30 + Math.sin(x * 0.0121 + n * 0.9) * 13).toFixed(1)}`);
    return (back ? pts.reverse() : pts).join('L');
};
// a brush stroke with a dry end on both sides
const bristles = (seed) => {
    const r = (i) => { const v = Math.sin((i + seed) * 78.233) * 43758.5453; return v - Math.floor(v); }, N = 16;
    const side = (x, k, o) => Array.from({ length: N }, (_, i) => { const a = 4 + (92 * i) / N, b = 4 + (92 * (i + 1)) / N, q = x + k * (r(i + o) ** 2) * 38; return [`${q} ${a}`, `${q} ${b}`]; }).flat();
    return `M${side(40, -1, 0).concat(side(960, 1, 50).reverse()).join('L')}Z`;
};

/* A pass is made once with (ground, section) and gives back draw(p, y): p runs 0 to 1, y is where the section starts on the screen.
   With front, draw places the ground itself and gives back where its top is. */
const PASSES = {
    // the opening is painted over: five waves of the name's paint climb out from behind one another, in front of the 3D
    about: { from: 1.2, to: 0, front: true, make(g, sec) {
        const T = 135, last = PAINTS.length - 1, band = el('pass-front pass-waves', sec);
        const all = PAINTS.map((c, i) => shape(band, 'pass-wave', '0 0 1440 400', `M${crest(i)}L${crest(last, T - (last - i) * 5, true)}Z`, c));
        shape(g, 'pass-crest', '0 0 1440 400', `M${crest(last, T * 0.5)}L1440 400H0Z`, 'var(--g-about)'); // the ground's own edge has the same wave and stays under the last one
        return (p, y, H, W) => {
            const h = band.offsetHeight, up = ease(clamp((p - 0.12) / 0.6)), step = Math.min(H * 0.05, h * 0.19) * (W > 760 ? 1 : 0.6);
            all.forEach((s, i) => move(s, `${((p - 0.5) * (last - i) * (i % 2 ? 1.6 : -1.6)).toFixed(2)}%`, `${(-(last - i) * step * up).toFixed(1)}px`));
            g.firstChild.style.height = `${h}px`; g.firstChild.style.top = `${-h + 1}px`;
            const at = clamp(y + band.offsetTop + h, 0, H + h);
            move(g, '0', `${at}px`);
            return at;
        };
    } },
    // the rings of the planet open around the first build
    work: { from: 0.98, to: 0.2, make(g) {
        const rings = ['#ff7fb0', '#ffb02e', '#ff5a1c', ''].map((c) => { const r = el('pass-fill', g); if (c) r.style.background = c; else r.classList.add('pass-night'); return r; });
        return (p, y, H, W) => {
            const wide = clamp(W * 0.02, 9, 26), R = Math.hypot(W, H) + wide * 4, r0 = ease(p) * R, cx = W > 760 ? W * 0.68 : W * 0.5;
            rings.forEach((r, i) => { r.style.clipPath = `circle(${Math.max(0, r0 - i * wide).toFixed(1)}px at ${cx}px ${(H * 0.96).toFixed(1)}px)`; });
        };
    } },
    // written with a marker, so the wall is filled in with one, from both sides
    more: { from: 0.95, to: 0.12, make(g) {
        const N = 7, rows = Array.from({ length: N }, (_, i) => {
            const r = shape(g, 'pass-stroke', '0 0 1000 100', bristles(i * 31), i % 2 ? 'var(--g-more-2)' : 'var(--g-more)');
            r.style.top = `${(i * 100) / N - 3}%`; r.style.height = `${100 / N + 6}%`;
            return r;
        });
        return (p) => rows.forEach((r, i) => { const q = ease(clamp(p * 1.9 - (N - 1 - i) * 0.15)); move(r, `${((1 - q) * (i % 2 ? 112 : -112)).toFixed(2)}%`, '0'); });
    } },
    // a screen switching over: squares flip to black in no strict order, a few in colour on the way
    proof: { from: 1, to: 0.12, make(g) {
        const c = el('pass-tiles', g, 'canvas'), x = c.getContext('2d'); let cols = 0, rows = 0, at = [], had = -1;
        return (p, y, H, W) => {
            const n = W > 760 ? 26 : 12, m = Math.ceil((n * H) / W);
            if (n !== cols || m !== rows) { cols = c.width = n; rows = c.height = m; had = -1; at = Array.from({ length: n * m }, (_, i) => { const r = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (1 - Math.floor(i / n) / m) * 0.62 + (r - Math.floor(r)) * 0.3; }); }
            if (p === had) return;
            had = p; x.clearRect(0, 0, cols, rows);
            at.forEach((t, i) => { if (p < t) return; const fresh = p - t < 0.05 && i % 3 === 0; x.fillStyle = fresh ? PAINTS[i % 5] : '#0d1020'; x.fillRect(i % cols, Math.floor(i / cols), 1, 1); });
        };
    } },
    // a strip of cloth with pinked edges is laid over the keyboard, a little crooked until it is down
    journey: { from: 1.2, to: 0.25, front: true, make(g, sec) {
        const band = el('pass-front pass-cloth', sec), top = [], low = [];
        for (let i = 0; i <= 48; i++) { top.push(`${i * 30} 18L${i * 30 + 15} 0`); low.unshift(`${i * 30 + 15} 200L${i * 30} 182`); }
        const s = shape(band, 'pass-sheet', '0 0 1440 200', `M${top.join('L')}L${low.join('L')}Z`, 'var(--g-journey-2)');
        for (const at of [40, 160]) { const seam = document.createElementNS(NS, 'path'); for (const [k, v] of [['d', `M0 ${at}H1440`], ['fill', 'none'], ['stroke', '#ffb02e'], ['stroke-width', '4'], ['stroke-dasharray', '16 11']]) seam.setAttribute(k, v); s.append(seam); }
        return (p, y, H, W) => {
            const q = 1 - (1 - p) ** 2, h = band.offsetHeight, lift = (1 - q) * H * 0.22;
            move(s, '0', `${lift.toFixed(1)}px`, `rotate(${(-(1 - q) * Math.atan((h * 0.55) / W)).toFixed(4)}rad)`);
            const at = clamp(y + band.offsetTop + lift + h * 0.5, 0, H + h);
            move(g, '0', `${at}px`);
            return at;
        };
    } },
    // the flap of an airmail envelope folds up behind the letter
    contact: { from: 0.98, to: 0.22, make(g) {
        const mail = el('pass-fill pass-mail', g), ink = el('pass-fill pass-iris', g);
        return (p, y, H, W) => {
            document.documentElement.classList.toggle('flap', y < H * 0.98); // small print on the violet turns to the full cream
            const tip = ease(clamp(p * 1.25)), side = ease(clamp(p * 1.35 - 0.35)), edge = Math.min(26, W * 0.03);
            const flap = (o) => `polygon(0 101%, 0 ${(H * (1 - side) + o).toFixed(1)}px, 50% ${(H * (1 - tip) + o).toFixed(1)}px, 100% ${(H * (1 - side) + o).toFixed(1)}px, 100% 101%)`;
            mail.style.clipPath = flap(0); ink.style.clipPath = p >= 1 ? 'none' : flap(edge);
        };
    } },
};

export function init() {
    const box = document.createElement('div');
    box.className = 'grounds'; box.setAttribute('aria-hidden', 'true');
    const list = Object.entries(PASSES).map(([id, q]) => {
        const sec = document.getElementById(id);
        if (!sec) return null;
        const g = el(`ground ground--${id}`, box);
        return { id, sec, g, front: q.front, from: q.from, to: q.to, draw: q.make(g, sec), y: 0, p: -1 };
    }).filter(Boolean);
    document.body.prepend(box);
    let still = reducedMotion(), W = 1, H = 1, raf = 0;
    const draw = () => {
        raf = 0;
        const now = list.map((q) => { const y = q.y - scrollY; return { q, y, p: still ? (y <= 1 ? 1 : y < H ? 0.5 : 0) : clamp((q.from - y / H) / (q.from - q.to)) }; });
        for (const { q, y, p } of now) {
            // a ground with a band in front moves with the page until it has reached the top, however far its band has come
            if (q.front) { if (p !== q.p || (p > 0 && !(q.down && y < -H))) q.down = q.draw(still ? 1 : p, y, H, W) <= 0; }
            else {
                if (still) { q.draw(1, y, H, W); move(q.g, '0', `${clamp(y, 0, H)}px`); } else if (p !== q.p || (p > 0 && p < 1)) q.draw(p, y, H, W);
                q.down = p >= 1;
            }
            q.p = p;
        }
        const full = now.findLastIndex(({ q, p }) => p > 0 && q.down); // the last one that covers the screen hides those before it
        now.forEach(({ q, p }, i) => {
            const on = p > 0 && i >= full;
            if (on !== q.on) { q.on = on; q.g.style.visibility = on ? 'visible' : 'hidden'; }
        });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const measure = () => {
        W = document.documentElement.clientWidth; H = box.offsetHeight || innerHeight;
        for (const q of list) { q.y = q.sec.getBoundingClientRect().top + scrollY; q.p = -1; q.down = false; }
        ask();
    };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', measure);
    addEventListener('stage-ready', measure);
    new ResizeObserver(measure).observe(document.getElementById('main'));
    onReducedMotionChange((v) => { still = v; for (const q of list) q.g.style.transform = ''; measure(); });
    measure();
    document.documentElement.classList.add('passes');
}
