/* minis.js: the six smaller builds, each a small scene about what that build does. No arm here.
   A mini is { obj, play(tween) }, about 2.8 wide and 2.9 tall. Names, sums and dates on them are samples. */
import {
    BoxGeometry, CapsuleGeometry, CatmullRomCurve3, DoubleSide, ExtrudeGeometry, PlaneGeometry, Shape,
    SphereGeometry, TubeGeometry, Vector3,
} from '../../vendor/three.custom.min.js';
import { PAINT, box, clamp, cyl, ease, face, group, lamp, lerp, live, many, metal, out, paint, part, print, ring } from './kit.js';

const INK = '#14123a', CREAM = '#fff6ea', V = (x, y, z) => new Vector3(x, y, z);
const F = (n, px, f = 'Funnel Sans') => `${n} ${px}px '${f}', sans-serif`;
const round = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
const ball = (r, mat, x, y, z) => part(new SphereGeometry(r, 24, 16), mat, x, y, z);
const rest = (tween, ms) => tween(ms, () => {});
const at = (g, x, y, z, ry = 0) => { g.position.set(x, y, z); g.rotation.y = ry; return g; };
const plant = (n = 9, s = 1) => {
    const leaf = new SphereGeometry(0.15, 14, 10); leaf.scale(0.5, 1.5, 0.2); leaf.translate(0, 0.22, 0);
    const g = group(cyl(0.2, 0.3, paint('orange', 0.6), 0, 0.15, 0, 'y', 0.15), cyl(0.225, 0.07, paint('orange', 0.6), 0, 0.3, 0), cyl(0.18, 0.02, paint('#3a241f', 0.95), 0, 0.33, 0));
    g.add(many(leaf, paint('#5fbf8f', 0.55), Array.from({ length: n }, (_, i) => { const a = i * 2.4, k = i / n; return [Math.cos(a) * 0.05, 0.33 + k * 0.16, Math.sin(a) * 0.05, Math.sin(a) * (0.95 - k * 0.8), 0, -Math.cos(a) * (0.95 - k * 0.8), 1.15 - k * 0.25]; })));
    g.scale.setScalar(s);
    return g;
};

/* Wellbeing Companion: a chat in a terminal. The reply types itself: kind, and one question at a time. */
export function chat() {
    const said = 'That sounds like a lot. What part of the day felt heaviest?';
    const scr = live(760, 560, (c, w, h, n = 1, blink = 1) => {
        const g = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 520); g.addColorStop(0, '#2b2670'); g.addColorStop(1, '#100e2c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = '#a99fff'; c.font = F(600, 30); c.fillText('python main.py', 44, 62); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(44, 84, w - 88, 3);
        c.font = F(600, 27); c.fillStyle = '#ffb02e'; c.fillText('You', 44, 142); c.fillStyle = CREAM; c.font = F(500, 39); c.fillText('Long day today.', 44, 190);
        c.font = F(600, 27); c.fillStyle = '#ff7fb0'; c.fillText('Companion', 44, 268); c.fillStyle = '#fff'; c.font = F(500, 39);
        const text = said.slice(0, Math.round(said.length * n)); let line = '', y = 318, x = 44;
        for (const word of text.split(' ')) { if (c.measureText(line + word).width > w - 100) { c.fillText(line, 44, y); line = ''; y += 50; } line += word + ' '; }
        c.fillText(line, 44, y); x += c.measureText(line.trimEnd()).width + 8; if (blink) { c.fillStyle = '#ffb02e'; c.fillRect(x, y - 31, 18, 38); }
        c.fillStyle = 'rgba(255,255,255,.5)'; c.font = F(500, 25); c.fillText('Not a therapist or a crisis service. Sample chat.', 44, h - 34);
        c.fillStyle = 'rgba(8,6,30,.18)'; for (let i = 0; i < h; i += 6) c.fillRect(0, i, w, 2);
    });
    scr.show(1, 1);
    const shell = paint('paper', 0.42), dark = paint('rubber', 0.5);
    const tv = group(box(2.1, 1.62, 0.5, shell, 0, 0, 0, 0.17), box(1.7, 1.28, 0.62, shell, 0, 0, -0.32, 0.2), box(1.84, 1.34, 0.04, dark, 0, 0.05, 0.245, 0.09), face(1.72, 1.24, scr, 0, 0.05, 0.268));
    tv.add(many(new BoxGeometry(0.03, 0.1, 0.02), dark, Array.from({ length: 12 }, (_, i) => [-0.86 + i * 0.05, -0.71, 0.25])), cyl(0.045, 0.05, paint('orange'), 0.84, -0.71, 0.26, 'z'), cyl(0.045, 0.05, metal(), 0.7, -0.71, 0.26, 'z'));
    tv.position.set(-0.12, 1.26, -0.28); tv.rotation.x = -0.06;
    // the keyboard: four rows of caps, a space bar, a curly cable
    const caps = [], cap = new BoxGeometry(0.125, 0.07, 0.115);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) if (r < 3 || i < 2 || i > 9) caps.push([-0.8 + i * 0.146, 0.13 + (3 - r) * 0.014, 0.42 + r * 0.137]);
    const board = group(box(1.92, 0.12, 0.68, paint('bottle', 0.45), 0, 0.06, 0.63, 0.05), many(cap, shell, caps), box(1.08, 0.07, 0.115, paint('orange', 0.45), -0.02, 0.13, 0.831, 0.02));
    board.position.x = -0.12;
    const cable = part(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => V(1.0 + Math.cos(i * 0.95) * 0.035, 0.05 + Math.sin(i * 0.95) * 0.035, 0.6 - i * 0.022))), 160, 0.014, 6), dark);
    // what it is for: a small heart in a speech bubble
    const heart = new Shape(); heart.moveTo(0, -0.19); heart.bezierCurveTo(-0.32, 0.02, -0.2, 0.26, 0, 0.1); heart.bezierCurveTo(0.2, 0.26, 0.32, 0.02, 0, -0.19);
    const say = new Shape(); say.absarc(0, 0, 0.4, -1.75, 4.15, false); say.lineTo(-0.36, -0.52); say.closePath();
    const thick = (s, depth, b) => new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 26 });
    const bubble = group(part(thick(say, 0.1, 0.035), paint('orange', 0.4)), part(thick(heart, 0.04, 0.02), shell, 0, 0, 0.13));
    bubble.position.set(1.02, 2.42, 0);
    const foot = group(cyl(0.16, 0.34, metal(), -0.12, 0.32, -0.36), cyl(0.5, 0.07, shell, -0.12, 0.035, -0.36));
    return {
        obj: group(tv, foot, board, cable, bubble, at(plant(10, 1.05), 1.14, 0, -0.36)),
        play: async (tween) => {
            let shown = -1;
            await tween(700, (t) => scr.show(0, t * 6 % 2 < 1));
            await tween(2400, (t) => { const n = Math.round(t * said.length); if (n !== shown) { shown = n; scr.show(t, 1); } });
            await tween(700, (t) => bubble.scale.setScalar(1 + 0.16 * Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t)));
        },
    };
}

