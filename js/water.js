/* water.js: a water surface behind the closing line. A drop falls on it every few seconds; on desktop the
   cursor trails a soft wake and a click drops a bigger one. A small 2D wave simulation (a height field)
   runs on a coarse grid, is shaded with one light into an ImageData and stretched by CSS, which keeps
   it smooth and cheap. It only runs while the contact section is on screen and the tab is visible;
   with reduced motion it draws one still frame of ripples. */
import { reducedMotion } from './ui.js';

export function init() {
    const section = document.getElementById('contact');
    const canvas = document.getElementById('water');
    if (!section || !canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    const still = reducedMotion();
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

    let cols = 0, rows = 0, cell = 5, a = null, b = null, img = null, px = null;
    function size() {
        const r = canvas.getBoundingClientRect();
        cell = Math.min(8, Math.max(4, r.width / 220));        // about 220 columns at any width keeps the cost flat
        const c = Math.max(8, Math.ceil(r.width / cell)), w = Math.max(8, Math.ceil(r.height / cell));
        if (c === cols && w === rows) return;
        cols = c; rows = w;
        a = new Float32Array(cols * rows); b = new Float32Array(cols * rows);
        canvas.width = cols; canvas.height = rows;
        img = ctx.createImageData(cols, rows);
        px = new Uint32Array(img.data.buffer);
    }

    function drop(x, y, r, s) {
        const cx = Math.round(x), cy = Math.round(y), rr = r * r;
        for (let j = -r; j <= r; j++) {
            for (let i = -r; i <= r; i++) {
                const d2 = i * i + j * j;
                if (d2 > rr) continue;
                const X = cx + i, Y = cy + j;
                if (X < 1 || Y < 1 || X >= cols - 1 || Y >= rows - 1) continue;
                a[Y * cols + X] -= s * (0.5 + 0.5 * Math.cos((Math.PI * Math.sqrt(d2)) / r));
            }
        }
    }

    function step() {
        const damp = 0.985;
        for (let y = 1; y < rows - 1; y++) {
            const o = y * cols;
            for (let x = 1; x < cols - 1; x++) {
                const i = o + x;
                b[i] = ((a[i - 1] + a[i + 1] + a[i - cols] + a[i + cols]) * 0.5 - b[i]) * damp;
            }
        }
        const t = a; a = b; b = t;
    }

    // light from the top left: slopes facing it glint cream, the others shade violet
    function render() {
        px.fill(0);
        for (let y = 1; y < rows - 1; y++) {
            const o = y * cols;
            for (let x = 1; x < cols - 1; x++) {
                const i = o + x;
                const L = (a[i - 1] - a[i + 1]) * 0.75 + (a[i - cols] - a[i + cols]) * 0.95;
                if (L > 0.015) {
                    const al = L / (L + 0.35);                                              // cream crests
                    px[i] = ((al * 150) << 24) | (234 << 16) | (246 << 8) | 255;          // ABGR: cream
                } else if (L < -0.015) {
                    const al = -L / (-L + 0.45);
                    px[i] = ((al * 170) << 24) | (130 << 16) | (30 << 8) | 38;            // ABGR: deep violet trough
                }
            }
        }
        ctx.putImageData(img, 0, 0);
    }

    size();
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (still) frozen(); }, 150); });

    // reduced motion: a few drops, let them spread, draw once
    function frozen() {
        a.fill(0); b.fill(0);
        drop(cols * 0.32, rows * 0.42, 4, 6);
        drop(cols * 0.68, rows * 0.58, 4, 5);
        for (let k = 0; k < 46; k++) step();
        render();
    }
    if (still) { frozen(); return; }

    let on = false, raf = 0, nextDrop = 0, last = 0;
    function frame(now) {
        raf = 0;
        if (!on || document.hidden) return;
        if (now >= nextDrop) {
            // mostly behind the heading, sometimes anywhere
            const wide = Math.random() < 0.35;
            const x = cols * (wide ? 0.08 + Math.random() * 0.84 : 0.22 + Math.random() * 0.56);
            const y = rows * (wide ? 0.1 + Math.random() * 0.8 : 0.22 + Math.random() * 0.4);
            drop(x, y, 4 + ((Math.random() * 2) | 0), 5.5 + Math.random() * 4);
            nextDrop = now + 1500 + Math.random() * 2200;
        }
        // keep the speed of the ripples steady even on 120 Hz screens
        const n = last ? Math.min(2, Math.round((now - last) / 16.7)) : 1;
        last = now;
        for (let k = 0; k < Math.max(1, n); k++) step();
        render();
        raf = requestAnimationFrame(frame);
    }
    const wake = () => { if (on && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => { on = es.some((e) => e.isIntersecting); if (on) { size(); wake(); } }, { rootMargin: '10% 0px' }).observe(section);
    } else { on = true; wake(); }
    document.addEventListener('visibilitychange', wake);

    if (fine) {
        let lx = -1, ly = -1, lt = 0;
        section.addEventListener('pointermove', (e) => {
            const now = performance.now();
            if (now - lt < 40) return;
            const r = canvas.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * cols, y = ((e.clientY - r.top) / r.height) * rows;
            if (lx >= 0 && Math.hypot(x - lx, y - ly) > 1.5) drop(x, y, 3, 0.9);
            lx = x; ly = y; lt = now;
        }, { passive: true });
        section.addEventListener('pointerdown', (e) => {
            if (e.target.closest('a, button')) return;
            const r = canvas.getBoundingClientRect();
            drop(((e.clientX - r.left) / r.width) * cols, ((e.clientY - r.top) / r.height) * rows, 5, 8);
        });
    }
}
