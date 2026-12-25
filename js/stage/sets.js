/* sets.js: what stands around each of the six builds. Each set shows the project's own steps on something you can
   read, and lights up the matching line of text through api.step(n). Everything on these screens is sample data. */
import { BoxGeometry, CatmullRomCurve3, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3 } from '../../vendor/three.custom.min.js';
import { PAINT, bolts, box, clamp, cyl, ease, face, group, lamp, lerp, live, many, metal, out, paint, part, print, ring } from './kit.js';

const V = (x, y, z) => new Vector3(x, y, z);
const F = (n, px, f = 'Funnel Sans') => `${n} ${px}px '${f}', sans-serif`;
const round = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
const wire = (pts, mat, r = 0.022) => part(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => V(...p))), pts.length * 12, r, 8), mat);
const wait = (tween, ms) => tween(ms, () => {});

/* A model on its set: the object is made smaller and moved, and its touch point moves with it. */
const place = (m, s, [x, y, z], props) => {
    m.obj.scale.setScalar(s); m.obj.position.set(x, y, z);
    const to = (v) => v.clone().multiplyScalar(s).add(V(x, y, z));
    const press = to(m.press), grip = m.grip && m.grip * s;
    return { obj: group(m.obj, ...props), press, grip, before: m.before, inner: m, to };
};
const monitor = (w, h, mat, x, y, z) => {
    const g = group(box(w + 0.16, h + 0.16, 0.1, metal('#dcd6e2', 0.3), 0, 0, 0, 0.09), box(w + 0.08, h + 0.08, 0.03, paint('rubber', 0.3), 0, 0, 0.05, 0.05), face(w, h, mat, 0, 0, 0.069));
    const foot = -y + 0.03; // the stand reaches the shelf
    g.add(box(0.5, y - h / 2 + 0.05, 0.07, metal('#dcd6e2', 0.3), 0, (foot - h / 2) / 2, -0.08, 0.03), box(1.1, 0.06, 0.6, metal('#dcd6e2', 0.3), 0, foot, 0, 0.03));
    // webcam, power light, vents along the top, a hinge and its cable
    const on = lamp('dark'); on.glow('green');
    g.add(cyl(0.022, 0.02, paint('#1a1650', 0.1), 0, h / 2 + 0.042, 0.056, 'z'), box(0.05, 0.012, 0.012, on, w / 2 - 0.1, -h / 2 - 0.052, 0.054, 0.003), many(new BoxGeometry(0.05, 0.02, 0.05), paint('dark'), Array.from({ length: 13 }, (_, i) => [-0.54 + i * 0.09, h / 2 + 0.074, 0])));
    g.add(cyl(0.07, 0.56, metal('dark'), 0, -h / 2 - 0.1, -0.1, 'x'), bolts([-0.18, 0.18].map((k) => [k, -h / 2 - 0.36, -0.035]), 0.026), wire([[0.1, -h / 2 - 0.2, -0.16], [0.34, (foot - h / 2) / 2, -0.26], [0.75, foot, -0.2], [w / 2 + 0.1, foot, -0.24]], paint('orange', 0.5)));
    g.position.set(x, y, z);
    return g;
};