/* LeetCode Practice: a search tree walked in order, so the numbers come out sorted on the tray. */
export function tree() {
    const obj = group(), spots = [[0, 2.62], [-0.7, 1.86], [0.7, 1.86], [-1.06, 1.08], [-0.35, 1.08], [0.35, 1.08], [1.06, 1.08]], val = [4, 2, 6, 1, 3, 5, 7];
    const col = [PAINT.orange, PAINT.yellow, PAINT.yellow, PAINT.leaf, PAINT.leaf, PAINT.leaf, PAINT.leaf], disk = (n, c, ink) => print(160, 160, (q, w) => { q.fillStyle = c; q.fillRect(0, 0, w, w); q.fillStyle = ink; q.font = F(900, 104, 'Chivo Mono'); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, w / 2, w / 2 + 6); });
    const bar = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = cyl(0.036, Math.hypot(dx, dy), metal(), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, 'y', 0.036, 12); m.rotation.z = -Math.atan2(dx, dy); obj.add(m); };
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => bar(spots[a], spots[b]));
    const nodes = spots.map(([x, y], i) => {
        const r = i ? 0.255 : 0.3, g = group(cyl(r, 0.2, paint(col[i], 0.35), 0, 0, 0, 'z', r, 44), ring(r, 0.034, metal(), 0, 0, 0.1), face(r * 1.3, r * 1.3, disk(val[i], col[i], i > 2 ? '#fff' : INK), 0, 0, 0.107));
        g.position.set(x, y, 0.02); obj.add(g); return g;
    });
    // the ladder it all hangs on, and the desk with the code
    for (const x of [-0.16, 0.16]) obj.add(cyl(0.03, 2.3, metal('dark'), x, 1.3, -0.24));
    obj.add(many(new BoxGeometry(0.36, 0.045, 0.05), metal('dark'), [0.7, 1.05, 1.4, 1.75, 2.1, 2.4].map((y) => [0, y, -0.24])), box(0.12, 0.12, 0.3, metal('dark'), 0, 2.4, -0.12, 0.02));
    const code = print(1180, 250, (c, w, h) => {
        c.fillStyle = '#17153f'; c.fillRect(0, 0, w, h); c.font = "600 47px 'Funnel Sans', sans-serif";
        const row = (y, bits) => { let x = 86; for (const [t, k] of bits) { c.fillStyle = k; c.fillText(t, x, y); x += c.measureText(t).width; } };
        const v = '#a99fff', o = '#ffb02e', p = '#ff7fb0', d = '#fff6ea';
        row(72, [['inOrder', o], ['(node.left);', d]]); row(140, [['out', p], ['.add(', d], ['node.val', v], [');', d]]); row(208, [['inOrder', o], ['(node.right);', d]]);
        c.fillStyle = 'rgba(255,255,255,.34)'; [1, 2, 3].forEach((n, i) => c.fillText(n, 34, 72 + i * 68)); c.textAlign = 'right'; c.font = "700 40px 'Funnel Sans', sans-serif"; c.fillText('Java', w - 36, 68);
    });
    const desk = box(2.72, 0.62, 0.34, paint('bottle', 0.42), 0, 0.31, 0.12, 0.06); obj.add(desk, face(2.58, 0.5, code, 0, 0.32, 0.293), box(2.72, 0.05, 0.62, metal(), 0, 0.025, 0.42, 0.02));
    // the tray: seven sockets, seven tiles
    const tiles = [1, 2, 3, 4, 5, 6, 7].map((n, i) => { const x = -1.11 + i * 0.37, g = group(box(0.31, 0.31, 0.09, paint('paper', 0.4), 0, 0, 0, 0.035), face(0.24, 0.24, disk(n, CREAM, INK), 0, 0, 0.047)); g.position.set(x, 0.23, 0.6); g.rotation.x = -0.34; obj.add(box(0.34, 0.05, 0.16, paint('rubber', 0.7), x, 0.07, 0.62, 0.015), g); return g; });
    const order = [3, 1, 4, 0, 5, 2, 6];
    return {
        obj, play: async (tween) => {
            tiles.forEach((t) => { t.visible = false; });
            await tween(2900, (t) => order.forEach((n, i) => {
                const k = clamp(t * 7.6 - i), q = out(clamp((k - 0.35) / 0.65));
                nodes[n].scale.setScalar(1 + 0.32 * Math.sin(Math.PI * k)); nodes[n].position.z = 0.02 + 0.16 * Math.sin(Math.PI * k);
                tiles[i].visible = k > 0.35; tiles[i].position.y = 0.23 + (1 - q) * 0.62; tiles[i].rotation.z = (1 - q) * 0.5;
            }));
        },
    };
}

