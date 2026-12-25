/* scenery.js: what stands behind every object. Each one is a small scene cut from thick card, in layers with real
   shadows between them, and about the project in front of it. sway(v) moves the layers as the page scrolls. */
import { BoxGeometry, CircleGeometry, Color, ExtrudeGeometry, Shape, SphereGeometry } from '../../vendor/three.custom.min.js';
import { bolts, box, circle, cyl, face, group, many, metal, paint, part, print, ring } from './kit.js';

const TAU = Math.PI * 2, DEEP = '#14123a', PAPER = '#fff6ea';
const mix = (a, b, t) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;
const card = (c, rough = 0.8) => paint(c, rough);
const around = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU, i));
const P = (r, a, x = 0, y = 0) => ({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r });
/* a sheet of card cut to a line of points; holes are more lines */
const sheet = (pts, mat, z = 0, depth = 0.1, holes = []) => {
    const s = new Shape(pts); s.holes = holes.map((h) => new Shape(h));
    const m = part(new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 2, curveSegments: 12 }), mat, 0, 0, z);
    m.castShadow = m.receiveShadow = true;
    return m;
};
const disk = (r, x = 0, y = 0, n = 72) => around(n, (a) => P(r, a, x, y));
/* petals or scallops: the edge goes in and out n times */
const wavy = (r, n, d) => around(n * 14, (a) => P(r + d * Math.cos(a * n), a));
const cog = (r, n, d) => around(n, (a) => { const s = TAU / n; return [P(r, a - s * 0.31), P(r + d, a - s * 0.19), P(r + d, a + s * 0.19), P(r, a + s * 0.31)]; }).flat();
const star = (r, n, d) => around(n * 2, (a, i) => P(i % 2 ? r - d : r, a));
/* a landscape: everything inside the circle that lies below the line f(x) */
const land = (r, f, n = 90) => {
    const top = [], low = [];
    for (let i = 0; i <= n; i++) { const x = -r + (2 * r * i) / n, e = Math.sqrt(Math.max(0, r * r - x * x)), y = Math.min(f(x), e); if (y > -e + 0.004) { top.push({ x, y }); low.push({ x, y: -e }); } }
    return top.concat(low.reverse());
};
const cloud = (x, y, s, mat, z) => { const pts = []; for (const [cx, cy, r, a0, a1] of [[-0.42, 0, 0.2, 4.71, 2.2], [-0.16, 0.16, 0.28, 3.0, 0.9], [0.22, 0.1, 0.24, 2.2, 0.4], [0.48, -0.02, 0.18, 1.5, -1.57]]) for (let i = 0; i <= 10; i++) { const a = a0 + ((a1 - a0) * i) / 10; pts.push({ x: x + (cx + Math.cos(a) * r) * s, y: y + (cy + Math.sin(a) * r) * s }); } return sheet(pts, mat, z, 0.09); };
const words = (r, w, draw) => { const m = print(w, w, draw); m.roughness = 0.85; m.transparent = true; m.depthWrite = false; const f = part(new CircleGeometry(r, 72), m); f.castShadow = false; return f; };