/* Jarvis: the morning briefing from the demo video, on the Mac it lives on. */
export function jarvisSet(make) {
    const rows = [['News', '3 headlines worth your time'], ['Mail', '7 new, 2 need a reply'], ['Classes', '10:00 Physics lab'], ['Today', 'Free after 4']];
    const scr = live(1024, 640, (c, w, h, n = 0, wave = 0, t = 0, ask = 0) => {
        const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1c1f4a'); g.addColorStop(1, '#0a0c1c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 0, w, 40); c.fillStyle = '#e8e8f6'; c.font = F(600, 21); c.fillText('Jarvis, a sample day', 24, 28); c.textAlign = 'right'; c.fillText('Mon 08:00', w - 24, 28); c.textAlign = 'left';
        const x = 236, y = 262;
        for (const [r, a, b] of [[128, 0.9, 1.2], [104, 1.6, -1.8], [82, 1.1, 2.6]]) { c.strokeStyle = r === 104 ? '#ffb02e' : '#8b7bff'; c.lineWidth = r === 104 ? 5 : 3; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x, y, r + wave * 7, t * b + k * 2.1, t * b + k * 2.1 + a); c.stroke(); } }
        c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(x, y, 46 + wave * 14 * Math.abs(Math.sin(t * 9)), 0, 7); c.fill();
        c.fillStyle = '#8b7bff'; for (let i = -16; i <= 16; i++) { const v = 5 + wave * 40 * Math.abs(Math.sin(i * 0.9 + t * 11)) * (1 - Math.abs(i) / 18); c.fillRect(x + i * 11 - 3, 450 - v / 2, 6, v); }
        c.textAlign = 'center'; c.fillStyle = '#c8c9e6'; c.font = F(500, 30); c.fillText('“Hey Jarvis, good morning.”', x, 540); c.textAlign = 'left';
        rows.forEach(([a, b], i) => {
            const k = clamp(n - i); if (!k) return;
            c.globalAlpha = k; const yy = 78 + i * 104 + (1 - k) * 30;
            round(c, 474, yy, 516, 88, 14, i === 1 ? 'rgba(255,176,46,.2)' : 'rgba(255,255,255,.1)');
            c.fillStyle = i === 1 ? '#ffb02e' : '#a79dff'; c.font = F(600, 23); c.fillText(a, 498, yy + 34);
            c.fillStyle = '#fff'; c.font = F(600, 31); c.fillText(b, 498, yy + 70); c.globalAlpha = 1;
        });
        if (ask) { c.globalAlpha = ask; round(c, 474, 508, 516, 96, 14, '#ffc22e'); c.fillStyle = '#0b0d19'; c.font = F(700, 30); c.fillText('Send this reply?', 498, 566); round(c, 756, 528, 100, 56, 8, '#0b0d19'); c.fillStyle = '#ffc22e'; c.font = F(600, 26); c.fillText('Yes', 786, 565); c.strokeStyle = '#0b0d19'; c.lineWidth = 3; c.strokeRect(872, 530, 96, 52); c.fillStyle = '#0b0d19'; c.fillText('No', 904, 565); }
    });
    scr.show(4, 0.12, 0.6, 1);
    const mug = group(cyl(0.2, 0.42, paint('#ff7fb0', 0.35), 0, 0.21, 0), ring(0.19, 0.016, paint('paper', 0.4), 0, 0.42, 0, 'y'), cyl(0.204, 0.05, paint('paper', 0.4), 0, 0.15, 0), cyl(0.204, 0.025, paint('orange', 0.4), 0, 0.09, 0), cyl(0.3, 0.03, paint('yellow', 0.7), 0, 0.015, 0), ring(0.13, 0.035, paint('#ff7fb0', 0.35), 0.24, 0.22, 0), cyl(0.17, 0.02, paint('#3a1f1a', 0.3), 0, 0.42, 0));
    mug.position.set(1.42, 0, 0.62);
    const note = face(0.5, 0.5, print(200, 200, (c) => { c.fillStyle = '#ffc22e'; c.fillRect(0, 0, 200, 200); c.fillStyle = '#0b0d19'; c.font = F(600, 32); ['Lab report', 'due Friday'].forEach((t, i) => c.fillText(t, 20, 74 + i * 44)); }), -1.05, 3.2, -0.6); note.rotation.z = 0.07;
    const m = place(make(), 0.66, [-0.62, 0, 0.62], [monitor(3.05, 1.9, scr, 0.12, 2.02, -0.62), mug, note]);
    m.run = async (tween, api) => {
        api.step(0); scr.show(0, 0, 0, 0);
        const talk = m.inner.run(tween);
        await tween(1900, (t) => scr.show(0, Math.sin(Math.PI * t), t * 2.4, 0));
        await talk; api.step(1);
        await tween(2300, (t) => scr.show(t * 4.2, 0.35 * Math.sin(Math.PI * t), 2.4 + t * 2.4, 0));
        api.step(2);
        await tween(700, (t) => scr.show(4, 0.1, 4.8 + t * 0.7, ease(t)));
    };
    return m;
}