/* AURA: a record deck with its sleeve, and the app itself on a phone. */
export function deck() {
    const cover = (c, w) => { // the sleeve: rings of the page's five colours
        c.fillStyle = '#1d1a52'; c.fillRect(0, 0, w, w); [[0.43, PAINT.leaf], [0.35, PAINT.blue], [0.27, CREAM], [0.19, PAINT.yellow], [0.11, PAINT.orange]].forEach(([r, k]) => { c.fillStyle = k; c.beginPath(); c.arc(w * 0.62, w * 0.62, r * w, 0, 7); c.fill(); });
        c.fillStyle = CREAM; c.font = `400 ${w * 0.17}px Righteous, sans-serif`; c.fillText('AURA', w * 0.07, w * 0.2);
    };
    const groove = print(512, 512, (c, w) => { c.fillStyle = '#141226'; c.fillRect(0, 0, w, w); for (let r = 92; r < 252; r += 3) { c.strokeStyle = `rgba(190,184,240,${[118, 119, 160, 161, 205, 206].includes(r) || r % 42 < 3 ? 0.34 : 0.1})`; c.lineWidth = 1; c.beginPath(); c.arc(w / 2, w / 2, r, 0, 7); c.stroke(); } for (const a of [0.6, 3.74]) { const g = c.createConicGradient(a - 0.4, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.06, 'rgba(220,214,255,.22)'); g.addColorStop(0.12, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(w / 2, w / 2, 252, 0, 7); c.fill(); } c.fillStyle = PAINT.orange; c.beginPath(); c.arc(w / 2, w / 2, 86, 0, 7); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.arc(w / 2, w / 2, 86, 0.4, 1.5); c.lineTo(w / 2, w / 2); c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.font = '400 40px Righteous, sans-serif'; c.fillText('AURA', w / 2, w / 2 - 34); });
    groove.roughness = 0.3;
    const top = cyl(0.8, 0.012, groove, 0, 0.036, 0, 'y', 0.8, 72), disc = group(cyl(0.8, 0.05, paint('rubber', 0.3), 0, 0, 0, 'y', 0.8, 72), top, cyl(0.03, 0.12, metal(), 0, 0.07, 0));
    disc.position.set(-0.3, 0.36, 0);
    const platter = group(cyl(0.88, 0.09, metal('#dcd6e2', 0.25), -0.3, 0.29, 0, 'y', 0.88, 72), many(new BoxGeometry(0.03, 0.035, 0.02), paint('rubber'), Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.283; return [-0.3 + Math.cos(a) * 0.88, 0.29, Math.sin(a) * 0.88, 0, -a, 0]; })));
    // the tone arm: base, counterweight, a bent tube and a headshell with its needle
    const tube = part(new TubeGeometry(new CatmullRomCurve3([V(0, 0.2, -0.16), V(0, 0.2, 0.3), V(0.02, 0.2, 0.72), V(-0.07, 0.18, 0.98)]), 40, 0.024, 10), metal('#e8e4ee', 0.2));
    const tone = group(cyl(0.16, 0.1, metal('dark'), 0, 0.03, 0), cyl(0.085, 0.24, metal(), 0, 0.12, 0), cyl(0.085, 0.16, metal('dark', 0.3), 0, 0.2, -0.24, 'z'), ring(0.086, 0.012, paint('orange'), 0, 0.2, -0.16), tube, box(0.12, 0.05, 0.22, paint('orange', 0.4), -0.1, 0.16, 1.07, 0.02), box(0.03, 0.07, 0.03, metal(), -0.1, 0.12, 1.13, 0.008));
    tone.position.set(0.86, 0.26, -0.56); tone.rotation.y = 0.05;
    const go = group(cyl(0.12, 0.05, metal('dark'), 0, 0, 0), cyl(0.095, 0.05, paint('orange', 0.35), 0, 0.035, 0)); go.position.set(-1.06, 0.29, 0.72);
    const led = lamp('dark'), slide = group(box(0.07, 0.02, 0.62, paint('rubber'), 0, 0, 0, 0.008), box(0.17, 0.07, 0.09, metal(), 0, 0.03, 0.08, 0.02)); slide.position.set(1.06, 0.28, 0.46);
    const body = group(box(2.5, 0.24, 1.86, paint('paper', 0.36), 0, 0.14, 0, 0.09), box(2.44, 0.05, 1.8, paint('bottle', 0.4), 0, 0.03, 0, 0.02), platter, disc, tone, go, slide, ball(0.03, led, -0.86, 0.28, 0.76));
    for (const x of [-1, 1]) for (const z of [-0.7, 0.7]) body.add(cyl(0.12, 0.09, metal('dark'), x, -0.03, z));
    body.rotation.x = 0.5; body.position.set(-0.1, 0.62, 0.02);
    const sleeve = group(box(1.5, 1.5, 0.05, paint('paper', 0.6), 0, 0, 0, 0.012), face(1.46, 1.46, print(600, 600, cover), 0, 0, 0.027)); sleeve.position.set(-0.36, 1.98, -0.72); sleeve.rotation.set(-0.13, 0, 0.06);
    const spare = cyl(0.68, 0.025, paint('rubber', 0.28), 0.36, 2.1, -0.77, 'z', 0.68, 60);
    const app = live(300, 600, (c, w, h, t = 0.32, beat = 0) => {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3d32b8'); g.addColorStop(1, '#0f0d28'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.save(); c.translate(30, 54); c.beginPath(); c.roundRect(0, 0, 240, 240, 18); c.clip(); cover(c, 240); c.restore();
        c.fillStyle = '#fff'; c.font = F(700, 32); c.fillText('Sample track', 30, 346); c.fillStyle = '#c3bdf4'; c.font = F(500, 23); c.fillText('Offline library', 30, 378);
        for (let i = 0; i < 20; i++) { const v = 8 + 44 * Math.abs(Math.sin(i * 1.7 + beat * 13) * Math.sin(i * 0.6 + beat * 5)) * (beat ? 1 : 0.35); round(c, 30 + i * 12.2, 432 - v / 2, 7, v, 3, i / 20 < t ? PAINT.yellow : 'rgba(255,255,255,.28)'); }
        c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 526, 40, 0, 7); c.fill(); c.fillStyle = INK; if (beat) { c.fillRect(w / 2 - 14, 508, 10, 36); c.fillRect(w / 2 + 4, 508, 10, 36); } else { c.beginPath(); c.moveTo(w / 2 - 11, 506); c.lineTo(w / 2 + 19, 526); c.lineTo(w / 2 - 11, 546); c.fill(); }
        c.fillStyle = '#fff'; for (const s of [-1, 1]) { const x = w / 2 + s * 82; c.beginPath(); c.moveTo(x - s * 12, 510); c.lineTo(x + s * 10, 526); c.lineTo(x - s * 12, 542); c.fill(); c.fillRect(x + s * 12 - 2, 510, 5, 32); }
    });
    app.show(0.32, 0);
    const phone = group(box(0.72, 1.4, 0.08, paint('rubber', 0.3), 0, 0, 0, 0.075), face(0.65, 1.3, app, 0, 0, 0.043), box(0.02, 0.18, 0.03, metal(), 0.365, 0.25, 0, 0.006), box(0.5, 0.1, 0.4, metal('dark'), 0, -0.7, 0.02, 0.03)); phone.position.set(1.12, 0.78, 0.86); phone.rotation.set(-0.16, -0.22, 0);
    return {
        obj: group(body, sleeve, spare, phone),
        play: async (tween) => {
            tween(200, (t) => { go.children[1].position.y = 0.035 - 0.03 * Math.sin(Math.PI * t); }); led.glow('green');
            await tween(420, (t) => { tone.rotation.y = lerp(0.05, -0.36, ease(t)); });
            const a = disc.rotation.y;
            await tween(3600, (t) => { disc.rotation.y = a - Math.PI * 6 * ease(t); tone.rotation.y = -0.36 - 0.08 * t; app.show(0.32 + 0.3 * t, t < 1 ? 0.02 + t : 0); });
            led.glow('dark');
            await tween(420, (t) => { tone.rotation.y = lerp(-0.44, 0.05, ease(t)); });
        },
    };
}

