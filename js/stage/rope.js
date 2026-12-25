/* Real hanging. A wire is a chain of points between two hooks; pegs hold on to points of the wire; a card or a tag
   hangs from its pegs. Every link keeps its length (position based dynamics), so nothing can come off the wire:
   push one card and the wire, its pegs and its neighbours all answer. No three.js here, so it can be tested alone.
   Units are model units; one card is about two of them high. */
const G = 34, STEP = 1 / 240, PASSES = 20, LINK = 0.24;
const point = (x, y, z, w) => ({ x, y, z, px: x, py: y, pz: z, w });
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* items: { kind: 'cert' (two pegs) or anything on a strap, x, a (peg distance from the middle), h, half } ; span: hook to hook */
export function line(items, span, sag = 0.08) {
    const wire = [], links = [], bodies = [];
    const tie = (a, b, d, soft = 1) => links.push({ a, b, d: d ?? Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), soft });
    const pegs = items.flatMap((it) => (it.kind === 'cert' ? [it.x - it.a, it.x + it.a] : [it.x])), stops = [-span / 2, ...pegs, span / 2];
    const long = 0.9965 + (8 / 3) * (sag / span) ** 2; // a little short: the wire is under tension
    stops.forEach((x, i) => {
        if (!i) { wire.push(point(x, 0, 0, 0)); return; }
        const from = stops[i - 1], n = Math.max(1, Math.round((x - from) / 0.45));
        for (let j = 1; j <= n; j++) {
            const p = point(from + ((x - from) * j) / n, 0, 0, i === stops.length - 1 && j === n ? 0 : 0.4);
            tie(wire.at(-1), p, ((x - from) / n) * long); wire.push(p);
        }
    });
    const on = (x) => wire.reduce((b, p) => (Math.abs(p.x - x) < Math.abs(b.x - x) ? p : b));
    items.forEach((it, i) => {
        const b = { it, i, peg: [], card: null, strap: null };
        if (it.kind === 'cert') {
            const [l, r] = [-1, 1].map((s) => { const p = on(it.x + s * it.a); b.peg.push(p); const q = point(p.x, -LINK, 0, 0.45); tie(p, q, LINK); return q; });
            const [c, d] = [l, r].map((q) => point(q.x, -LINK - it.h, 0, 0.45));
            tie(l, r); tie(c, d); tie(l, c); tie(r, d); tie(l, d); tie(r, c);
            b.card = [l, r, c, d];
        } else {
            const p = on(it.x), L = it.long || 1.1, s = [0.36, 0.73, 1].map((y) => point(p.x, -y * L, 0, y === 1 ? 0.45 : 0.9));
            tie(p, s[0]); tie(s[0], s[1]); tie(s[1], s[2]);
            const c = point(p.x - it.half, -L - it.h, 0, 0.45), d = point(p.x + it.half, -L - it.h, 0, 0.45);
            tie(s[2], c); tie(s[2], d); tie(c, d);
            b.peg.push(p); b.strap = s; b.card = [s[2], s[2], c, d];
        }
        bodies.push(b);
    });
    const all = [...new Set([...wire, ...links.flatMap((k) => [k.a, k.b])])], free = all.filter((p) => p.w);
    const low = bodies.flatMap((b) => b.card.slice(2).map((p) => ({ p, b })));
    let left = 0, calm = 0, time = 0;

    const step = (lift, air, drag) => {
        const keep = 1 - drag * STEP, hh = STEP * STEP;
        time += STEP;
        for (const p of free) {
            const vx = (p.x - p.px) * keep, vy = (p.y - p.py) * keep, vz = (p.z - p.pz) * keep;
            p.px = p.x; p.py = p.y; p.pz = p.z;
            p.x += vx; p.y += vy - (G + lift) * hh; p.z += vz;
        }
        // air against the cards while the page moves, a little different for each; a tag also untwists to face you
        for (const { p, b } of low) { p.z += air * (1 + 0.22 * Math.sin(b.i * 2.4 + time * 3)) * hh; p.x += air * 0.2 * Math.sin(b.i * 1.7 + time * 2.1) * hh; }
        for (const b of bodies) if (b.strap) { const [, , c, d] = b.card, t = (d.z - c.z) * 30 * hh; c.z += t; d.z -= t; }
        for (let n = 0; n < PASSES; n++) {
            for (const k of links) {
                const { a, b } = k, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1e-6, f = (l - k.d) / l / (a.w + b.w);
                a.x += dx * f * a.w; a.y += dy * f * a.w; a.z += dz * f * a.w;
                b.x -= dx * f * b.w; b.y -= dy * f * b.w; b.z -= dz * f * b.w;
            }
        }
        for (const { p } of low) if (p.z < -1.5) { p.z = -1.5; p.pz = p.z + (p.z - p.pz) * 0.3; } // the wall
    };
    const still = () => { for (const p of all) { p.px = p.x; p.py = p.y; p.pz = p.z; } };
    for (let i = 0; i < 700; i++) step(0, 0, 9); // hang quietly before anyone looks
    still();

    return {
        wire, bodies, links,
        /* one frame. lift: how much heavier the moving page makes things; air: wind against the cards. True while it moves. */
        move(dt, lift = 0, air = 0) {
            const wind = Math.abs(lift) + Math.abs(air) > 0.4;
            if (wind) calm = 0;
            if (calm > 0.35) return false;
            left = Math.min(0.05, left + dt);
            while (left >= STEP) { left -= STEP; step(clamp(lift, -0.72 * G, 1.4 * G), clamp(air, -26, 26), 1.25); }
            const fast = Math.max(...free.map((p) => Math.hypot(p.x - p.px, p.y - p.py, p.z - p.pz))) / STEP;
            calm = fast < 0.05 ? calm + dt : 0;
            if (calm > 0.35) still();
            return true;
        },
        /* a hand brushes item i: speed (x, z), and where on the card (-1 left to 1 right) */
        push(i, vx, vz, side = 0) {
            const b = bodies[i];
            calm = 0;
            b.card.forEach((p, n) => {
                const k = (n > 1 ? 1 : 0.25) * (1 + (n % 2 ? 1 : -1) * side * 0.7), s = Math.hypot(p.x - p.px, p.z - p.pz) / STEP;
                if (s > 9) return;
                p.px -= clamp(vx, -5, 5) * k * STEP; p.pz -= clamp(vz, -5, 5) * k * STEP;
            });
        },
        /* the worst stretch of any link, for tools/check.js */
        stretch: () => Math.max(...links.map((k) => Math.abs(Math.hypot(k.a.x - k.b.x, k.a.y - k.b.y, k.a.z - k.b.z) / k.d - 1))),
    };
}