/* AI Career Copilot: both papers it reads. Matching words turn violet, the missing ones yellow. */
export function copilotSet(make) {
    const has = ['Python', 'React', 'FastAPI', 'Git'], miss = ['Docker', 'AWS'];
    const sheet = (title, sub, blocks) => live(560, 740, (c, w, h, scan = 1, hit = 1) => {
        c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#0e1124'; c.font = F(400, 44, 'Special Elite'); c.fillText(title, 40, 78); c.fillStyle = '#6a6e92'; c.font = F(500, 24); c.fillText(sub, 40, 114);
        let y = 172;
        for (const [head, words, lines] of blocks) {
            c.fillStyle = '#ff5a1c'; c.font = F(700, 25); c.fillText(head, 40, y); y += 20;
            let x = 40;
            for (const word of words) {
                c.font = F(600, 27); const tw = c.measureText(word).width + 24; if (x + tw > w - 36) { x = 40; y += 52; }
                const on = y / h < scan ? hit : 0;
                round(c, x, y, tw, 42, 7, on ? (miss.includes(word) ? '#ffc22e' : has.includes(word) ? '#b9b0ff' : '#ecebf3') : '#ecebf3');
                c.fillStyle = '#0e1124'; c.fillText(word, x + 12, y + 30); x += tw + 10;
            }
            if (words.length) y += 66;
            c.fillStyle = '#cfcfe0'; for (let i = 0; i < lines; i++) { c.fillRect(40, y, 300 + ((i * 97 + y) % 170), 11); y += 25; }
            y += 34;
        }
        if (scan < 1 && scan > 0) { c.fillStyle = 'rgba(255,90,28,.18)'; c.fillRect(0, scan * h - 70, w, 70); c.fillStyle = '#ff5a1c'; c.fillRect(0, scan * h - 5, w, 6); }
    });
    const cv = sheet('Sample résumé', 'Computer science student', [['Skills', ['Python', 'React', 'FastAPI', 'Git', 'pandas'], 0], ['Projects', [], 5], ['Education', [], 3], ['Activities', [], 3]]);
    const job = sheet('Job post', 'AI intern, sample', [['They want', ['Python', 'FastAPI', 'Docker', 'React', 'AWS', 'Git'], 0], ['About the role', [], 5], ['How to apply', [], 4]]);
    for (const s of [cv, job]) { s.emissiveIntensity = 0.12; s.show(1, 1); }
    const paper = (mat, x, y, z, tilt) => { const g = group(box(1.66, 2.18, 0.04, paint('paper'), 0, 0, 0, 0.01), face(1.62, 2.14, mat, 0, 0, 0.022), box(0.5, 0.17, 0.12, metal(), 0, 1.09, 0.04, 0.04), box(1.78, 2.34, 0.05, paint('#b98a5e', 0.75), 0, 0.02, -0.05, 0.05), ring(0.09, 0.022, metal(), 0, 1.22, 0.04), bolts([[-0.17, 1.09, 0.105], [0.17, 1.09, 0.105]], 0.024), box(1.6, 2.1, 0.012, paint('#e9e4f4', 0.9), 0.03, -0.03, -0.024, 0.004)); g.position.set(x, y, z); g.rotation.z = tilt; return g; };
    const slip = live(620, 360, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#0e1124'; c.font = F(400, 40, 'Special Elite'); c.fillText('Missing keywords', 34, 66); [['Docker', 34], ['AWS', 206]].forEach(([t, x]) => { c.font = F(700, 36); round(c, x, 92, c.measureText(t).width + 36, 58, 9, '#ffc22e'); c.fillStyle = '#0e1124'; c.fillText(t, x + 18, 133); }); c.font = F(500, 32); ['1. Add a deployed project', '2. Put numbers on results', '3. Name the tools you used'].forEach((t, i) => c.fillText(t, 34, 210 + i * 50)); });
    slip.emissiveIntensity = 0.12; slip.show();
    const out1 = group(box(1.52, 0.9, 0.02, paint('paper'), 0, 0, 0, 0.005), face(1.5, 0.88, slip, 0, 0, 0.012)); out1.position.set(-0.72, 0.46, 1.0); out1.rotation.x = -0.12;
    const pencil = group(cyl(0.035, 0.9, paint('yellow', 0.45), 0, 0, 0, 'x', 0.035, 6), cyl(0.036, 0.08, metal(), -0.48, 0, 0, 'x'), cyl(0.034, 0.09, paint('blue', 0.7), -0.56, 0, 0, 'x'), cyl(0.005, 0.12, paint('#e9c9a0', 0.8), 0.51, 0, 0, 'x', 0.035, 12)); pencil.position.set(-0.8, 0.036, 1.24); pencil.rotation.y = 0.16;
    const inner = make(true);
    const m = place(inner, 0.86, [0.42, 0, 0.32], [paper(cv, -0.98, 2.2, -0.72, 0.045), paper(job, 0.78, 2.32, -0.86, -0.04), out1, pencil]);
    out1.visible = false; inner.set(0); // nothing is scored before you say yes
    m.run = async (tween, api) => {
        api.step(0); out1.visible = false; inner.set(0);
        await tween(1500, (t) => { cv.show(t, 1); job.show(t, 1); });
        cv.show(1, 1); job.show(1, 1); api.step(1);
        await inner.run(tween);
        api.step(2); out1.visible = true;
        await tween(800, (t) => { out1.position.y = lerp(-0.5, 0.46, out(t)); out1.position.z = lerp(0.6, 1.0, out(t)); });
    };
    return m;
}

/* CWT X Sentiment Agent: price as candles, mood as dots over them, and the test folds in front. */
export function foldsSet(make) {
    const n = 26, prices = []; let p = 1;
    for (let i = 0; i < n; i++) { const a = p; p += Math.sin(i * 0.62) * 0.1 + Math.sin(i * 1.9) * 0.09 + 0.012; prices.push([a, p, 0.06 + ((i * 37) % 11) / 90]); }
    const up = paint('#a99fff', 0.4), down = paint('#ff7fb0', 0.4), candles = prices.map(([a, b, w], i) => {
        const x = -1.5 + i * 0.12, g = group(box(0.082, Math.max(0.05, Math.abs(b - a)), 0.082, b > a ? up : down, 0, 0, 0, 0.015), cyl(0.012, Math.abs(b - a) + w * 2, b > a ? up : down, 0, 0, 0, 'y', 0.012, 8));
        g.position.set(x, 1.0 + (a + b) / 2, -0.74); return g;
    });
    const dots = prices.map((_, i) => part(new SphereGeometry(0.034, 12, 8), paint('yellow', 0.3), -1.5 + i * 0.12, 2.86 + Math.sin(i * 0.55 + 0.8) * 0.12, -0.7));
    const board = print(1200, 860, (c, w, h) => {
        c.fillStyle = '#12163a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,170,255,.2)'; c.lineWidth = 2;
        for (let x = 60; x < w; x += 90) { c.beginPath(); c.moveTo(x, 110); c.lineTo(x, h - 40); c.stroke(); } for (let y = 130; y < h - 30; y += 90) { c.beginPath(); c.moveTo(40, y); c.lineTo(w - 40, y); c.stroke(); }
        c.fillStyle = '#ffc22e'; c.font = F(700, 42); c.fillText('Mood on X', 46, 70); c.fillStyle = '#eceaff'; c.fillText('Bitcoin, daily', 300, 70); c.fillStyle = '#9ea4d4'; c.font = F(500, 34); c.textAlign = 'right'; c.fillText('sample data', w - 46, 70);
    });
    const posts = [['“BTC looks strong today”', '#a99fff', '+0.6'], ['“I sold everything”', '#ff7fb0', '−0.5'], ['“Not sure about this one”', '#ffd894', '0.0']].map(([t, col, s], i) => {
        const g = group(box(1.42, 0.36, 0.05, paint('paper'), 0, 0, 0, 0.03), face(1.38, 0.33, print(690, 165, (c, w, h) => { c.fillStyle = '#f7f7fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#0e1124'; c.font = F(600, 44); c.fillText(t, 22, 98, 500); round(c, w - 146, 38, 124, 88, 12, col); c.fillStyle = '#0e1124'; c.font = F(700, 46); c.textAlign = 'center'; c.fillText(s, w - 84, 98); }), 0, 0, 0.028));
        g.scale.setScalar(0.88); g.position.set(1.2, 0.62 + i * 0.44, 0.2 - i * 0.06); g.rotation.z = [0.03, -0.04, 0.02][i]; return g;
    });
    const label = face(2.75, 0.2, print(1100, 80, (c, w, h) => { c.fillStyle = '#272b40'; c.fillRect(0, 0, w, h); c.font = F(700, 44); c.textBaseline = 'middle'; [['train', '#a79dff', 70], ['skip 5 days', '#eceaff', 360], ['test', '#ff7d4d', 780]].forEach(([t, col, x]) => { round(c, x - 40, 26, 28, 28, 4, col); c.fillStyle = '#fff'; c.fillText(t, x, 42); }); }), 0, 0.075, 0.955);
    const inner = make(); inner.obj.add(label);
    const m = place(inner, 0.78, [-0.42, 0, 0.5], [box(3.5, 2.5, 0.08, paint('dark'), 0, 2.16, -0.9, 0.06), face(3.4, 2.4, board, 0, 2.16, -0.855), box(3.6, 0.09, 0.14, metal(), 0, 3.42, -0.88, 0.02), box(3.6, 0.09, 0.14, metal(), 0, 0.9, -0.88, 0.02), bolts([[-1.68, 3.42, -0.8], [1.68, 3.42, -0.8], [-1.68, 0.9, -0.8], [1.68, 0.9, -0.8]], 0.03), ...candles, ...dots, ...posts]);
    m.run = async (tween, api) => {
        api.step(0);
        await tween(1500, (t) => { candles.forEach((g, i) => { const k = out(clamp(t * 2 - i / n)); g.scale.y = Math.max(0.01, k); g.visible = k > 0.01; }); posts.forEach((g, i) => { const k = out(clamp(t * 2.4 - i * 0.45)); g.position.x = lerp(1.9, 1.2, k); g.position.z = 0.2 - i * 0.06 + (1 - k) * 0.8; g.visible = k > 0.01; }); dots.forEach((d) => { d.visible = false; }); });
        api.step(1);
        await tween(1300, (t) => { dots.forEach((d, i) => { d.visible = t * n >= i; }); posts.forEach((g, i) => { g.scale.setScalar(0.88 + 0.1 * Math.sin(Math.PI * clamp(t * 2 - i * 0.4))); }); });
        api.step(2);
        await inner.run(tween);
    };
    return m;
}

/* Harbor Downloads: the Mac is the harbour, the phone waits on the quay. */
export function harborSet(make) {
    const phone = live(360, 720, (c, w, h, a = 0.62, b = 1, saved = 0) => {
        c.fillStyle = '#10132c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = F(400, 44, 'Saira Stencil One'); c.fillText('Harbor', 30, 92);
        [['lecture-04.mp4', a, 'HTTP'], ['ubuntu.iso', b, 'Torrent'], ['notes.pdf', 1, 'HTTP']].forEach(([t, v, k], i) => {
            const y = 134 + i * 158; round(c, 22, y, w - 44, 138, 16, 'rgba(255,255,255,.1)'); c.fillStyle = '#fff'; c.font = F(600, 31); c.fillText(t, 42, y + 46);
            c.fillStyle = '#aab0dc'; c.font = F(500, 25); c.fillText(v >= 1 ? (!i && saved ? 'Saved on this phone' : 'On the Mac') : `${k}, ${Math.round(v * 100)}%`, 42, y + 82); round(c, 42, y + 100, w - 84, 13, 6, 'rgba(255,255,255,.18)'); round(c, 42, y + 100, Math.max(13, (w - 84) * v), 13, 6, v >= 1 ? '#2fd07f' : '#ff7d4d');
        });
        round(c, 22, 622, w - 44, 70, 14, saved ? '#2fd07f' : '#fff'); c.fillStyle = '#0b0d19'; c.font = F(700, 30); c.textAlign = 'center'; c.fillText(saved ? 'Saved' : 'Save to phone', w / 2, 667);
    });
    phone.show(0.1, 0.7, 0);
    const cell = group(box(0.94, 1.8, 0.09, paint('rubber', 0.3), 0, 0, 0, 0.09), face(0.86, 1.7, phone, 0, 0, 0.049), box(0.02, 0.2, 0.04, metal(), 0.475, 0.3, 0, 0.006), box(0.02, 0.12, 0.04, metal(), -0.475, 0.45, 0, 0.006), cyl(0.018, 0.01, paint('#1a1650', 0.1), 0, 0.8, 0.052, 'z')); cell.position.set(1.36, 1.12, 0.62); cell.rotation.set(-0.12, -0.2, 0);
    const sea = part(new PlaneGeometry(3.7, 2.2, 44, 20), paint('#4a3cd6', 0.18), 0, 0.2, -0.05); sea.rotation.x = -Math.PI / 2; sea.castShadow = false;
    const P = sea.geometry.attributes.position, wave = (t) => { for (let i = 0; i < P.count; i++) P.setZ(i, 0.045 * Math.sin(P.getX(i) * 3.6 + t * 5) + 0.03 * Math.sin(P.getY(i) * 5 - t * 4)); P.needsUpdate = true; sea.geometry.computeVertexNormals(); };
    wave(0);
    const stone = paint('#a59fc4', 0.8), quay = group(box(1.5, 0.36, 0.86, stone, 1.12, 0.18, 0.78, 0.04)); for (const x of [1.76]) quay.add(cyl(0.05, 0.16, paint('dark'), x, 0.42, 1.08), cyl(0.075, 0.04, paint('dark'), x, 0.5, 1.08));
    // the crane behind the ship, and a lighthouse
    const steel = paint('yellow', 0.45), crane = group(); for (const x of [-1.5, -0.75]) crane.add(box(0.09, 2.7, 0.09, steel, x, 1.45, -0.8, 0.02)); for (let i = 0; i < 5; i++) { const b = box(0.05, 0.88, 0.05, steel, -1.125, 0.55 + i * 0.5, -0.8, 0.01); b.rotation.z = i % 2 ? 1 : -1; crane.add(b); }
    crane.add(box(3.1, 0.13, 0.13, steel, -0.3, 2.84, -0.8, 0.02), cyl(0.014, 0.95, metal('dark'), 0.55, 2.35, -0.8, 'y', 0.014, 6), box(0.28, 0.1, 0.14, paint('dark'), 0.55, 1.86, -0.8, 0.03));
    const rungs = []; for (let i = 0; i < 16; i++) rungs.push([-1.5, 0.34 + i * 0.15, -0.72]);
    crane.add(many(new BoxGeometry(0.16, 0.018, 0.018), metal('dark'), rungs), box(0.42, 0.36, 0.34, paint('orange', 0.45), -0.42, 2.6, -0.76, 0.04), box(0.3, 0.17, 0.02, paint('#1a1650', 0.1), -0.42, 2.64, -0.585, 0.01), box(0.36, 0.26, 0.3, paint('dark'), -1.62, 2.78, -0.8, 0.03), box(0.2, 0.16, 0.2, paint('dark'), 0.55, 2.78, -0.8, 0.03), ring(0.07, 0.02, metal(), 0.55, 1.77, -0.8));
    crane.add(many(new BoxGeometry(0.03, 0.15, 0.03), steel, Array.from({ length: 15 }, (_, i) => [-1.7 + i * 0.2, 2.94, -0.8, 0, 0, i % 2 ? 0.7 : -0.7])), box(3.1, 0.035, 0.05, steel, -0.3, 3.01, -0.8, 0.01), bolts([-1.5, -0.75].flatMap((x) => [0.3, 1.45, 2.6].map((y) => [x, y, -0.75])), 0.022));
    quay.add(many(ring(0.07, 0.022, null, 0, 0, 0, 'z', 18).geometry, paint('rubber', 0.9), [0.55, 0.85, 1.15, 1.45, 1.75].map((x) => [x, 0.2, 1.22])), many(new BoxGeometry(0.012, 0.365, 0.866), paint('#8a84a8', 0.9), [0.75, 1.12, 1.5].map((x) => [x, 0.182, 0.78])));
    const house = group(ring(0.255, 0.012, metal(), 0, 1.68, 0, 'y'), many(cyl(0.008, 0.14, null, 0, 0, 0, 'y', 0.008, 6).geometry, metal(), Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.628) * 0.255, 1.61, Math.sin(i * 0.628) * 0.255])), box(0.12, 0.24, 0.04, paint('bottle'), 0, 0.16, 0.27, 0.02), many(new BoxGeometry(0.06, 0.09, 0.02), paint('bottle'), [[0, 0.92, 0.226], [0, 1.36, 0.212]]), cyl(0.2, 1.5, paint('paper', 0.5), 0, 0.75, 0, 'y', 0.29), cyl(0.235, 0.26, paint('orange', 0.5), 0, 0.62, 0, 'y', 0.262), cyl(0.21, 0.26, paint('orange', 0.5), 0, 1.16, 0, 'y', 0.232), cyl(0.26, 0.05, paint('dark'), 0, 1.52, 0), cyl(0.13, 0.22, paint('yellow', 0.3), 0, 1.66, 0), cyl(0.02, 0.2, paint('orange'), 0, 1.87, 0, 'y', 0.2)); house.position.set(1.42, 0.2, -0.85);
    const inner = make(['lecture-04', 'ubuntu', 'notes', 'photos', 'podcast', 'lecture-04']);
    const m = place(inner, 0.8, [-0.52, 0.12, 0.1], [box(3.7, 0.2, 2.2, paint('#2f2796', 0.4), 0, 0.07, -0.05, 0.04), sea, quay, crane, house, cell]);
    m.run = async (tween, api) => {
        api.step(0); let done = false; const landed = !inner.landed();
        (async () => { while (!done) { await tween(1400, (t) => { wave(t * Math.PI * 2 / 5 * 2); inner.obj.rotation.z = 0.02 * Math.sin(t * Math.PI * 2); }); await new Promise((q) => requestAnimationFrame(q)); } })();
        await tween(700, (t) => phone.show(0.1 * t, 0.7 + 0.1 * t, 0));
        api.step(1);
        const bar = tween(1700, (t) => phone.show(0.1 + 0.9 * t, 0.8 + 0.2 * t, 0));
        const lift = await inner.run(tween, { world: (v) => api.world(m.to(v)), arm: api.arm });
        await bar; api.step(2);
        phone.show(1, 1, landed ? 1 : 0); await wait(tween, 500);
        done = true;
        return m.to(lift);
    };
    return m;
}