const SCENES = {
    /* the voice: a ring of sound around a stepped dial */
    jarvis: (r, c) => {
        const n = 60;
        const spin = group(...[0, 1, 2].map((k) => many(new BoxGeometry(0.22 + k * 0.13, 0.09, 0.14), card([mix(c, PAPER, 0.42), '#ffb02e', '#ff7fb0'][k]), around(n, (a, i) => [i, a]).filter(([i]) => { const v = Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.23)); return (v > 0.62 ? 2 : v > 0.3 ? 1 : 0) === k; }).map(([, a]) => { const q = P(r * 0.93 + 0.09 + k * 0.065, a); return [q.x, q.y, 0.1, 0, 0, a]; }))));
        const orbit = group(ring(r * 0.62, 0.02, metal('#ffb02e'), 0, 0, 0.42), part(new SphereGeometry(0.1, 18, 14), paint('orange', 0.25), r * 0.62, 0, 0.42), part(new SphereGeometry(0.06, 14, 10), paint('blue', 0.25), -r * 0.62, 0, 0.42));
        const g = group(sheet(disk(r * 0.97), card(mix(c, DEEP, 0.35)), 0), sheet(disk(r * 0.86), card(c), 0.12), sheet(disk(r * 0.7), card(mix(c, DEEP, 0.2)), 0.24), sheet(disk(r * 0.5), card(mix(c, PAPER, 0.18)), 0.36), spin, orbit);
        g.sway = (v) => { spin.rotation.z = v * 0.9; orbit.rotation.z = -v * 2.2 + 0.6; };
        return g;
    },
    /* paper: applications in a fan, a page that has been read, and a very large clip */
    'ai-career-copilot': (r, c) => {
        const w = r * 1.3, h = r * 1.66, page = (mat, z, d = 0.05) => box(w, h, d, mat, 0, 0, z, 0.02), tones = [mix(c, DEEP, 0.45), mix(c, DEEP, 0.25), '#ffb02e', c, mix(c, PAPER, 0.45)];
        const leaves = tones.map((t, i) => group(page(card(t), i * 0.09)));
        const text = print(520, 664, (x, W, H) => { x.fillStyle = mix(c, PAPER, 0.45); x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(80,16,70,.5)'; x.font = "400 34px 'Special Elite', monospace"; for (let i = 0; i < 15; i++) x.fillText(['AI Career Copilot', 'Career Copilot AI', 'Copilot AI Career'][i % 3], 34 - (i % 2) * 8, 64 + i * 41); x.fillStyle = 'rgba(255,176,46,.75)'; for (const [a, b, k] of [[30, 236, 190], [120, 400, 230], [30, 523, 160]]) x.fillRect(a, b, k, 34); });
        const sheetText = face(w * 0.96, h * 0.97, text, 0, 0, 0.392); leaves[4].add(sheetText);
        const wire = metal('#ffb02e', 0.25), clip = group(ring(0.17, 0.035, wire, 0, 0.42, 0), box(0.05, 0.8, 0.05, wire, -0.17, 0.02, 0, 0.02), box(0.05, 0.66, 0.05, wire, 0.17, 0.09, 0, 0.02), ring(0.125, 0.035, wire, 0.045, -0.26, 0));
        clip.position.set(-w * 0.28, h * 0.46, 0.46); leaves[4].add(clip);
        const g = group(...leaves);
        g.sway = (v) => leaves.forEach((l, i) => { l.rotation.z = (2 - i) * (0.27 + v * 0.16) + 0.04; l.position.x = (i - 2) * 0.1; });
        return g;
    },
    /* the market: ridges that are price lines, under a pale sun */
    'cwt-x-sentiment-agent': (r, c) => {
        const walk = (seed, amp, base, lean) => (x) => base + lean * x + amp * (Math.sin(x * 2.1 + seed) * 0.55 + Math.sin(x * 5.3 + seed * 2.7) * 0.3 + Math.sin(x * 13 + seed * 5) * 0.12);
        const grid = words(r * 0.96, 512, (x, W) => { x.strokeStyle = 'rgba(120,52,0,.3)'; x.lineWidth = 2; for (let i = 0; i < 17; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, W); x.moveTo(0, i * 32); x.lineTo(W, i * 32); x.stroke(); } }); grid.position.z = 0.125;
        const f = [walk(1.2, 0.62, r * 0.42, 0.16), walk(3.4, 0.5, r * 0.02, -0.12), walk(5.1, 0.42, -r * 0.4, 0.1)];
        const hills = [['#ff8a3c', 0.93], ['#e2481a', 0.95], ['#4a2a78', 0.97]].map(([k, s], i) => group(sheet(land(r * s, f[i], 120), card(k), 0.16 + i * 0.17, 0.08)));
        const beads = many(new SphereGeometry(0.055, 12, 10), card(PAPER, 0.4), Array.from({ length: 15 }, (_, i) => { const x = -r * 0.8 + i * r * 0.114; return [x, f[0](x) + 0.06, 0.3]; }));
        hills[0].add(beads);
        const sun = sheet(disk(r * 0.3), card(PAPER), 0.13, 0.06), g = group(sheet(disk(r), card(mix(c, DEEP, 0.3)), -0.06, 0.05), sheet(disk(r * 0.97), card(c), 0), grid, sun, ...hills, bolts(circle(16, r * 0.985, 0.11), 0.045));
        g.sway = (v) => { sun.position.set(-r * 0.36 - v * 0.7, r * 0.6 - v * v * 0.6, 0); hills.forEach((h, i) => { h.position.y = -Math.abs(v) * 0.12 * (3 - i); h.rotation.z = v * 0.05 * (i - 1); }); };
        return g;
    },
    /* the harbour through a porthole */
    'harbor-downloads': (r, c) => {
        const waves = [['#a99fff', -0.02, 5], ['#7466ff', -0.24, 4], ['#4a3cd6', -0.48, 5.6]].map(([k, y, n], i) => group(sheet(land(r * 0.9, (x) => r * y + 0.075 * Math.sin(x * n + i * 2) + 0.03 * Math.sin(x * n * 2.3)), card(k), 0.2 + i * 0.13, 0.07)));
        const sun = group(sheet(disk(r * 0.36), card('#ff5a1c'), 0.1, 0.05), sheet(disk(r * 0.27), card('#ff7a3c'), 0.16, 0.03)), far = cloud(-r * 0.5, r * 0.5, 1.2, card(PAPER), 0.2), close = cloud(r * 0.74, r * 0.66, 1.5, card(mix(c, PAPER, 0.75)), 0.42);
        const gull = (x, y, s) => sheet([[-1, 0.2], [-0.5, 0.46], [0, 0.08], [0.5, 0.46], [1, 0.2], [0.5, 0.3], [0, -0.1], [-0.5, 0.3]].map(([a, b]) => ({ x: x + a * s, y: y + b * s })), card('#4a3cd6'), 0.24, 0.02), birds = group(gull(0.05, r * 0.66, 0.2), gull(0.5, r * 0.5, 0.14), gull(-0.3, r * 0.76, 0.12));
        const g = group(sheet(disk(r * 0.94), card(c), 0), sun, far, birds, ...waves, sheet(disk(r * 1.03), card('#e9a06c'), 0.02, 0.5, [disk(r * 0.89)]), ring(r * 0.93, 0.05, metal('#ffb02e', 0.28), 0, 0, 0.55), bolts(circle(18, r * 0.965, 0.55), 0.06, metal('#dcd6e2')), close);
        g.sway = (v) => { waves.forEach((w, i) => { w.rotation.z = v * (i % 2 ? -0.16 : 0.16); }); sun.position.set(r * 0.2, r * 0.2 - v * 0.7, 0); far.position.x = v * 0.7; close.position.x = -v * 0.5; birds.position.set(v * 0.9, Math.abs(v) * 0.3, 0); };
        return g;
    },
    /* the lens: nine blades that open and close */
    'still-photo-archive': (r, c) => {
        const n = 9, blade = [], tones = [c, mix(c, DEEP, 0.16), '#ff7a3c'];
        for (let i = 0; i <= 12; i++) blade.push(P(r * 0.93, 0.95 * (i / 12) - 0.1)); blade.push({ x: r * 0.22, y: r * 0.3 }, { x: r * 0.3, y: -r * 0.04 });
        const blades = around(n, (a, i) => { const b = group(sheet(blade, card(tones[i % 3], 0.55), 0.12 + i * 0.022, 0.03)); b.rotation.z = a; return b; }), iris = group(...blades);
        const scale = words(r * 1.1, 1024, (x, W) => { x.translate(W / 2, W / 2); x.fillStyle = PAPER; x.strokeStyle = PAPER; x.textAlign = 'center'; for (let i = 0; i < 120; i++) { x.save(); x.rotate((i / 120) * TAU); x.fillRect(-2, -W * 0.492, 4, i % 10 ? 14 : 30); x.restore(); } x.font = "italic 700 46px 'Bodoni Moda', serif"; ['1.8', '2.8', '4', '5.6', '8', '11', '16', 'STILL', '30', '60', '125', '250'].forEach((t, i) => { x.save(); x.rotate((i / 12) * TAU + 0.13); x.fillText(t, 0, -W * 0.448); x.restore(); }); });
        scale.position.z = 0.43; const dial = group(sheet(disk(r * 1.12), card('#2a2870', 0.5), 0, 0.4, [disk(r * 0.93)]), scale);
        const g = group(sheet(disk(r * 0.95), card('#7a1f04'), -0.02, 0.06), sheet(disk(r * 0.5), card('#ffb02e'), 0.05, 0.03), iris, dial, ring(r * 0.93, 0.03, metal(), 0, 0, 0.42), many(new BoxGeometry(0.1, 0.09, 0.42), card('#14123a', 0.6), around(60, (a) => { const q = P(r * 1.14, a); return [q.x, q.y, 0.2, 0, 0, a]; })));
        scale.renderOrder = 1;
        g.sway = (v) => { iris.rotation.z = v * 0.8; blades.forEach((b, i) => { b.children[0].rotation.z = -Math.abs(v) * 0.32; }); dial.rotation.z = -v * 0.7; };
        return g;
    },
    /* the machine: three wheels that really mesh */
    sprinix: (r, c) => {
        const wheel = (R, n, col, z, holes = 6) => { const d = (R * TAU) / n / 3.1; return group(sheet(cog(R, n, d), card(col, 0.6), z, 0.14, holes ? around(holes, (a) => disk(R * 0.17, ...Object.values(P(R * 0.62, a)), 24)) : []), sheet(disk(R * 0.26), metal('#dcd6e2', 0.4), z + 0.14, 0.06), bolts(circle(6, R * 0.17, z + 0.24), 0.035)); };
        const big = wheel(r * 0.9, 36, c, 0.06), a = wheel(r * 0.4, 16, '#ffb02e', 0.1, 5), b = wheel(r * 0.3, 12, '#ff7fb0', 0.1, 4), back = sheet(disk(r * 0.82), card(mix(c, DEEP, 0.5)), -0.06, 0.06);
        const reach = (R, t) => { const q = P(r * 0.9 + R + 0.09, t); return [q.x, q.y, 0]; };
        a.position.set(...reach(r * 0.4, 2.35)); b.position.set(...reach(r * 0.3, 0.72));
        const g = group(back, big, a, b);
        g.sway = (v) => { big.rotation.z = v; a.rotation.z = -v * 36 / 16 + 0.1; b.rotation.z = -v * 3 + 0.13; };
        return g;
    },
    /* a stamp, as big as the postbox, with its postmark */
    post: (r) => {
        const w = r * 0.86, h = r * 1.02, edge = [], bite = (x0, y0, x1, y1, n) => { const dx = (x1 - x0) / n, dy = (y1 - y0) / n, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; for (let i = 0; i < n; i++) for (let k = 0; k <= 6; k++) { const t = k / 6, d = t < 0.22 || t > 0.78 ? 0 : Math.sin(((t - 0.22) / 0.56) * Math.PI) * 0.075; edge.push({ x: x0 + dx * (i + t) + nx * d, y: y0 + dy * (i + t) + ny * d }); } };
        bite(-w, -h, w, -h, 13); bite(w, -h, w, h, 15); bite(w, h, -w, h, 13); bite(-w, h, -w, -h, 15);
        const scene = land(r * 0.8, (x) => -r * 0.18 + 0.2 * Math.sin(x * 1.7 + 1)), near = land(r * 0.8, (x) => -r * 0.42 + 0.16 * Math.sin(x * 2.3 + 4));
        const mark = words(r * 0.62, 512, (x, W) => { const m = W / 2; x.strokeStyle = x.fillStyle = 'rgba(255,246,234,.85)'; for (const [q, l] of [[238, 9], [214, 4], [136, 6]]) { x.lineWidth = l; x.beginPath(); x.arc(m, m, q, 0, 7); x.stroke(); } x.font = "700 40px 'Funnel Display', sans-serif"; x.textAlign = 'center'; [...'Andhra Pradesh, India, 2026, '].forEach((t, i, a) => { x.save(); x.translate(m, m); x.rotate((i / a.length) * TAU - 1.2); x.fillText(t, 0, -162); x.restore(); }); x.font = "700 60px 'Funnel Display', sans-serif"; x.fillText('Open to', m, m - 4); x.font = "600 40px 'Funnel Display', sans-serif"; x.fillText('internships', m, m + 46); });
        mark.position.set(-w * 0.62, h * 0.72, 0.62); mark.rotation.z = 0.25;
        const sun = sheet(disk(r * 0.27), card('#ff5a1c'), 0.16, 0.05), one = cloud(w * 0.42, h * 0.62, 1.3, card(PAPER), 0.3), plane = group(sheet([{ x: -0.5, y: 0.02 }, { x: 0.62, y: 0.34 }, { x: -0.06, y: -0.16 }], card(PAPER), 0, 0.02), sheet([{ x: -0.06, y: -0.16 }, { x: 0.62, y: 0.34 }, { x: 0.1, y: -0.46 }], card('#d9cdf4'), 0.03, 0.02)); plane.position.set(w * 0.9, h * 0.98, 0.6);
        const g = group(sheet(edge, card(PAPER, 0.9), 0, 0.08), box(w * 1.8, h * 1.82, 0.06, card('#a99fff'), 0, 0, 0.11, 0.02), sun, one, group(sheet(scene, card('#ff7fb0'), 0.22, 0.05)), group(sheet(near, card('#ffb02e'), 0.32, 0.05)), mark, plane);
        g.rotation.z = -0.05;
        g.sway = (v) => { sun.position.set(-w * 0.25, h * 0.3 - v, 0); one.position.x = v * 0.8; plane.position.set(w * 0.9 - v * 1.4, h * 0.98 - v * 0.6, 0.6); };
        return g;
    },
    /* calm: three flowers of petals, one inside the other */
    'wellbeing-companion': (r, c) => {
        const f = [[0.92, 9, mix(c, DEEP, 0.3)], [0.74, 9, c], [0.52, 9, mix(c, PAPER, 0.35)], [0.3, 9, '#ffb02e']].map(([s, n, k], i) => group(sheet(wavy(r * s, n, r * 0.09 * (1 - i * 0.18)), card(k), i * 0.15, 0.08))), g = group(...f);
        g.sway = (v) => f.forEach((q, i) => { q.rotation.z = (i % 2 ? -1 : 1) * v * 0.8 + i * 0.35; });
        return g;
    },
    /* cells of a hive, at different heights */
    leetcode: (r, c) => {
        const hex = (q, s) => around(6, (a) => P(s, a + TAU / 12, q.x, q.y)), s = r * 0.37, spots = [{ x: 0, y: 0 }, ...around(6, (a) => P(s * 1.78, a)), P(s * 3.08, TAU / 12 + TAU / 3), P(s * 3.08, -TAU / 12)];
        const cells = spots.map((q, i) => sheet(hex(q, s * 0.98), card([c, mix(c, DEEP, 0.28), mix(c, PAPER, 0.4), c, '#ffb02e', mix(c, DEEP, 0.14), mix(c, PAPER, 0.25), '#7466ff', mix(c, DEEP, 0.4)][i]), 0, 0.12)), g = group(...cells);
        g.sway = (v) => cells.forEach((m, i) => { m.position.z = 0.16 + 0.16 * Math.sin(i * 1.9 + v * 4); });
        return g;
    },
    /* the record shines */
    aura: (r, c) => {
        const a = group(sheet(star(r * 1.06, 22, r * 0.2), card('#ff5a1c'), 0, 0.07)), b = group(sheet(star(r * 0.92, 22, r * 0.17), card(c), 0.12, 0.07)), rings = [0.68, 0.56, 0.44].map((s, i) => sheet(disk(r * s), card(['#ff7fb0', PAPER, '#7466ff'][i]), 0.23 + i * 0.09, 0.05)), g = group(a, b, ...rings);
        g.sway = (v) => { a.rotation.z = v * 0.8; b.rotation.z = -v * 0.8 + 0.14; };
        return g;
    },
    /* a term's sunrise in arches */
    'semester-console': (r, c) => {
        const arch = (w, top) => [{ x: -w, y: -r * 0.86 }, { x: w, y: -r * 0.86 }, ...Array.from({ length: 25 }, (_, i) => P(w, (i / 24) * Math.PI, 0, top))], a = [[0.94, mix(c, DEEP, 0.35)], [0.8, c], [0.64, '#ffb02e'], [0.48, PAPER], [0.33, '#7466ff']].map(([w, k], i) => sheet(arch(r * w, 0), card(k), i * 0.12, 0.08)), sun = sheet(disk(r * 0.17), card('#ff5a1c'), 0.62, 0.05), g = group(...a, sun);
        g.sway = (v) => { sun.position.set(-v * 0.5, r * 0.62 - Math.abs(v) * 0.7, 0); a.forEach((m, i) => { m.position.z = i * Math.abs(v) * 0.06; }); };
        return g;
    },
    /* the street behind the house, in the evening */
    'rent-tracker': (r, c) => {
        const roofs = (seed, base) => (x) => { const i = Math.floor((x + r) / (r * 0.21)); return base + r * 0.1 * ((i * 7 + seed) % 5) + ((i + seed) % 3 ? 0 : 0.12 * (1 - Math.abs((((x + r) / (r * 0.21)) % 1) * 2 - 1))); };
        const back = sheet(land(r * 0.95, roofs(1, -r * 0.02), 200), card(mix(c, DEEP, 0.38)), 0.12, 0.06), front = sheet(land(r * 0.95, roofs(3, -r * 0.34), 200), card('#3a2f9a'), 0.26, 0.06), lit = [];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i * 5 + j * 3) % 4) lit.push([-r * 0.78 + i * r * 0.21, -r * 0.62 + j * r * 0.13, 0.35]);
        const moon = sheet(disk(r * 0.19), card(PAPER), 0.1, 0.05), puff = cloud(-r * 0.6, r * 0.52, 1.0, card(PAPER), 0.4), two = cloud(r * 0.72, r * 0.3, 0.8, card(mix(c, PAPER, 0.6)), 0.4), g = group(sheet(disk(r * 0.97), card(c), 0), moon, back, front, many(new BoxGeometry(0.07, 0.09, 0.02), card('#ffb02e', 0.5), lit), puff, two);
        g.sway = (v) => { moon.position.set(r * 0.3 + v * 0.4, r * 0.62, 0); puff.position.x = v * 0.8; two.position.x = -v * 0.8; back.position.x = v * 0.1; };
        return g;
    },
    /* a rosette, as pinned on a winner */
    'vision-ballot': (r, c) => {
        const pleat = group(sheet(cog(r * 0.84, 40, r * 0.08), card('#ff5a1c'), 0.1, 0.06), many(new BoxGeometry(r * 0.3, 0.03, 0.05), card('#c93c06'), around(40, (a) => { const q = P(r * 0.72, a); return [q.x, q.y, 0.19, 0, 0, a]; }))), tail = (s) => { const t = sheet([{ x: -0.24, y: 0 }, { x: 0.24, y: 0 }, { x: 0.24, y: -r * 1.05 }, { x: 0, y: -r * 0.9 }, { x: -0.24, y: -r * 1.05 }], card('#7466ff'), 0, 0.05); t.rotation.z = s * 0.42; return t; };
        const inner = group(sheet(wavy(r * 0.56, 20, 0.04), card(c), 0.24, 0.06)), g = group(tail(1), tail(-1), pleat, inner, sheet(disk(r * 0.42), card(PAPER), 0.36, 0.04));
        g.sway = (v) => { pleat.rotation.z = v * 0.5; inner.rotation.z = -v * 0.8; };
        return g;
    },
};
export const backdrop = (id, colour, r) => {
    const g = SCENES[id](r, colour);
    g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
    g.sway(0);
    return g;
};