/* Semester Console: a desk calendar with real months, a pen pot and today's list. */
export function planner() {
    const month = (name, first, days, head, plans, today) => print(840, 720, (c, w, h) => {
        c.fillStyle = CREAM; c.fillRect(0, 0, w, h); c.fillStyle = head; c.fillRect(0, 0, w, 138); c.fillStyle = head === PAINT.yellow ? INK : '#fff'; c.font = F(400, 78, 'Young Serif'); c.fillText(name, 38, 96); c.font = F(600, 40); c.textAlign = 'right'; c.fillText('2027', w - 38, 92);
        c.textAlign = 'center'; c.font = F(600, 26); ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, i) => { c.fillStyle = i > 4 ? '#b0552f' : '#6a6590'; c.fillText(d, 74 + i * 115, 180); });
        c.strokeStyle = 'rgba(20,18,58,.16)'; c.lineWidth = 2; for (let r = 0; r < 6; r++) { c.beginPath(); c.moveTo(18, 200 + r * 100); c.lineTo(w - 18, 200 + r * 100); c.stroke(); }
        for (let d = 1; d <= days; d++) {
            const k = first + d - 1, x = 74 + (k % 7) * 115, y = 200 + Math.floor(k / 7) * 100;
            if (d === today) { c.fillStyle = PAINT.orange; c.beginPath(); c.arc(x, y + 30, 25, 0, 7); c.fill(); }
            c.fillStyle = d === today ? '#fff' : k % 7 > 4 ? '#b0552f' : INK; c.font = F(600, 32); c.fillText(d, x, y + 41);
            const p = plans[d]; if (p) { round(c, x - 53, y + 59, 106, 33, 7, p[1]); c.fillStyle = INK; c.font = F(600, 23); c.fillText(p[0], x, y + 83); }
        }
        c.textAlign = 'left';
    });
    const v = '#b9b0ff', p = PAINT.blue, y = '#ffc861';
    const jan = month('January', 4, 31, PAINT.leaf, { 5: ['Lab', v], 8: ['Quiz', p], 12: ['Lab', v], 14: ['Essay', y], 19: ['Lab', v], 21: ['Demo', p], 26: ['Lab', v], 29: ['Mid 1', PAINT.orange] }, 11);
    const feb = month('February', 0, 28, PAINT.yellow, { 2: ['Lab', v], 4: ['Report', y], 9: ['Lab', v], 12: ['Quiz', p], 16: ['Lab', v], 18: ['Review', y], 23: ['Lab', v], 25: ['Mid 2', PAINT.orange] }, 0);
    const W = 2.1, H = 1.8, card = paint('bottle', 0.45), body = group(box(W + 0.2, H + 0.26, 0.07, card, 0, 1.03, 0, 0.03), face(W, H, feb, 0, 0.98, 0.066));
    body.add(many(new BoxGeometry(W, H, 0.004), paint('paper', 0.8), [0, 1, 2, 3].map((i) => [i * 0.007, 0.98 - i * 0.007, 0.04 + i * 0.006])));
    // the page that turns bends as it goes, like paper
    const geo = new PlaneGeometry(W, H, 1, 18); geo.translate(0, -H / 2, 0);
    const P = geo.attributes.position, flat = Array.from(P.array), back = paint('paper', 0.75).clone(), front = jan; back.side = DoubleSide;
    const flap = group(part(geo, front), part(geo, back, 0, 0, -0.004)); flap.children.forEach((m) => { m.castShadow = true; }); flap.position.set(0, 1.88, 0.075); body.add(flap);
    const bend = (a, curl) => { // a: how far it has turned, curl: how much the loose end lags
        let py = 0, pz = 0, last = 0; const rows = P.count / 2;
        for (let r = 0; r < rows; r++) { const s = -flat[r * 6 + 1], q = a - curl * (s / H); py -= Math.cos(q) * (s - last); pz += Math.sin(q) * (s - last); last = s; for (const k of [0, 1]) P.setXYZ(r * 2 + k, flat[r * 6 + k * 3], py, pz); }
        P.needsUpdate = true; geo.computeVertexNormals();
    };
    body.add(many(ring(0.075, 0.013, null, 0, 0, 0, 'x', 20).geometry, metal('#e8e4ee', 0.2), Array.from({ length: 24 }, (_, i) => [-0.98 + Math.floor(i / 2) * 0.178 + (i % 2) * 0.045, 1.95, 0.03])));
    body.rotation.x = -0.2; body.position.set(-0.26, 0.05, 0);
    const prop = box(W + 0.2, 2.02, 0.05, card, -0.26, 1.0, -0.62, 0.02); prop.rotation.x = 0.26;
    const base = box(W + 0.3, 0.07, 1.0, paint('orange', 0.45), -0.26, 0.035, -0.18, 0.03);
    const pot = group(cyl(0.21, 0.46, paint('blue', 0.4), 0, 0.23, 0), ring(0.21, 0.022, paint('blue', 0.4), 0, 0.46, 0, 'y'), cyl(0.18, 0.02, paint('rubber'), 0, 0.455, 0));
    [['yellow', 0.1, -0.16, 0.86], ['leaf', -0.12, 0.05, 0.98], ['paper', 0.03, 0.18, 0.78]].forEach(([k, x, tilt, len], i) => { const pen = group(cyl(0.035, len, paint(k, 0.4), 0, len / 2, 0, 'y', 0.035, 6), cyl(0.004, 0.1, paint('#e9c9a0', 0.8), 0, len + 0.05, 0, 'y', 0.035, 12), cyl(0.036, 0.04, metal(), 0, 0.06, 0)); pen.position.set(x * 0.7, 0.12, i * 0.06 - 0.06); pen.rotation.z = -tilt; pot.add(pen); });
    const list = live(330, 420, (c, w, h, n = 1) => { c.fillStyle = '#ffd98c'; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.font = F(400, 50, 'Young Serif'); c.fillText('Monday', 28, 68); [['Lab record', 1], ['Revise SQL', 2], ['Plan demo', 3]].forEach(([t, k], i) => { const q = 122 + i * 92; c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(30, q, 38, 38); c.fillStyle = INK; c.font = F(600, 35); c.fillText(t, 88, q + 33); if (n >= k) { c.strokeStyle = PAINT.orange; c.lineWidth = 9; c.beginPath(); c.moveTo(34, q + 18); c.lineTo(48, q + 32); c.lineTo(78, q - 8); c.stroke(); } }); });
    list.emissiveIntensity = 0.1; list.show(1);
    const pad = group(box(0.74, 0.94, 0.06, paint('yellow', 0.7), 0, 0, -0.032, 0.01), face(0.74, 0.94, list, 0, 0, 0.002)); pad.position.set(1.12, 0.5, 0.52); pad.rotation.set(-0.2, -0.2, -0.03);
    return {
        obj: group(body, prop, base, at(pot, 1.16, 0, -0.32), pad),
        play: async (tween) => {
            const turn = (f) => tween(1000, (t) => { const k = ease(f(t)); bend(2.85 * k, 1.5 * Math.sin(Math.PI * k)); });
            await turn((t) => t); list.show(2); await rest(tween, 650); await turn((t) => 1 - t); list.show(3); await rest(tween, 700); list.show(1);
        },
    };
}