/* STILL: the gallery wall. The new print joins it, and the filter dims the rest. */
const view = (n) => (c, w, h) => {
    const sky = [['#ffd9a0', '#ff8a5c'], ['#bfe3ff', '#5b9cff'], ['#2a2f6e', '#0e1130'], ['#ffc9de', '#ff7fb0'], ['#d9f2dc', '#7cc9a0'], ['#fff0c9', '#ffb02e']][n], g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sky[1]); g.addColorStop(1, sky[0]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const hill = (y, a, f, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, y * h + Math.sin(x * f + n * 2) * a + Math.sin(x * f * 2.7) * a * 0.3); c.lineTo(w, h); c.fill(); };
    if (n === 0) { c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(w * 0.66, h * 0.4, 44, 0, 7); c.fill(); hill(0.6, 26, 0.02, '#c8506b'); hill(0.76, 18, 0.03, '#5a2a63'); }
    if (n === 1) { c.fillStyle = '#f2f4fb'; c.beginPath(); c.moveTo(w * 0.1, h); c.lineTo(w * 0.45, h * 0.24); c.lineTo(w * 0.85, h); c.fill(); c.fillStyle = '#6d86c9'; c.beginPath(); c.moveTo(w * 0.45, h * 0.24); c.lineTo(w * 0.85, h); c.lineTo(w * 0.52, h); c.fill(); hill(0.84, 10, 0.03, '#2c4a7a'); }
    if (n === 2) { for (let i = 0; i < 9; i++) { const x = (i * w) / 9, t = h * (0.3 + ((i * 41) % 40) / 100); c.fillStyle = i % 2 ? '#181c48' : '#232968'; c.fillRect(x, t, w / 9 - 2, h); c.fillStyle = '#ffc95e'; for (let k = 0; k < 12; k++) if ((k * 7 + i * 5) % 3) c.fillRect(x + 7 + (k % 3) * 11, t + 14 + Math.floor(k / 3) * 22, 6, 9); } }
    if (n === 3) { c.strokeStyle = '#7a2a55'; c.lineWidth = 9; c.beginPath(); c.moveTo(w * 0.5, h); c.quadraticCurveTo(w * 0.44, h * 0.7, w * 0.52, h * 0.5); c.stroke(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; c.fillStyle = i % 2 ? '#fff' : '#ffe3ee'; c.beginPath(); c.ellipse(w * 0.52 + Math.cos(a) * 40, h * 0.42 + Math.sin(a) * 40, 36, 19, a, 0, 7); c.fill(); } c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(w * 0.52, h * 0.42, 22, 0, 7); c.fill(); }
    if (n === 4) { for (let i = 0; i < 7; i++) { const x = w * (0.08 + i * 0.14), s = 60 + ((i * 53) % 50); c.fillStyle = i % 2 ? '#2c7a58' : '#1d5c45'; c.beginPath(); c.moveTo(x - 32, h * 0.86); c.lineTo(x, h * 0.86 - s * 1.9); c.lineTo(x + 32, h * 0.86); c.fill(); } hill(0.84, 6, 0.04, '#174838'); }
    if (n === 5) { hill(0.55, 8, 0.012, '#4fb7d9'); hill(0.76, 12, 0.02, '#ffe2a6'); c.fillStyle = '#ff5a1c'; c.beginPath(); c.arc(w * 0.3, h * 0.66, 44, Math.PI, 0); c.fill(); c.strokeStyle = '#6b3b2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(w * 0.3, h * 0.64); c.lineTo(w * 0.31, h * 0.88); c.stroke(); }
};
export function cameraSet(make) {
    const names = ['Asha', 'Ravi', 'Asha', 'Meera', 'Ravi', 'Asha'], frames = [], hearts = [];
    const glow = lamp('dark'); glow.glow('yellow');
    const wall = box(3.6, 2.5, 0.08, paint('#f3ede4', 0.9), 0, 2.2, -0.9, 0.04);
    names.forEach((who, i) => {
        const mat = print(360, 330, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(16, 16, w - 32, 250); c.clip(); view(i)(c, w, 270); c.restore(); c.fillStyle = '#0e1124'; c.font = `italic 700 32px 'Bodoni Moda', serif`; c.font = F(600, 27); c.fillText(who, 20, 306); });
        const g = group(box(1.04, 0.96, 0.05, paint(i % 2 ? 'dark' : '#b98a5e', 0.5), 0, 0, 0, 0.012), face(0.94, 0.86, mat, 0, 0, 0.028)); g.position.set(-1.13 + (i % 3) * 1.13, 2.78 - Math.floor(i / 3) * 1.1, -0.82); g.userData.mat = mat;
        const heart = group(); for (const s of [-1, 1]) { const b = part(new SphereGeometry(0.052, 14, 10), paint('#ff2f5b', 0.3), s * 0.036, 0.02, 0); heart.add(b); } const tip = cyl(0.083, 0.1, paint('#ff2f5b', 0.3), 0, -0.048, 0, 'y', 0.004, 18); tip.scale.z = 0.6; heart.add(tip); heart.position.set(0.36, -0.34, 0.07); heart.visible = i === 2 || i === 5; g.add(heart);
        hearts.push(heart); frames.push(g);
    });
    const inner = make(view(0)), m = place(inner, 0.74, [-0.1, 0, 0.55], [wall, ...frames, cyl(0.03, 3.5, metal('#ffb02e'), 0, 3.52, -0.8, 'x'), ...[-1.13, 0, 1.13].map((x) => group(cyl(0.02, 0.3, metal('#ffb02e'), x, 3.5, -0.66, 'z'), cyl(0.05, 0.5, paint('dark'), x, 3.48, -0.5, 'x'), cyl(0.035, 0.44, glow, x, 3.455, -0.485, 'x'))), box(3.6, 0.16, 0.12, paint('#d8cbbb', 0.8), 0, 1.03, -0.84, 0.02), many(cyl(0.02, 0.05, null, 0, 0, 0, 'z', 0.02, 10).geometry, metal('#ffb02e'), names.map((_, i) => [-1.13 + (i % 3) * 1.13, 3.29 - Math.floor(i / 3) * 1.1, -0.83]))]);
    const last = frames[0], home = last.position.clone();
    m.run = async (tween, api) => {
        api.step(0); last.visible = false; hearts[0].visible = false; frames.forEach((f) => f.userData.mat.color.setScalar(1));
        await inner.run(tween);
        const from = V(0.66, 0.95, 1.2); last.visible = true; inner.hide();
        await tween(900, (t) => { const k = ease(t); last.position.lerpVectors(from, home, k); last.position.z += Math.sin(Math.PI * k) * 0.3; last.rotation.z = -0.1 * (1 - k); });
        api.step(1);
        await tween(500, (t) => frames.forEach((f, i) => { if (names[i] !== 'Asha') f.userData.mat.color.setScalar(1 - 0.72 * ease(t)); }));
        await wait(tween, 900); api.step(2); hearts[0].visible = true;
        await tween(600, (t) => { hearts[0].scale.setScalar(1 + 0.9 * Math.sin(Math.PI * t)); frames.forEach((f, i) => { if (names[i] !== 'Asha') f.userData.mat.color.setScalar(0.28 + 0.72 * ease(t)); }); });
    };
    return m;
}