/* ---------- the opening ---------- */
/* the planet behind the name: a banded gas giant with a ring in the five paints, a few card stars on the wall around it,
   and one that shoots past now and then. shoot(0..1) moves that one. */
export const starShape = (r = 1, d = 0.7) => new ExtrudeGeometry(new Shape(star(r, 4, d)), { depth: 0.12, bevelEnabled: false });
export const planet = () => {
    const skin = print(1024, 512, (c, w, h) => {
        const bands = [['#2a2388', 0], ['#3b31b4', 0.1], ['#5546dc', 0.21], ['#7466ff', 0.29], ['#4a3cd6', 0.36], ['#ff7fb0', 0.45], ['#a99fff', 0.49], ['#4a3cd6', 0.56], ['#ffb02e', 0.65], ['#5546dc', 0.685], ['#3b31b4', 0.78], ['#2a2388', 0.9]];
        bands.forEach(([col, y0], n) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) { const a = (x / w) * TAU; c.lineTo(x, n ? h * y0 + Math.sin(a * 3 + n * 1.7) * 7 + Math.sin(a * 7 + n) * 3 : 0); } c.lineTo(w, h); c.fill(); });
        for (const [k, col] of [[1, '#ffb02e'], [0.68, '#ff5a1c'], [0.34, '#fff6ea']]) { c.fillStyle = col; c.beginPath(); c.ellipse(w * 0.7, h * 0.4, 58 * k, 25 * k, -0.08, 0, TAU); c.fill(); }
    });
    skin.roughness = 0.5; skin.map.wrapS = 1000;
    const ball = part(new SphereGeometry(0.62, 64, 40), skin); ball.rotation.y = -1.35;
    const rings = group(...[[0.86, '#fff6ea', 0.022], [0.925, '#ffb02e', 0.03], [1.0, '#ff7fb0', 0.024], [1.06, '#ff5a1c', 0.012]].map(([r, c, t]) => ring(r, t, paint(c, 0.4), 0, 0, 0, 'z', 96)));
    rings.children.forEach((m) => { m.scale.z = 0.35; }); rings.rotation.x = 1.27;
    const lean = group(ball, rings); lean.rotation.z = 0.32; lean.scale.z = 0.5; lean.position.z = 0.42;
    const spots = [[-1.5, 0.12, 0.05], [-1.22, 0.62, 0.032], [-0.95, 0.3, 0.022], [-1.95, 0.42, 0.028], [1.22, 0.5, 0.045], [1.42, -0.12, 0.024], [0.95, 0.72, 0.026], [-2.4, 0.16, 0.034], [-0.72, 0.78, 0.036], [-1.7, -0.3, 0.022]];
    const sky = many(starShape(), paint('paper', 0.6), spots.map(([x, y, r], i) => [x, y, 0.03, 0, 0, i * 0.3, r]));
    const trail = paint('yellow', 0.5).clone(); trail.transparent = true; trail.opacity = 0.8;
    const comet = group(part(starShape(0.06, 0.042), paint('paper', 0.4)), ...[0.3, 0.22, 0.14].map((l, i) => box(l, 0.012, 0.01, trail, l / 2 + 0.05 + i * 0.02, (i - 1) * 0.03, 0, 0.004)));
    comet.rotation.z = 0.42; comet.visible = false;
    const g = group(lean, sky, comet);
    g.sway = (v) => { ball.rotation.y = -1.35 + v * 1.4; lean.rotation.z = 0.32 + v * 0.12; };
    g.shoot = (t) => { comet.visible = t > 0 && t < 1; comet.position.set(1.3 - t * 3.6, 0.95 - t * 1.6, 0.06); comet.scale.setScalar(Math.sin(Math.PI * Math.min(1, t)) || 0.001); };
    return g;
};
/* one pot of paint for the wire: tin, lid rim, handle and a run of paint down the side */
export const pot = (col, long) => {
    const tin = metal('#dcd6e2', 0.34), wet = paint(col, 0.18), label = paint(col, 0.5);
    const can = group(cyl(0.4, 0.74, tin, 0, -0.78, 0), cyl(0.406, 0.4, label, 0, -0.82, 0), cyl(0.409, 0.05, paint('deep', 0.6), 0, -0.95, 0), ring(0.4, 0.028, tin, 0, -0.41, 0, 'y'), ring(0.4, 0.022, tin, 0, -1.15, 0, 'y'), cyl(0.37, 0.03, wet, 0, -0.42, 0), cyl(0.05, 0.1, tin, -0.42, -0.5, 0, 'x'), cyl(0.05, 0.1, tin, 0.42, -0.5, 0, 'x'));
    for (const [a, l, w] of [[1.2, 0.42, 0.055], [1.55, 0.62, 0.07], [1.95, 0.3, 0.05], [0.7, 0.22, 0.045]]) { const x = Math.cos(a) * 0.405, z = Math.sin(a) * 0.405; can.add(cyl(w, l, wet, x, -0.42 - l / 2, z), part(new SphereGeometry(w * 1.25, 14, 12), wet, x, -0.42 - l, z)); }
    const bail = part(ring(0.42, 0.018, tin, 0, 0, 0).geometry, tin, 0, -0.42, 0); can.add(bail);
    const obj = group(can), peg = group(ring(0.07, 0.022, metal('dark'), 0, 0, 0.0, 'z', 18)), cord = [0, 1, 2].map(() => cyl(0.016, long / 3 + 0.02, paint('paper', 0.9), 0, -long / 6, 0));
    return { obj, pegs: [peg], strap: cord.map((q) => group(q)), parts: [], kind: 'pot', half: 0.4, h: 1.1, long, loaded: true };
};
/* the marks a sign writer rules on the wall before the first stroke */
export const ruled = () => {
    const m = print(1536, 640, (c, W, H) => {
        c.clearRect(0, 0, W, H); c.strokeStyle = c.fillStyle = 'rgba(200,192,255,.26)'; c.lineWidth = 2;
        const y = { cap: 96, x: 300, base: 520 }, f = (t, x, q) => { c.font = "500 24px 'Funnel Sans', sans-serif"; c.fillText(t, x, q); };
        for (const [k, v] of Object.entries(y)) { c.setLineDash(k === 'x' ? [14, 12] : []); c.beginPath(); c.moveTo(0, v); c.lineTo(W, v); c.stroke(); }
        c.setLineDash([3, 11]); for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(i * 96 - 30, H); c.lineTo(i * 96 + 130, 0); c.stroke(); } c.setLineDash([]);
        f('capital', 8, y.cap - 10); f('waist', 8, y.x - 10); f('base', 8, y.base + 30);
        c.lineWidth = 3; for (const [a, b] of [[y.cap, y.x], [y.x, y.base]]) { c.beginPath(); c.moveTo(W - 40, a + 4); c.lineTo(W - 40, b - 4); c.moveTo(W - 48, a + 16); c.lineTo(W - 40, a + 4); c.lineTo(W - 32, a + 16); c.moveTo(W - 48, b - 16); c.lineTo(W - 40, b - 4); c.lineTo(W - 32, b - 16); c.stroke(); }
        for (let i = 0; i < 48; i++) { c.beginPath(); c.moveTo(i * 32, y.base); c.lineTo(i * 32, y.base + (i % 4 ? 9 : 18)); c.stroke(); }
        c.beginPath(); c.arc(W * 0.22, 300, 180, 3.5, 5.6); c.stroke(); c.beginPath(); c.arc(W * 0.6, 420, 120, 3.2, 6.2); c.stroke();
    });
    m.transparent = true; m.depthWrite = false; m.roughness = 1;
    return face(1, 1, m, 0, 0, 0);
};