/* Rent Tracker: a small building and its ledger. A payment comes in, a window lights, the row says Paid. */
export function rent() {
    const obj = group(), wall = paint('paper', 0.6), trim = paint('bottle', 0.45), warm = (on) => { const m = lamp('dark'); m.glow(on ? 'yellow' : 'dark'); if (on) m.emissiveIntensity = 0.85; return m; };
    const house = group(box(1.5, 1.42, 1.05, wall, 0, 0.79, 0, 0.02), box(1.6, 0.1, 1.15, paint('#a59fc4', 0.8), 0, 0.05, 0, 0.02), box(1.56, 0.05, 1.11, trim, 0, 0.86, 0, 0.01));
    house.add(many(new BoxGeometry(1.505, 0.012, 1.056), paint('#e6d9c8', 0.8), Array.from({ length: 12 }, (_, i) => [0, 0.2 + i * 0.108, 0]))); // boards
    // a gable at each end, two slopes of tiles, a ridge
    const gable = new Shape(); gable.moveTo(-0.75, 0); gable.lineTo(0, 0.66); gable.lineTo(0.75, 0); gable.closePath();
    const gg = new ExtrudeGeometry(gable, { depth: 1.05, bevelEnabled: false }); gg.translate(0, 0, -0.525); house.add(part(gg, wall, 0, 1.49, 0));
    const tilt = Math.atan2(0.66, 0.75), tiles = [], alt = [];
    for (const s of [-1, 1]) {
        const slope = box(1.13, 0.05, 1.3, paint('#c23d0c', 0.7), s * 0.425, 1.84, 0, 0.01); slope.rotation.z = -s * tilt; house.add(slope);
        for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) { const q = 0.03 + r * 0.146; (r + k * 3 + (s > 0 ? 1 : 0)) % 4 ? tiles.push([s * (0.02 + q * Math.cos(tilt) * 1.0), 2.205 - q * Math.sin(tilt), -0.576 + k * 0.144, 0, 0, -s * (tilt - 0.09)]) : alt.push([s * (0.02 + q * Math.cos(tilt)), 2.205 - q * Math.sin(tilt), -0.576 + k * 0.144, 0, 0, -s * (tilt - 0.09)]); }
    }
    const tile = new BoxGeometry(0.17, 0.035, 0.134); house.add(many(tile, paint('orange', 0.5), tiles), many(tile, paint('#ff7a45', 0.5), alt), cyl(0.05, 1.32, paint('#c23d0c', 0.6), 0, 2.24, 0, 'z'));
    const chim = group(box(0.24, 0.62, 0.24, paint('#b0452a', 0.8), 0, 0, 0, 0.01), box(0.32, 0.07, 0.32, trim, 0, 0.32, 0, 0.015), cyl(0.07, 0.12, paint('dark'), 0, 0.4, 0)); chim.add(many(new BoxGeometry(0.246, 0.01, 0.246), paint('#e6b59c', 0.9), [-0.2, -0.1, 0, 0.1, 0.2].map((y) => [0, y, 0]))); chim.position.set(0.42, 2.1, -0.24); house.add(chim);
    // windows: frame, sill, cross bars and a pane that can light up
    const panes = [];
    const win = (x, y, on) => { const m = warm(on), g = group(box(0.37, 0.4, 0.05, trim, 0, 0, 0, 0.015), box(0.29, 0.32, 0.03, m, 0, 0, 0.02, 0.005), box(0.02, 0.32, 0.03, trim, 0, 0, 0.035, 0.003), box(0.29, 0.02, 0.03, trim, 0, 0, 0.035, 0.003), box(0.44, 0.045, 0.12, wall, 0, -0.22, 0.04, 0.012)); g.position.set(x, y, 0.53); house.add(g); panes.push(m); };
    win(-0.48, 1.18, true); win(0, 1.18, true); win(0.48, 1.18, false); win(0.44, 0.52, true);
    house.add(many(new BoxGeometry(0.36, 0.08, 0.09), paint('orange', 0.6), [[-0.48, 0.92, 0.59], [0.48, 0.92, 0.59]]), many(new SphereGeometry(0.045, 8, 6), paint('blue', 0.5), [-0.6, -0.52, -0.44, -0.36, 0.36, 0.44, 0.52, 0.6].map((x, i) => [x, 0.98 + (i % 2) * 0.03, 0.6])));
    house.add(ring(0.12, 0.025, trim, 0, 1.75, 0.53), cyl(0.11, 0.02, warm(true), 0, 1.75, 0.53, 'z'));
    house.add(box(0.42, 0.72, 0.05, trim, -0.3, 0.45, 0.53, 0.015), box(0.34, 0.65, 0.04, paint('orange', 0.45), -0.3, 0.43, 0.55, 0.01), box(0.24, 0.22, 0.02, paint('#e24a10', 0.5), -0.3, 0.27, 0.575, 0.008), box(0.24, 0.16, 0.02, warm(true), -0.3, 0.6, 0.575, 0.008), ball(0.025, metal('#ffb02e'), -0.18, 0.43, 0.59), box(0.6, 0.06, 0.32, trim, -0.3, 0.88, 0.62, 0.012));
    for (const x of [-0.55, -0.05]) house.add(cyl(0.022, 0.76, wall, x, 0.47, 0.75));
    house.add(box(0.62, 0.07, 0.34, paint('#a59fc4', 0.8), -0.3, 0.035, 0.7, 0.01), box(0.46, 0.04, 0.14, paint('#8f89b0', 0.8), -0.3, 0.02, 0.92, 0.01));
    house.position.set(-0.56, 0.06, -0.24); obj.add(house);
    obj.add(box(2.75, 0.07, 1.75, paint('#5fbf8f', 0.85), 0, 0.03, 0.06, 0.03), many(cyl(0.13, 0.025, null, 0, 0, 0, 'y', 0.13, 14).geometry, paint('#d8d2e6', 0.85), [[-0.86, 0.075, 0.8], [-0.84, 0.075, 0.9]]));
    obj.add(many(new SphereGeometry(0.15, 12, 9), paint('#3f9a70', 0.8), [[0.1, 0.17, 0.36], [0.26, 0.15, 0.4, 0, 0, 0, 0.85], [-1.27, 0.17, 0.38], [-1.2, 0.15, 0.55, 0, 0, 0, 0.75]]));
    // the ledger, kept like the sheet: tap to record, unpaid dues carry forward
    const book = live(620, 700, (c, w, h, paid = 0, tap = 0) => {
        c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a3cd6'; c.fillRect(0, 0, w, 126); c.fillStyle = '#fff'; c.font = F(400, 66, 'Saira Stencil One'); c.fillText('Rent, January', 34, 86);
        c.fillStyle = '#6a6590'; c.font = F(600, 32); c.fillText('Room', 34, 178); c.fillText('Due', 190, 178);
        [['1', '6,000', 1], ['2', '6,000', 1], ['3', '7,500', paid], ['4', '6,000', 1]].forEach(([a, b, k], i) => { const y = 200 + i * 98; c.fillStyle = i === 2 && !k ? '#fff0cc' : i % 2 ? '#fff' : '#f3f1fb'; c.fillRect(16, y, w - 32, 90); c.fillStyle = INK; c.font = F(600, 43); c.fillText(a, 44, y + 60); c.fillText('₹' + b, 190, y + 60); round(c, 410, y + 14, 178, 62, 12, k ? '#2fae74' : PAINT.yellow); c.fillStyle = k ? '#fff' : INK; c.textAlign = 'center'; c.font = F(700, 36); c.fillText(k ? 'Paid' : 'Record', 499, y + 58); c.textAlign = 'left'; if (i === 2 && tap) { c.strokeStyle = `rgba(20,18,58,${1 - tap})`; c.lineWidth = 6; c.beginPath(); c.arc(499, y + 45, 30 + tap * 70, 0, 7); c.stroke(); } });
        c.fillStyle = '#6a6590'; c.font = F(500, 30); c.fillText(paid ? 'Nothing carried forward' : '₹1,500 carried from December', 34, 640); c.fillText('Sample data', 34, 678);
    });
    book.emissiveIntensity = 0.3; book.show(1);
    const sheet = group(box(1.14, 1.3, 0.07, paint('dark'), 0, 0, 0, 0.04), face(1.06, 1.2, book, 0, 0, 0.038)); sheet.position.set(0.94, 1.5, 0.1); sheet.rotation.set(-0.08, -0.16, 0);
    obj.add(sheet, cyl(0.035, 0.9, metal(), 0.94, 0.48, 0.02), cyl(0.2, 0.05, metal(), 0.94, 0.08, 0.02));
    // coins with a milled edge and the rupee sign
    const gold = metal('#ffb02e', 0.28), mark = print(128, 128, (c, w) => { c.fillStyle = '#ffc04d'; c.fillRect(0, 0, w, w); c.strokeStyle = '#c97f10'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, w / 2, 52, 0, 7); c.stroke(); c.fillStyle = '#a8650a'; c.font = F(700, 78); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹', w / 2, w / 2 + 4); }); mark.metalness = 0.35; mark.roughness = 0.4;
    const mill = many(new BoxGeometry(0.012, 0.075, 0.02), metal('#d98a14', 0.4), Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * 6.283; return [Math.cos(a) * 0.23, 0, Math.sin(a) * 0.23, 0, -a, 0]; }));
    const coins = [0, 1, 2, 3, 4].map((i) => { const c = group(cyl(0.23, 0.09, gold, 0, 0, 0, 'y', 0.23, 40), cyl(0.195, 0.006, mark, 0, 0.047, 0, 'y', 0.195, 36), mill.clone()); c.position.set(0.4 + (i % 2) * 0.025, 0.115 + i * 0.096, 0.66); c.rotation.y = i * 1.3; obj.add(c); return c; });
    const post = group(cyl(0.025, 0.42, wall, 0, 0.21, 0), box(0.2, 0.16, 0.28, paint('blue', 0.4), 0, 0.48, 0, 0.05), box(0.02, 0.14, 0.03, paint('orange'), 0.11, 0.56, 0.05, 0.005)); post.position.set(1.22, 0.06, 0.74); obj.add(post);
    panes[2].glow('yellow'); panes[2].emissiveIntensity = 0.85;
    return {
        obj, play: async (tween) => {
            panes[2].glow('dark'); book.show(0); coins.forEach((c) => { c.visible = false; });
            await rest(tween, 500);
            await tween(380, (t) => book.show(0, t));
            await tween(1500, (t) => coins.forEach((c, i) => { const k = clamp(t * 2.2 - i * 0.28); c.visible = k > 0; c.position.y = 0.115 + i * 0.096 + 1.5 * (1 - k * k); c.rotation.x = (1 - k) * 2.2; }));
            book.show(1); panes[2].glow('yellow');
            await tween(500, (t) => { panes[2].emissiveIntensity = 0.85 + 1.2 * Math.sin(Math.PI * t); });
        },
    };
}