/* SPRINIX: the plan on screen, a CSV going in and a report coming out. */
export function sprinixSet(make) {
    const steps = ['load_csv', 'filter_rows', 'sort_rows', 'calculate_stats', 'generate_report', 'if_else'];
    const scr = live(1100, 680, (c, w, h, done = 0, ok = 1) => {
        c.fillStyle = '#f3f2fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#262d66'; c.fillRect(0, 0, w, 74); c.fillStyle = '#fff'; c.font = F(900, 34, 'Chivo Mono'); c.fillText('SPRINIX', 28, 50);
        round(c, w - 270, 14, 246, 46, 8, ok ? '#2fd07f' : '#ffc22e'); c.fillStyle = '#0b0d19'; c.font = F(700, 25); c.textAlign = 'center'; c.fillText(ok ? 'Approved' : 'Waiting for you', w - 147, 46); c.textAlign = 'left';
        steps.forEach((s, i) => {
            const y = 98 + i * 94, on = i < Math.floor(done), now = i === Math.floor(done) && done % 1 > 0; round(c, 26, y, 460, 78, 12, now ? '#ffd2bf' : '#fff'); c.fillStyle = on ? '#1ea866' : '#c9c8dc'; c.beginPath(); c.arc(70, y + 39, 20, 0, 7); c.fill();
            if (on) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, y + 40); c.lineTo(68, y + 48); c.lineTo(81, y + 31); c.stroke(); } c.fillStyle = '#0e1124'; c.font = F(600, 32); c.fillText(s, 110, y + 50);
        });
        // the table itself: filtered at step 2, sorted at step 3
        const all = [['Kiran', 48], ['Divya', 91], ['Arun', 35], ['Sneha', 77], ['Rahul', 84], ['Isha', 62]], f = done >= 2 ? all.filter((r) => r[1] >= 60) : all, rows = done >= 3 ? [...f].sort((a, b) => b[1] - a[1]) : f;
        round(c, 516, 98, 558, 548, 12, '#fff'); c.fillStyle = '#6a6e92'; c.font = F(600, 27); c.fillText('name', 548, 142); c.fillText('score', 740, 142); c.fillText('sample data', 900, 142); if (done >= 1) rows.forEach(([a, b], i) => { const y = 160 + i * 58; c.fillStyle = i % 2 ? '#fff' : '#f3f2fb'; c.fillRect(530, y, 530, 56); c.fillStyle = '#0e1124'; c.font = F(500, 30); c.fillText(a, 548, y + 38); c.fillText(b, 740, y + 38); round(c, 820, y + 18, b * 2.2, 20, 5, '#7466ff'); });
        if (done >= 4) { round(c, 534, 540, 522, 88, 10, '#ffe9a8'); c.fillStyle = '#0e1124'; c.font = F(700, 32); c.fillText('4 rows kept, average 78.5', 556, 595); }
    });
    scr.show(0, 0);
    const sheet = (t, col) => { const mat = print(300, 380, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 84); c.fillStyle = '#0b0d19'; c.font = F(700, 42); c.fillText(t, 22, 58); c.fillStyle = '#c9c8dc'; for (let i = 0; i < 9; i++) { c.fillRect(22, 112 + i * 28, 90, 12); c.fillRect(134, 112 + i * 28, 60 + ((i * 47) % 70), 12); } }); return group(box(0.74, 0.94, 0.02, paint('paper'), 0, 0, 0, 0.005), face(0.72, 0.92, mat, 0, 0, 0.012)); };
    const csv = sheet('sample.csv', '#ff7fb0'), rep = sheet('report', '#ffc22e'), a = V(-1.55, 0.5, 0.75), b = V(1.52, 0.5, 0.75);
    csv.position.copy(a); csv.rotation.set(-0.14, 0.3, 0); rep.position.copy(b); rep.rotation.set(-0.14, -0.3, 0);
    const inner = make(), m = place(inner, 0.76, [0, 0, 0.5], [monitor(3.3, 2.04, scr, 0, 2.3, -0.75), csv, rep]);
    rep.visible = false;
    m.run = async (tween, api) => {
        api.step(1); rep.visible = false; scr.show(0, 1);
        await tween(500, (t) => { csv.position.set(lerp(a.x, -0.9, ease(t)), 0.5 + 0.8 * Math.sin(Math.PI * t), lerp(0.75, 0, ease(t))); }); csv.visible = false;
        api.step(2);
        await inner.run(tween, { at: (i, t) => { scr.show(i + Math.min(0.99, t + 0.01), 1); } });
        scr.show(6, 1); rep.visible = csv.visible = true; csv.position.copy(a);
        await tween(600, (t) => { rep.position.set(lerp(0.8, b.x, ease(t)), 0.5 + 0.7 * Math.sin(Math.PI * t), lerp(0, b.z, ease(t))); });
    };
    return m;
}