/* Vision Ballot: a sealed box, a vote with a mark on it, and a voter check that says it is simulated. */
export function ballot() {
    const steel = metal('#dcd6e2', 0.3), blue = paint('bottle', 0.4), lid = paint('leaf', 0.4), gold = metal('#ffb02e', 0.32);
    const crate = group(box(1.86, 1.3, 1.16, blue, 0, 0.73, 0, 0.05), box(1.98, 0.09, 1.28, paint('dark'), 0, 0.09, 0, 0.03));
    // the lid is two halves with a real gap, and a steel lip round the slot
    for (const s of [-1, 1]) crate.add(box(2.02, 0.17, 0.6, lid, 0, 1.45, s * 0.36, 0.05), box(1.06, 0.035, 0.05, steel, 0, 1.55, s * 0.075, 0.012));
    for (const s of [-1, 1]) crate.add(box(0.5, 0.17, 0.2, lid, s * 0.76, 1.45, 0, 0.03), box(0.05, 0.035, 0.2, steel, s * 0.53, 1.55, 0, 0.012));
    crate.add(box(1.0, 0.03, 0.12, paint('rubber', 0.95), 0, 1.38, 0, 0.005));
    // corner plates with rivets
    const plates = [], rivets = []; for (const x of [-0.93, 0.93]) for (const y of [0.2, 1.26]) { plates.push([x, y, 0.5]); const s = Math.sign(x); rivets.push([x - s * 0.05, y, 0.6], [x - s * 0.05, y + 0.06, 0.6], [x - s * 0.13, y, 0.6]); }
    crate.add(many(new BoxGeometry(0.1, 0.22, 0.2), steel, plates), many(new BoxGeometry(0.24, 0.1, 0.02), steel, plates.map(([x, y]) => [x - Math.sign(x) * 0.09, y, 0.585])), many(new SphereGeometry(0.017, 8, 6), metal('dark'), rivets));
    const sign = print(900, 330, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(0, 0, w, h); c.strokeStyle = PAINT.orange; c.lineWidth = 12; c.strokeRect(18, 18, w - 36, h - 36); c.fillStyle = INK; c.textAlign = 'center'; c.font = F(400, 116, 'Special Elite'); c.fillText('Vision Ballot', w / 2, 158); c.font = F(500, 50); c.fillText('Coursework election', w / 2, 246); });
    crate.add(box(1.3, 0.52, 0.03, steel, 0, 0.56, 0.59, 0.02), face(1.22, 0.45, sign, 0, 0.56, 0.608));
    // hasp, padlock and a paper seal
    const bow = part(new TubeGeometry(new CatmullRomCurve3([V(-0.075, 0, 0), V(-0.075, 0.1, 0), V(0, 0.17, 0), V(0.075, 0.1, 0), V(0.075, 0, 0)]), 24, 0.02, 10), steel, 0, 1.16, 0.7);
    crate.add(box(0.13, 0.34, 0.03, steel, 0, 1.36, 0.67, 0.01), bow, box(0.26, 0.21, 0.1, gold, 0, 1.07, 0.7, 0.035), cyl(0.026, 0.02, paint('rubber'), 0, 1.09, 0.755, 'z'), box(0.014, 0.06, 0.012, paint('rubber'), 0, 1.06, 0.757, 0.002));
    const seal = box(0.16, 0.5, 0.012, paint('orange', 0.6), 0.62, 1.34, 0.665, 0.004); crate.add(seal);
    for (const s of [-1, 1]) crate.add(ring(0.13, 0.022, steel, s * 0.97, 0.82, 0, 'x'), box(0.03, 0.1, 0.34, steel, s * 0.94, 0.92, 0, 0.01));
    crate.position.set(-0.32, 0, -0.16);
    const paper = print(520, 660, (c, w, h) => {
        c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.font = F(400, 52, 'Special Elite'); c.fillText('Ballot', 36, 76); c.fillRect(36, 98, w - 72, 5);
        const icon = [(x, y) => { c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { c.save(); c.translate(x, y); c.rotate(i * 0.785); c.fillRect(-4, -50, 8, 13); c.restore(); } }, (x, y) => { c.beginPath(); c.moveTo(x, y - 44); c.quadraticCurveTo(x + 50, y, x, y + 44); c.quadraticCurveTo(x - 50, y, x, y - 44); c.fill(); }, (x, y) => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 19 : 46, a = i * 0.628 - 1.57; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }];
        ['Sun', 'Leaf', 'Star'].forEach((t, i) => { const y = 124 + i * 168; c.lineWidth = 4; c.strokeStyle = 'rgba(20,18,58,.3)'; c.strokeRect(36, y, w - 72, 150); c.fillStyle = [PAINT.yellow, '#3f9a70', PAINT.leaf][i]; icon[i](106, y + 75); c.fillStyle = INK; c.font = F(600, 50); c.fillText(t, 184, y + 92); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(388, y + 41, 68, 68); });
        c.strokeStyle = PAINT.orange; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(396, 366); c.lineTo(418, 394); c.lineTo(468, 316); c.stroke();
    });
    const vote = group(box(0.86, 1.08, 0.022, paint('paper'), 0, 0, 0, 0.005), face(0.84, 1.06, paper, 0, 0, 0.013)), up = 2.2; vote.position.set(-0.32, up, -0.16); vote.rotation.z = -0.05;
    // the check-in tablet and the counter
    const tab = live(400, 520, (c, w, h, k = 1, votes = 24) => {
        c.fillStyle = '#17153f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = F(600, 36); c.fillText('Voter check', 30, 62); c.fillStyle = '#a99fff'; c.font = F(500, 29); c.fillText('Simulated', 30, 102);
        c.strokeStyle = k >= 1 ? '#2fd07f' : PAINT.yellow; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, 218, 72, -1.57, -1.57 + 6.284 * k); c.stroke();
        c.fillStyle = '#d9d3ff'; c.beginPath(); c.arc(w / 2, 196, 25, 0, 7); c.fill(); c.beginPath(); c.arc(w / 2, 272, 44, Math.PI * 1.08, Math.PI * 1.92); c.fill();
        c.textAlign = 'center'; c.fillStyle = k >= 1 ? '#2fd07f' : PAINT.yellow; c.font = F(700, 35); c.fillText(k >= 1 ? 'Verified' : 'Checking', w / 2, 344); round(c, 30, 376, w - 60, 112, 14, 'rgba(255,255,255,.1)'); c.fillStyle = CREAM; c.font = F(700, 70, 'Funnel Display'); c.fillText(votes, w / 2 - 74, 456); c.font = F(500, 34); c.fillText('votes', w / 2 + 48, 452); c.textAlign = 'left';
    });
    let n = 24; tab.show(1, n);
    const pad = group(box(0.78, 0.98, 0.07, paint('rubber', 0.35), 0, 0, 0, 0.05), face(0.7, 0.91, tab, 0, 0, 0.037)); pad.position.set(1.1, 1.06, 0.36); pad.rotation.set(-0.16, -0.22, 0);
    const stand = group(cyl(0.035, 0.62, steel, 1.1, 0.33, 0.3), cyl(0.24, 0.05, paint('dark'), 1.1, 0.025, 0.3));
    // the pen on its chain
    const pen = group(part(new CapsuleGeometry(0.032, 0.5, 6, 12), paint('orange', 0.4)), cyl(0.034, 0.05, steel, 0, 0.08, 0)); pen.position.set(0.62, 0.04, 0.74); pen.rotation.set(0, 0.5, 1.571);
    const chain = part(new TubeGeometry(new CatmullRomCurve3([V(0.86, 0.045, 0.62), V(0.98, 0.03, 0.74), V(1.06, 0.03, 0.56), V(1.1, 0.06, 0.42)]), 40, 0.014, 6), steel);
    return {
        obj: group(crate, vote, pad, stand, pen, chain),
        play: async (tween) => {
            await tween(900, (t) => tab.show(Math.min(t, 0.99), n)); tab.show(1, n);
            await tween(1000, (t) => { vote.position.y = lerp(up, 0.86, ease(t)); vote.rotation.z = -0.05 * (1 - clamp(t * 4)); });
            vote.visible = false; tab.show(1, ++n);
            await tween(260, (t) => { crate.position.y = -0.02 * Math.sin(Math.PI * t); });
            await rest(tween, 700); vote.visible = true;
            await tween(600, (t) => { vote.position.y = lerp(up + 0.9, up, out(t)); vote.rotation.z = -0.05 * t; });
        },
    };
}

export const MINIS = { 'wellbeing-companion': chat, leetcode: tree, aura: deck, 'semester-console': planner, 'rent-tracker': rent, 'vision-ballot': ballot };
