import { certs } from '../data.js';
/* models.js: one object per build, each modelled on what that build does.
   A model is { obj, press, run }: press is where the arm touches it (model space, origin at the foot),
   run(tween, api) is what happens after the touch. Everything fits in about 2.9 wide by 2.6 tall. */
import {
    BoxGeometry, CatmullRomCurve3, CircleGeometry, ExtrudeGeometry, InstancedMesh, Object3D, Shape,
    SphereGeometry, TubeGeometry, Vector3,
} from '../../vendor/three.custom.min.js';
import { cameraSet, copilotSet, foldsSet, harborSet, jarvisSet, sprinixSet } from './sets.js';
import { PAINT, bolts, box, circle, clamp, cyl, ease, face, group, lamp, lerp, many, metal, out, paint, part, print, ring } from './kit.js';

const FONT = "'Funnel Sans', sans-serif";
const V = (x, y, z) => new Vector3(x, y, z);

/* Jarvis: a desk intercom. The key on top is push-to-talk; the grille moves like a voice. */
function jarvis() {
    const obj = group(), body = paint('bottle', 0.36), key = cyl(0.27, 0.2, paint('orange', 0.4), 0.62, 1.98, 0.02), on = lamp('dark');
    obj.add(box(2.5, 1.7, 1.0, body, 0, 0.98, 0, 0.24), box(2.2, 1.4, 0.06, paint('paper', 0.6), 0, 0.98, 0.5, 0.03));
    obj.add(cyl(0.36, 0.12, metal(), 0.62, 1.86, 0.02), key);
    for (const x of [-0.95, 0.95]) for (const z of [-0.3, 0.3]) obj.add(cyl(0.12, 0.14, paint('rubber', 0.9), x, 0.07, z));
    const dots = [], step = 0.112;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const r = Math.hypot(i, j); if (r <= 5.4) dots.push([i * step, j * step, r]); }
    const grille = new InstancedMesh(cyl(0.036, 0.03, null, 0, 0, 0, 'z', 0.036, 14).geometry, paint('deep', 0.7), dots.length), d = new Object3D();
    const speak = (t, amp) => {
        dots.forEach(([x, y, r], i) => {
            d.position.set(-0.38 + x, 1.0 + y, 0.535);
            d.scale.setScalar(1 + amp * 0.62 * Math.sin(r * 1.15 - t * 15) * (1 - r / 8));
            d.updateMatrix(); grille.setMatrixAt(i, d.matrix);
        });
        grille.instanceMatrix.needsUpdate = true;
    };
    speak(0, 0);
    obj.add(grille, ring(0.69, 0.035, metal(), -0.38, 1.0, 0.54));
    obj.add(cyl(0.19, 0.12, metal(), 0.72, 1.28, 0.55, 'z'), cyl(0.15, 0.16, paint('dark'), 0.72, 1.28, 0.58, 'z'), box(0.03, 0.12, 0.02, paint('paper'), 0.72, 1.34, 0.67, 0.005));
    obj.add(part(new SphereGeometry(0.075, 20, 14), on, 0.72, 0.8, 0.54));
    const neck = new CatmullRomCurve3([V(-0.8, 1.8, 0), V(-0.86, 2.15, 0.02), V(-0.72, 2.42, 0.16), V(-0.5, 2.46, 0.36)]);
    obj.add(part(new TubeGeometry(neck, 24, 0.035, 8), metal('dark')), cyl(0.1, 0.26, paint('rubber', 0.95), -0.42, 2.43, 0.47, 'z'));
    // badge, tuning window, a seam round the case, screws, a carrying handle and side vents
    obj.add(face(0.62, 0.17, print(496, 136, (c, w, h) => { c.fillStyle = PAINT.paper; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.orange; c.font = '400 116px Righteous, sans-serif'; c.fillText('Jarvis', 6, 104); }), 0.72, 1.53, 0.532));
    const scale = print(480, 130, (c, w, h) => { c.fillStyle = PAINT.deep; c.fillRect(0, 0, w, h); c.strokeStyle = PAINT.yellow; c.lineWidth = 5; for (let i = 0; i <= 20; i++) { c.beginPath(); c.moveTo(24 + i * 21.6, 24); c.lineTo(24 + i * 21.6, i % 5 ? 50 : 74); c.stroke(); } c.fillStyle = PAINT.paper; c.font = `600 34px ${FONT}`; ['cloud', 'local'].forEach((t, i) => c.fillText(t, i ? w - 106 : 24, 112)); c.fillStyle = PAINT.orange; c.fillRect(150, 12, 8, 72); });
    obj.add(box(0.7, 0.21, 0.03, metal(), 0.72, 0.53, 0.53, 0.02), face(0.64, 0.17, scale, 0.72, 0.53, 0.547), bolts([[-1.0, 1.58, 0.535], [1.0, 1.58, 0.535], [-1.0, 0.38, 0.535], [1.0, 0.38, 0.535]], 0.032), bolts(circle(8, 0.69, 0.575, -0.38, 1.0), 0.02));
    obj.add(box(2.515, 0.025, 1.015, paint('deep', 0.6), 0, 1.02, -0.02, 0.01), many(new BoxGeometry(0.02, 0.5, 0.045), paint('deep', 0.8), Array.from({ length: 7 }, (_, i) => [1.247, 1.0, -0.3 + i * 0.09])), many(cyl(0.012, 0.09, null, 0, 0, 0, 'z', 0.012, 8).geometry, paint('paper'), Array.from({ length: 11 }, (_, i) => [0.72 + Math.cos(-0.6 + i * 0.434) * 0.225, 1.28 + Math.sin(-0.6 + i * 0.434) * 0.225, 0.5])));
    obj.add(part(new TubeGeometry(new CatmullRomCurve3([V(-0.55, 1.8, -0.3), V(-0.5, 2.06, -0.3), V(0.1, 2.1, -0.3), V(0.55, 2.06, -0.3), V(0.6, 1.8, -0.3)]), 40, 0.045, 10), paint('orange', 0.45)), ring(0.105, 0.012, metal(), -0.42, 2.43, 0.55), many(new BoxGeometry(0.012, 0.03, 0.06), metal(), Array.from({ length: 12 }, (_, i) => [0.62 + Math.cos(i * 0.5236) * 0.272, 1.98, 0.02 + Math.sin(i * 0.5236) * 0.272, 0, -i * 0.5236, 0])));
    return {
        obj, press: V(0.62, 2.08, 0.02),
        run: async (tween) => {
            on.glow('green');
            tween(240, (t) => { key.position.y = 1.98 - 0.09 * Math.sin(Math.PI * t); });
            await tween(1900, (t) => speak(t * 1.9, Math.sin(Math.PI * t)));
        },
    };
}

/* AI Career Copilot: a résumé on a clipboard and the 0 to 100 gauge that reads it. */
function copilot(bare) {
    const obj = group(), R = 0.86;
    const sheet = print(420, 560, (c, w, h) => {
        c.fillStyle = '#f7f7fb'; c.fillRect(0, 0, w, h);
        c.fillStyle = PAINT.deep; c.fillRect(38, 40, 190, 26); c.globalAlpha = 0.55; c.fillRect(38, 80, 250, 9); c.globalAlpha = 1;
        let y = 128;
        for (const rows of [3, 4, 3, 3]) {
            c.fillStyle = PAINT.orange; c.fillRect(38, y, 84, 10); y += 26;
            c.fillStyle = '#8a8fb0';
            for (let i = 0; i < rows; i++) { c.fillRect(38, y, 250 + ((i * 97 + rows * 31) % 90), 8); y += 19; }
            y += 16;
        }
    });
    const board = group(box(1.7, 2.3, 0.08, paint('leaf', 0.6), 0, 1.15, 0, 0.06), face(1.48, 1.98, sheet, 0, 1.08, 0.046), box(0.62, 0.2, 0.12, metal(), 0, 2.24, 0.06, 0.04), cyl(0.1, 0.05, metal(), 0, 2.38, 0.06, 'z'));
    board.position.set(-0.52, 0.02, -0.18); board.rotation.x = -0.14;
    if (!bare) obj.add(board, box(1.3, 0.12, 0.3, paint('dark'), -0.52, 0.06, 0.02, 0.04));
    const dial = print(512, 512, (c, w) => {
        c.fillStyle = '#f7f7fb'; c.fillRect(0, 0, w, w);
        const m = w / 2, ang = (v) => Math.PI * (0.8 + 1.4 * (v / 100));
        // the four bands of the app's scoring rubric
        for (const [a, b, col] of [[0, 39, '#d8d8e6'], [40, 64, '#b9b2ff'], [65, 84, PAINT.leaf], [85, 100, PAINT.bottle]]) {
            c.beginPath(); c.strokeStyle = col; c.lineWidth = 42; c.arc(m, m, 190, ang(a), ang(b)); c.stroke();
        }
        c.fillStyle = PAINT.deep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 38px ${FONT}`;
        for (const v of [0, 40, 65, 85, 100]) c.fillText(v, m + Math.cos(ang(v)) * 136, m + Math.sin(ang(v)) * 136);
        c.strokeStyle = PAINT.deep; for (let v = 0; v <= 100; v += 2) { const a = ang(v), r0 = v % 10 ? 160 : 154; c.lineWidth = v % 10 ? 2 : 5; c.beginPath(); c.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0); c.lineTo(m + Math.cos(a) * 168, m + Math.sin(a) * 168); c.stroke(); }
        c.font = `600 34px ${FONT}`; c.fillText('match', m, m + 120);
    });
    const gauge = group(cyl(R + 0.08, 0.3, paint('bottle', 0.36), 0, 0, 0, 'z', R + 0.08, 64), ring(R + 0.02, 0.06, metal(), 0, 0, 0.16));
    const plate = part(new CircleGeometry(R, 56), dial, 0, 0, 0.158); plate.castShadow = false;
    const needle = group(box(0.72, 0.05, 0.03, paint('orange'), 0.24, 0, 0, 0.012), cyl(0.1, 0.09, paint('dark'), 0, 0, 0.01, 'z'));
    needle.position.z = 0.22;
    const set = (v) => { needle.rotation.z = -Math.PI * (0.8 + 1.4 * (v / 100)); };
    set(72);
    const knob = cyl(0.13, 0.16, paint('orange', 0.4), 0, R + 0.17, 0);
    gauge.add(plate, needle, knob, cyl(0.17, 0.08, metal(), 0, R + 0.08, 0));
    gauge.add(bolts(circle(12, R + 0.02, 0.215), 0.026), ring(R - 0.05, 0.012, paint('deep'), 0, 0, 0.18), cyl(0.045, 0.1, metal(), 0, 0, 0.24, 'z'), many(new BoxGeometry(0.02, 0.1, 0.03), paint('#c23d0c', 0.5), Array.from({ length: 14 }, (_, i) => [Math.cos(i * 0.4488) * 0.13, R + 0.17, Math.sin(i * 0.4488) * 0.13, 0, -i * 0.4488, 0])));
    obj.add(bolts([[0.28, 0.08, 0.725], [0.96, 0.08, 0.725]], 0.03), box(0.5, 0.05, 0.02, paint('yellow', 0.5), 0.62, 0.08, 0.725, 0.008));
    gauge.position.set(0.62, R + 0.14, 0.42);
    obj.add(gauge, box(0.9, 0.16, 0.6, paint('dark'), 0.62, 0.08, 0.42, 0.05));
    return {
        obj, set, press: V(0.62, R * 2 + 0.38, 0.42),
        run: async (tween) => {
            tween(240, (t) => { knob.position.y = R + 0.17 - 0.07 * Math.sin(Math.PI * t); });
            await tween(500, (t) => set(100 * ease(t)));
            await tween(1300, (t) => set(lerp(100, 72, out(t)) + 9 * Math.sin(t * 16) * (1 - t)));
        },
    };
}

/* CWT X Sentiment Agent: its walk-forward evaluation, to scale in blocks. Every row is one fold:
   indigo is training data, the gap is the five-day purge, orange is the test window. */
function folds() {
    const obj = group(box(2.9, 0.14, 1.9, paint('dark'), 0, 0.07, 0, 0.05)), rows = [];
    const u = 0.2, x0 = -1.3;
    for (let i = 0; i < 5; i++) {
        const row = group(), n = 4 + i, y = 0.36 + i * 0.36, z = 0.6 - i * 0.31;
        for (let k = 0; k < n; k++) row.add(box(u - 0.02, 0.32, 0.27, paint(k % 2 ? 'leaf' : 'bottle', 0.4), x0 + u * (k + 0.5), 0, 0, 0.03));
        const gx = x0 + u * n;
        row.add(cyl(0.018, u * 1.1, metal(), gx + u * 0.55, -0.12, 0, 'x'));
        row.add(box(u * 2 - 0.02, 0.32, 0.27, paint('orange', 0.4), gx + u * 2.1, 0, 0, 0.03));
        row.position.set(0, y, z);
        row.add(face(0.17, 0.2, print(128, 150, (c, w, h) => { c.fillStyle = PAINT.bottle; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.yellow; c.font = "900 118px Doto, sans-serif"; c.textAlign = 'center'; c.fillText(i + 1, w / 2, 116); }), x0 + u * 0.5, 0, 0.137), bolts([gx + u * 1.6, gx + u * 2.6].map((x) => [x, 0, 0.14]), 0.028));
        row.userData.y = y;
        obj.add(row, box(2.6, i * 0.36 + 0.06, 0.28, paint('paper', 0.7), 0, 0.14 + (i * 0.36 + 0.06) / 2, z, 0.02));
        rows.push(row);
    }
    const key = cyl(0.13, 0.14, paint('orange', 0.4), 1.2, 0.2, 0.78);
    obj.add(key, cyl(0.17, 0.05, metal(), 1.2, 0.16, 0.78));
    return {
        obj, press: V(1.2, 0.28, 0.78),
        run: async (tween) => {
            await tween(320, (t) => rows.forEach((r) => { r.position.y = r.userData.y - 0.35 * ease(t); r.scale.x = 1 - 0.98 * ease(t); r.position.x = x0 * (1 - r.scale.x); }));
            for (const r of rows) await tween(330, (t) => { r.scale.x = 0.02 + 0.98 * out(t); r.position.x = x0 * (1 - r.scale.x); r.position.y = r.userData.y - 0.35 * (1 - out(t)); });
        },
    };
}

/* Harbor Downloads: a ship with its cargo. The arm really unloads a container. */
function harbor(names = []) {
    const obj = group(), hull = new Shape();
    hull.moveTo(-1.3, 0.62); hull.lineTo(-1.18, 0.1); hull.quadraticCurveTo(-1.14, 0, -1.0, 0); hull.lineTo(0.82, 0); hull.quadraticCurveTo(1.02, 0.02, 1.12, 0.2); hull.lineTo(1.42, 0.82); hull.lineTo(0.98, 0.78); hull.lineTo(0.88, 0.62); hull.closePath();
    const ext = (shape, depth) => { const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -depth / 2); return g; };
    obj.add(part(ext(hull, 0.78), paint('bottle', 0.36), 0, 0.14, 0), box(2.18, 0.12, 0.99, paint('orange', 0.4), -0.14, 0.2, 0, 0.04), box(2.05, 0.05, 0.8, paint('paper', 0.7), -0.2, 0.83, 0, 0.02));
    obj.add(box(0.42, 0.86, 0.72, paint('paper', 0.5), -1.0, 1.25, 0, 0.05), box(0.5, 0.2, 0.84, paint('dark'), -0.99, 1.5, 0, 0.04), cyl(0.09, 0.42, paint('orange'), -1.06, 1.86, 0), cyl(0.094, 0.1, paint('dark'), -1.06, 2.03, 0));
    obj.add(cyl(0.018, 0.7, metal(), 1.14, 1.3, 0));
    for (const x of [-0.9, 0, 0.9]) obj.add(box(0.12, 0.1, 1.1, paint('dark'), x, 0.05, 0, 0.02));
    // portholes, bridge windows, railings, an anchor, draught marks, a radar and a funnel band
    const white = paint('paper', 0.5), dark = paint('dark');
    obj.add(many(ring(0.055, 0.016, null, 0, 0, 0, 'z', 20).geometry, metal(), [-0.95, -0.7, -0.45, -0.2, 0.05, 0.3, 0.55].map((x) => [x, 0.56, 0.5])), many(cyl(0.05, 0.02, null, 0, 0, 0, 'z', 0.05, 18).geometry, paint('yellow', 0.3), [-0.95, -0.7, -0.45, -0.2, 0.05, 0.3, 0.55].map((x) => [x, 0.56, 0.495])));
    obj.add(many(new BoxGeometry(0.1, 0.1, 0.02), paint('#1a1650', 0.12), [-1.14, -1.0, -0.86].map((x) => [x, 1.5, 0.425])), many(new BoxGeometry(0.02, 0.1, 0.12), paint('#1a1650', 0.12), [-0.26, -0.09, 0.09, 0.26].map((z) => [-0.735, 1.5, z])), box(0.14, 0.26, 0.02, dark, -1.0, 1.08, 0.366, 0.02), box(0.5, 0.03, 0.8, white, -1.0, 1.66, 0, 0.01));
    obj.add(many(cyl(0.009, 0.2, null, 0, 0, 0, 'y', 0.009, 6).geometry, white, [-0.44, 0.44].flatMap((z) => Array.from({ length: 11 }, (_, i) => [-0.72 + i * 0.17, 0.94, z]))), ...[-0.44, 0.44].flatMap((z) => [0.95, 1.04].map((y) => cyl(0.008, 1.72, white, 0.13, y, z, 'x', 0.008, 6))));
    obj.add(cyl(0.018, 0.2, metal(), 0.98, 0.5, 0.49), ring(0.07, 0.016, metal(), 0.98, 0.38, 0.49), box(0.12, 0.02, 0.02, metal(), 0.98, 0.56, 0.49, 0.005), many(new BoxGeometry(0.06, 0.012, 0.012), white, [0.3, 0.36, 0.42, 0.48].map((y) => [-1.08, y, 0.5])));
    obj.add(cyl(0.094, 0.06, paint('yellow', 0.4), -1.06, 1.9, 0), cyl(0.012, 0.34, metal(), -0.86, 1.86, 0.2), box(0.26, 0.035, 0.05, white, -0.86, 2.04, 0.2, 0.01), box(0.2, 0.13, 0.012, paint('orange', 0.5), 1.24, 1.56, 0, 0.004), part(new SphereGeometry(0.03, 10, 8), paint('green', 0.3), -0.75, 1.63, 0.42));
    const rib = new BoxGeometry(0.022, 0.3, 0.44), d = new Object3D();
    let made = 0;
    const container = (c, x, y, z) => {
        const g = group(box(0.72, 0.37, 0.41, paint(c, 0.5), 0, 0.19, 0, 0.015)), ribs = new InstancedMesh(rib, paint(c, 0.62), 11);
        for (let i = 0; i < 11; i++) { d.position.set(-0.3 + i * 0.06, 0.19, 0); d.updateMatrix(); ribs.setMatrixAt(i, d.matrix); }
        g.add(ribs, many(new BoxGeometry(0.012, 0.33, 0.022), metal(), [-0.13, -0.05, 0.05, 0.13].map((z) => [0.366, 0.19, z])), many(new BoxGeometry(0.06, 0.06, 0.06), paint('dark'), [-0.34, 0.34].flatMap((a) => [0.03, 0.35].flatMap((b) => [-0.19, 0.19].map((k) => [a, b, k])))));
        const word = names[made++];
        if (word) g.add(box(0.6, 0.17, 0.02, paint('paper'), 0, 0.2, 0.222, 0.005), face(0.58, 0.15, print(290, 75, (q, w, h) => { q.fillStyle = '#f7f7fb'; q.fillRect(0, 0, w, h); q.fillStyle = PAINT.deep; q.font = `700 46px ${FONT}`; q.textAlign = 'center'; q.fillText(word, w / 2, 53, w - 20); }), 0, 0.2, 0.234));
        g.position.set(x, y, z); obj.add(g); return g;
    };
    const colours = [['leaf', 'blue'], ['orange', 'leaf']];
    [0, 1].forEach((k) => [-0.23, 0.23].forEach((z, j) => container(colours[k][j], -0.36 + k * 0.78, 0.86, z)));
    container('blue', -0.36, 1.24, -0.2);
    const cargo = container('orange', 0.02, 1.24, 0.2);
    return {
        obj, landed: () => !!cargo.userData.landed, press: V(0.02, 1.62, 0.2), grip: 0.41,
        run: async (tween, { arm, world }) => {
            // from the deck to the quay, and back when asked again
            const there = cargo.userData.landed ? V(0.02, 1.24, 0.2) : V(1.42, 0.3, 0.86), from = cargo.position.clone();
            cargo.userData.landed = !cargo.userData.landed;
            await tween(1700, (t) => {
                const k = ease(t);
                cargo.position.lerpVectors(from, there, k);
                cargo.position.y += 0.85 * Math.sin(Math.PI * k);
                arm.hold(world(V(cargo.position.x, cargo.position.y + 0.38, cargo.position.z)));
            });
            return V(there.x, there.y + 0.38, there.z); // where to grip it next time
        },
    };
}

/* STILL: a camera that prints. */
function camera(view) {
    const obj = group(), leather = paint('bottle', 0.75), chrome = metal('#dcd6e2', 0.25);
    obj.add(box(2.5, 1.3, 0.72, leather, 0, 0.72, 0, 0.14), box(2.52, 0.34, 0.74, chrome, 0, 1.52, 0, 0.1), box(2.52, 0.12, 0.74, chrome, 0, 0.1, 0, 0.05));
    obj.add(box(0.86, 0.3, 0.66, chrome, -0.05, 1.8, 0, 0.09), box(0.4, 0.17, 0.05, paint('rubber', 0.15), -0.05, 1.8, 0.33, 0.02));
    obj.add(cyl(0.2, 0.17, metal('dark'), -0.88, 1.77, 0), cyl(0.14, 0.12, chrome, 0.6, 1.75, 0));
    const button = cyl(0.12, 0.16, paint('orange', 0.4), 0.95, 1.76, 0), flash = lamp('dark');
    obj.add(button, cyl(0.17, 0.06, metal('dark'), 0.95, 1.71, 0), box(0.4, 0.2, 0.05, flash, 0.86, 1.5, 0.37, 0.03));
    const lens = group(cyl(0.62, 0.24, chrome, 0, 0, 0, 'z', 0.62, 56), cyl(0.55, 0.34, metal('dark', 0.45), 0, 0, 0.22, 'z', 0.55, 56), ring(0.55, 0.03, paint('orange'), 0, 0, 0.3), ring(0.47, 0.07, metal('dark', 0.3), 0, 0, 0.4));
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = box(0.035, 0.05, 0.13, metal('dark', 0.5), Math.cos(a) * 0.565, Math.sin(a) * 0.565, 0.2, 0.01); r.rotation.z = a; lens.add(r); }
    const glass = part(new SphereGeometry(0.62, 40, 20, 0, Math.PI * 2, 0, 0.75), paint('#141a3a', 0.06), 0, 0, -0.1);
    glass.rotation.x = Math.PI / 2; lens.add(glass);
    // the ring of small print round the glass
    const small = print(512, 512, (c, w) => { c.fillStyle = '#17152c'; c.fillRect(0, 0, w, w); c.fillStyle = PAINT.paper; c.font = `600 34px ${FONT}`; c.textAlign = 'center'; [...'STILL 30 photos 1 : 1.8 '].forEach((t, i, a) => { c.save(); c.translate(w / 2, w / 2); c.rotate((i / a.length) * 6.283); c.fillText(t, 0, -212); c.restore(); }); });
    const rim = part(new CircleGeometry(0.47, 56), small, 0, 0, 0.33); rim.castShadow = false; lens.add(rim, cyl(0.028, 0.03, paint('orange'), 0, 0.585, 0.33, 'z'));
    lens.position.set(-0.05, 0.8, 0.42);
    obj.add(lens);
    // engraved name, dial numbers, viewfinder and range windows, winding lever, strap lugs, self timer, grain in the leather
    const word = (t, w, h, font, col, back) => print(w, h, (c) => { c.fillStyle = back; c.fillRect(0, 0, w, h); c.fillStyle = col; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 4); });
    obj.add(face(0.5, 0.15, word('STILL', 400, 120, "italic 700 104px 'Bodoni Moda', serif", PAINT.deep, '#dcd6e2'), -0.86, 1.53, 0.375));
    obj.add(box(0.26, 0.15, 0.03, paint('dark'), 0.42, 1.53, 0.37, 0.02), box(0.2, 0.1, 0.03, paint('#2b2670', 0.08), 0.42, 1.53, 0.378, 0.015), box(0.1, 0.1, 0.03, paint('yellow', 0.2), 0.2, 1.53, 0.373, 0.015));
    obj.add(many(new BoxGeometry(0.014, 0.11, 0.03), metal('dark', 0.5), Array.from({ length: 26 }, (_, i) => [-0.88 + Math.cos(i * 0.2417) * 0.2, 1.78, Math.sin(i * 0.2417) * 0.2, 0, -i * 0.2417, 0])), many(new BoxGeometry(0.014, 0.08, 0.02), metal('dark', 0.5), Array.from({ length: 20 }, (_, i) => [0.6 + Math.cos(i * 0.314) * 0.14, 1.76, Math.sin(i * 0.314) * 0.14, 0, -i * 0.314, 0])), box(0.34, 0.03, 0.08, chrome, 0.74, 1.83, -0.12, 0.012));
    obj.add(ring(0.07, 0.018, metal(), -1.3, 1.42, 0, 'x'), ring(0.07, 0.018, metal(), 1.3, 1.42, 0, 'x'), box(0.36, 0.03, 0.3, metal(), -0.05, 1.965, 0, 0.01), box(0.05, 0.05, 0.3, metal(), -0.2, 1.985, 0, 0.01), box(0.05, 0.05, 0.3, metal(), 0.1, 1.985, 0, 0.01), cyl(0.1, 0.05, chrome, 0.95, 1.08, 0.37, 'z'), box(0.05, 0.3, 0.04, chrome, 0.95, 0.96, 0.4, 0.015), cyl(0.035, 0.06, paint('orange'), 0.95, 1.08, 0.38, 'z'));
    const dots = []; for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) { const x = -1.12 + i * 0.09 + (j % 2) * 0.045, y = 0.24 + j * 0.092; if (Math.hypot(x + 0.05, y - 0.8) > 0.66 && Math.hypot(x - 0.95, y - 1.0) > 0.22) dots.push([x, y, 0.36]); }
    obj.add(many(new SphereGeometry(0.014, 6, 5), paint('#383585', 0.6), dots));
    const photo = print(360, 420, (c, w) => {
        c.fillStyle = '#f7f7fb'; c.fillRect(0, 0, w, 420);
        c.save(); c.beginPath(); c.rect(24, 24, w - 48, 300); c.clip();
        view(c, w, 330);
        c.restore();
    });
    const paper = group(box(0.92, 1.07, 0.02, paint('paper'), 0, 0, 0, 0.008), face(0.9, 1.05, photo, 0, 0, 0.012));
    paper.position.set(0.82, 0.75, -0.2); paper.visible = false;
    obj.add(paper);
    return {
        obj, hide: () => { paper.visible = false; }, press: V(0.95, 1.86, 0),
        run: async (tween) => {
            tween(220, (t) => { button.position.y = 1.76 - 0.07 * Math.sin(Math.PI * t); });
            flash.glow('paper'); flash.emissiveIntensity = 2.2;
            await tween(200, (t) => { flash.emissiveIntensity = 2.2 * (1 - t); });
            flash.glow('dark');
            paper.visible = true;
            await tween(1100, (t) => {
                const k = out(t);
                paper.position.set(lerp(0.82, 1.02, k), lerp(0.75, 0.52, k), lerp(-0.2, 0.86, k)); paper.rotation.set(-0.16 * k, -0.12 * k, -0.1 * k);
            });
        },
    };
}

/* SPRINIX: a console with exactly six keys, one per allowed action, and a guarded approve switch. */
function sprinix() {
    const obj = group(), side = new Shape();
    side.moveTo(-0.85, 0); side.lineTo(0.85, 0); side.lineTo(0.85, 0.42); side.lineTo(-0.62, 1.62); side.lineTo(-0.85, 1.62); side.closePath();
    const g = new ExtrudeGeometry(side, { depth: 2.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4 });
    g.translate(0, 0, -1.25); g.rotateY(-Math.PI / 2);
    obj.add(part(g, paint('bottle', 0.36), 0, 0.06, 0));
    const deck = group();
    deck.position.set(0, 1.14, 0.17); deck.rotation.x = Math.atan2(1.2, 1.47) - Math.PI / 2 + Math.PI / 2;
    obj.add(deck);
    deck.add(box(2.3, 0.05, 1.6, paint('paper', 0.6), 0, 0.02, 0, 0.02));
    const names = ['load_csv', 'filter_rows', 'sort_rows', 'calculate_stats', 'generate_report', 'if_else'], keys = [];
    names.forEach((n, i) => {
        const label = print(256, 176, (c, w, h) => {
            c.fillStyle = '#e4e3f2'; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.deep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `650 44px ${FONT}`;
            n.split('_').forEach((t, k, a) => c.fillText(t + (k < a.length - 1 ? '_' : ''), w / 2, h / 2 + (k - (a.length - 1) / 2) * 50));
        });
        const top = face(0.58, 0.4, label, 0, 0.146, 0.02); top.rotation.x = -Math.PI / 2;
        const l = lamp('dark'), k = group(box(0.68, 0.26, 0.56, paint('leaf', 0.5), 0, 0, 0, 0.06), top, box(0.3, 0.02, 0.05, l, 0, 0.138, -0.235, 0.01));
        k.position.set(-0.75 + (i % 3) * 0.75, 0.14, -0.42 + Math.floor(i / 3) * 0.6);
        k.userData.lamp = l;
        deck.add(k); keys.push(k);
    });
    deck.add(bolts([[-1.08, 0.05, -0.72], [1.08, 0.05, -0.72], [-1.08, 0.05, 0.72], [1.08, 0.05, 0.72]], 0.035, metal('dark'), 'y'), box(2.2, 0.012, 0.02, paint('leaf', 0.5), 0, 0.05, 0.42, 0.004), many(cyl(0.02, 0.03, null, 0, 0, 0, 'y', 0.02, 10).geometry, paint('leaf', 0.4), [-0.375, 0.375].flatMap((x) => [-0.42, 0.18].map((z) => [x, 0.06, z]))));
    obj.add(face(0.92, 0.2, print(736, 160, (c, w, h) => { c.fillStyle = PAINT.bottle; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.paper; c.font = "900 120px 'Chivo Mono', monospace"; c.fillText('SPRINIX', 24, 120); }), -0.68, 0.27, 0.918), many(new BoxGeometry(0.03, 0.22, 0.02), paint('deep', 0.9), Array.from({ length: 12 }, (_, i) => [0.42 + i * 0.066, 0.27, 0.912])));
    for (const x of [-1.33, 1.33]) obj.add(bolts([[x, 0.24, -0.6], [x, 0.24, 0.6], [x, 1.35, -0.6]], 0.045, metal(), 'x'), many(new BoxGeometry(0.02, 0.035, 0.42), paint('deep', 0.9), [0.4, 0.5, 0.6, 0.7].map((y) => [x * 0.99, y, -0.2])));
    for (const x of [-1.0, 1.0]) for (const z of [-0.6, 0.6]) obj.add(cyl(0.1, 0.07, paint('rubber', 0.9), x, 0.015, z));
    const go = box(0.56, 0.16, 0.26, paint('orange', 0.4), 0.55, 0.09, 0.62, 0.04), cover = group(box(0.72, 0.08, 0.36, paint('yellow', 0.4), 0, 0.17, 0.18, 0.03), box(0.72, 0.2, 0.05, paint('yellow', 0.4), 0, 0.09, 0.36, 0.02));
    cover.position.set(0.55, 0.05, 0.42);
    const plate = print(384, 80, (c, w, h) => { c.fillStyle = '#f1f0f8'; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.deep; c.textBaseline = 'middle'; c.font = `650 44px ${FONT}`; c.fillText('approve run', 14, h / 2 + 2); });
    const word = face(1.0, 0.21, plate, -0.45, 0.05, 0.62); word.rotation.x = -Math.PI / 2;
    deck.add(go, cover, word);
    return {
        obj, press: V(0.55, 0.95, 0.72),
        before: (tween) => tween(320, (t) => { cover.rotation.x = -1.9 * ease(t); }),
        run: async (tween, api) => {
            tween(220, (t) => { go.position.y = 0.09 - 0.05 * Math.sin(Math.PI * t); });
            keys.forEach((k) => k.userData.lamp.glow('dark'));
            for (const [i, k] of keys.entries()) { await tween(420, (t) => { api.at(i, t); k.position.y = 0.14 - 0.09 * Math.sin(Math.PI * t); }); k.userData.lamp.glow('green'); }
            await tween(320, (t) => { cover.rotation.x = -1.9 * (1 - ease(t)); });
        },
    };
}

export const MODELS = {
    jarvis: () => jarvisSet(jarvis), 'ai-career-copilot': () => copilotSet(copilot), 'cwt-x-sentiment-agent': () => foldsSet(folds),
    'harbor-downloads': () => harborSet(harbor), 'still-photo-archive': () => cameraSet(camera), sprinix: () => sprinixSet(sprinix),
};

/* The end of the page: an airmail letter, and the postbox it goes into. */
export function envelope() {
    const W = 2.5, H = 1.56, edge = [PAINT.orange, PAINT.paper, PAINT.leaf, PAINT.paper];
    const front = print(1250, 780, (c, w, h) => {
        for (let i = -20; i < 40; i++) { c.fillStyle = edge[((i % 4) + 4) % 4]; c.beginPath(); c.moveTo(i * 52, 0); c.lineTo(i * 52 + 52, 0); c.lineTo(i * 52 + 52 - 260, h); c.lineTo(i * 52 - 260, h); c.fill(); }
        c.fillStyle = PAINT.paper; c.beginPath(); c.roundRect(30, 30, w - 60, h - 60, 8); c.fill();
        c.fillStyle = PAINT.deep; c.font = `600 34px ${FONT}`; c.fillText('T. Nitish Venkateswara Chowdary', 74, 104); c.font = `500 30px ${FONT}`; c.fillText('VIT-AP University, Andhra Pradesh', 74, 146);
        c.font = "italic 400 104px Molle, cursive"; c.fillText('Hello!', 380, 420); c.font = `600 44px ${FONT}`; c.fillText('To whoever is hiring', 390, 500); c.fillText('this year’s AI and ML interns', 390, 558);
        c.strokeStyle = 'rgba(20,18,58,.28)'; c.lineWidth = 3; for (const y of [518, 576]) { c.beginPath(); c.moveTo(390, y); c.lineTo(1010, y); c.stroke(); }
        // the stamp: this page's arm, on a perforated edge
        const x = w - 300, y = 62, sw = 216, sh = 262; c.fillStyle = '#fff'; c.fillRect(x, y, sw, sh); c.fillStyle = PAINT.paper; for (let i = 0; i <= 9; i++) for (const q of [y, y + sh]) { c.beginPath(); c.arc(x + (i * sw) / 9, q, 8, 0, 7); c.fill(); } for (let i = 1; i < 11; i++) for (const q of [x, x + sw]) { c.beginPath(); c.arc(q, y + (i * sh) / 11, 8, 0, 7); c.fill(); }
        c.fillStyle = PAINT.leaf; c.fillRect(x + 20, y + 20, sw - 40, sh - 40); c.fillStyle = PAINT.yellow; c.beginPath(); c.arc(x + 82, y + 98, 40, 0, 7); c.fill();
        c.strokeStyle = PAINT.orange; c.lineWidth = 22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 160, y + 216); c.lineTo(x + 166, y + 120); c.lineTo(x + 104, y + 66); c.lineTo(x + 78, y + 134); c.stroke(); c.fillStyle = PAINT.deep; for (const [a, b] of [[166, 120], [104, 66]]) { c.beginPath(); c.arc(x + a, y + b, 9, 0, 7); c.fill(); } c.fillRect(x + 134, y + 206, 54, 20);
        c.strokeStyle = 'rgba(20,18,58,.72)'; c.lineWidth = 5; for (const r of [92, 64]) { c.beginPath(); c.arc(x - 60, y + 150, r, 0, 7); c.stroke(); } c.fillStyle = 'rgba(20,18,58,.8)'; c.textAlign = 'center'; c.font = `700 30px ${FONT}`; c.fillText('2026', x - 60, y + 160); for (let i = 0; i < 4; i++) { c.beginPath(); for (let k = 0; k <= 190; k += 6) c.lineTo(x + 30 + k, y + 108 + i * 26 + Math.sin(k / 15) * 7); c.stroke(); }
        c.fillStyle = PAINT.orange; c.textAlign = 'left'; c.font = `700 34px ${FONT}`; c.beginPath(); c.roundRect(74, 640, 178, 62, 8); c.fill(); c.fillStyle = PAINT.deep; c.fillText('By robot', 92, 683);
    });
    const obj = group(box(W, H, 0.05, paint('paper', 0.8), 0, 0, 0, 0.012), face(W - 0.02, H - 0.02, front, 0, 0, 0.027));
    // a raised stamp and soft paper edges, so it is not one flat card
    obj.add(box(W * 0.985, H * 0.975, 0.05, paint('#efe2cf', 0.9), 0, 0, -0.03, 0.02), box(0.43, 0.52, 0.012, paint('paper', 0.8), W / 2 - 0.384, H / 2 - 0.386, 0.024, 0.002));
    return { obj, H };
}
export function postbox() {
    const obj = group(), red = paint('orange', 0.34), sign = print(900, 230, (c, w, h) => { c.fillStyle = PAINT.paper; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.deep; c.font = "700 132px 'Funnel Display'"; c.textAlign = 'center'; c.fillText('Internships', w / 2, 160); });
    const times = print(520, 420, (c, w, h) => { c.fillStyle = PAINT.paper; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.deep; c.font = `700 52px ${FONT}`; c.fillText('Next collection', 36, 84); c.font = "700 128px 'Funnel Display'"; c.fillText('Now', 34, 220); c.font = `500 40px ${FONT}`; c.fillText('Replies go to Nitish,', 36, 306); c.fillText('not to a robot.', 36, 356); });
    for (const x of [-1.05, 1.05]) for (const z of [-0.35, 0.35]) obj.add(box(0.2, 0.3, 0.2, paint('dark'), x, 0.15, z, 0.04));
    obj.add(box(2.9, 1.95, 1.2, red, 0, 1.2, 0, 0.16));
    // the lid is two halves, so the slot is a real gap
    for (const s of [-1, 1]) obj.add(box(3.06, 0.24, 0.5, red, 0, 2.2, s * 0.4, 0.08));
    obj.add(box(2.7, 0.05, 0.32, paint('rubber', 0.9), 0, 2.13, 0, 0.01), box(2.86, 0.05, 0.05, metal(), 0, 2.325, 0.18, 0.015), box(2.86, 0.05, 0.05, metal(), 0, 2.325, -0.18, 0.015));
    obj.add(face(2.2, 0.56, sign, 0, 1.72, 0.606), box(2.3, 0.66, 0.03, metal(), 0, 1.72, 0.59, 0.03), face(0.94, 0.76, times, -0.72, 0.8, 0.606), box(1.02, 0.84, 0.03, metal(), -0.72, 0.8, 0.59, 0.03));
    [PAINT.yellow, PAINT.paper, PAINT.blue, PAINT.leaf].forEach((c, i) => obj.add(box(1.0, 0.1, 0.03, paint(c, 0.5), 0.72, 1.06 - i * 0.13, 0.6, 0.012)));
    obj.add(cyl(0.07, 0.05, metal(), 0.72, 0.5, 0.61, 'z'), cyl(0.02, 0.07, paint('rubber'), 0.72, 0.5, 0.62, 'z'));
    // a door with hinges and a handle, rivets along the edges, a rain lip and a stripe band
    const deepRed = paint('#d9430d', 0.42);
    obj.add(box(2.62, 1.12, 0.02, deepRed, 0, 0.84, 0.6, 0.05), box(2.56, 1.06, 0.03, red, 0, 0.84, 0.6, 0.05), many(cyl(0.05, 0.2, null, 0, 0, 0).geometry, metal(), [[-1.3, 1.16, 0.62], [-1.3, 0.52, 0.62]]), box(0.09, 0.3, 0.05, metal(), 1.17, 0.84, 0.63, 0.02), cyl(0.03, 0.09, metal(), 1.17, 0.75, 0.64, 'z'));
    obj.add(bolts([-1.36, 1.36].flatMap((x) => [0.42, 0.8, 1.2, 1.6, 1.98].map((y) => [x, y, 0.605])), 0.028), box(3.0, 0.05, 1.28, deepRed, 0, 2.08, 0, 0.02), box(2.94, 0.09, 1.23, paint('deep', 0.5), 0, 0.3, 0, 0.03), bolts([-1.32, -0.66, 0, 0.66, 1.32].map((x) => [x, 2.2, 0.655]), 0.03), many(new BoxGeometry(0.02, 0.5, 0.035), deepRed, Array.from({ length: 9 }, (_, i) => [1.452, 0.95, -0.32 + i * 0.08])));
    obj.add(face(0.42, 0.42, print(256, 256, (c, w) => { c.fillStyle = PAINT.orange; c.fillRect(0, 0, w, w); c.fillStyle = PAINT.paper; c.beginPath(); c.arc(w / 2, w / 2, 118, 0, 7); c.fill(); c.fillStyle = PAINT.orange; c.font = 'italic 400 150px Molle, cursive'; c.textAlign = 'center'; c.fillText('N', w / 2 - 4, 180); }), 0.22, 0.62, 0.618));
    const flag = group(cyl(0.09, 0.1, metal('dark'), 0, 0, 0, 'z'), bolts([[0, 0, 0.055]], 0.04), box(0.07, 0.86, 0.06, metal(), 0, 0.4, 0, 0.02), box(0.46, 0.3, 0.05, paint('yellow', 0.4), -0.24, 0.68, 0, 0.03)); flag.position.set(-1.54, 1.35, 0.2); flag.rotation.z = 1.5;
    obj.add(flag);
    return { obj, flag, slot: 2.34 };
}

/* ---------- things on a wire. rope.js works out where every part hangs; stage.js puts them there. ---------- */
const clip = (y = 0) => group(many(new BoxGeometry(0.165, 0.014, 0.165), paint('#c23d0c', 0.5), [-0.02, -0.06, -0.1, -0.14].map((k) => [0, y + k, 0])), ring(0.055, 0.014, metal(), 0, y + 0.02, 0.09, 'z', 20), box(0.03, 0.2, 0.02, metal(), 0, y - 0.18, 0.085, 0.006), box(0.16, 0.34, 0.16, paint('orange', 0.4), 0, y - 0.1, 0, 0.03), cyl(0.05, 0.2, metal(), 0, y + 0.02, 0.05, 'z'));

/* Credential cards use the listed title and issuer. */
export function hangCert(id) {
    const card = group(), obj = group(); card.position.y = 0.24; obj.add(card); // the origin is the line between the two pegs
    const m = { obj, parts: [], kind: 'cert', a: 0.97, h: 1.9, wide: 3.1, tall: 2.6 }, W = 2.7;
    const cert = certs.find((item) => item.id === id);
    const ready = Promise.resolve().then(() => {
        const w = W, h = 1.65;
        const mat = print(1000, 611, (c, width, height) => {
            c.fillStyle = PAINT.paper;
            c.fillRect(0, 0, width, height);
            c.strokeStyle = PAINT.bottle;
            c.lineWidth = 6;
            c.strokeRect(25, 25, width - 50, height - 50);
            c.fillStyle = PAINT.deep;
            c.textAlign = 'center';
            c.font = `500 44px ${FONT}`;
            c.fillText(cert?.issuer || 'Credential', width / 2, 195, width - 125);
            c.font = `700 55px ${FONT}`;
            c.fillText(cert?.title || 'Certificate of completion', width / 2, 325, width - 125);
        });
        mat.roughness = 0.5;
        card.add(box(w + 0.14, h + 0.14, 0.05, paint('paper', 0.6), 0, -h / 2 - 0.22, 0, 0.02), face(w, h, mat, 0, -h / 2 - 0.22, 0.028));
        // a frame: a bevelled moulding, brass corners and a backing board
        const y = -h / 2 - 0.22, W2 = w / 2 + 0.05, H2 = h / 2 + 0.05, wood = paint('bottle', 0.4), brass = metal('#ffb02e', 0.3);
        for (const s of [-1, 1]) card.add(box(0.07, h + 0.17, 0.1, wood, s * W2, y, 0.01, 0.02), box(w + 0.17, 0.07, 0.1, wood, 0, y + s * H2, 0.01, 0.02));
        card.add(many(new BoxGeometry(0.2, 0.026, 0.02), brass, [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * (W2 - 0.08), y + b * H2, 0.062]))), many(new BoxGeometry(0.026, 0.2, 0.02), brass, [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * W2, y + b * (H2 - 0.08), 0.062]))), bolts([-1, 1].flatMap((a) => [-1, 1].map((b) => [a * W2, y + b * H2, 0.075])), 0.016), box(w + 0.1, h + 0.1, 0.03, paint('#b98a5e', 0.8), 0, y, -0.04, 0.01));
        m.pegs = [clip(-0.06), clip(-0.06)]; m.parts = m.pegs; m.a = w * 0.36; m.h = h; m.loaded = true;
    });
    m.ready = ready;
    return m;
}

/* An internship, as a tag on a strap. */
export function hangTag(id, { name, role, when, long }, colour) {
    const front = print(620, 860, (c, w, h) => {
        c.fillStyle = colour; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.deep; c.textBaseline = 'alphabetic';
        c.font = "700 250px 'Funnel Display'"; c.fillText(long[0], 44, 330);
        c.font = "600 74px 'Funnel Display'"; c.fillText(long[1], 52, 420);
        c.fillRect(52, 480, w - 104, 5);
        let size = 74; do { c.font = `600 ${size -= 2}px 'Funnel Display'`; } while (c.measureText(name).width > w - 104);
        c.setLineDash([16, 12]); c.lineWidth = 4; c.strokeStyle = 'rgba(20,18,58,.4)'; c.beginPath(); c.roundRect(20, 20, w - 40, h - 40, 26); c.stroke(); c.setLineDash([]);
        c.fillText(name, 52, 590); c.font = `500 42px ${FONT}`; c.fillText(role, 52, 660); c.fillText(when, 52, 780);
    });
    const obj = group(), card = group(box(1.9, 2.62, 0.12, paint(colour, 0.5), 0, -2.3, 0, 0.1), face(1.8, 2.5, front, 0, -2.3, 0.064));
    card.position.y = 1.1; obj.add(card); // the origin is the slot at the top of the tag
    const band = (h, ...more) => group(box(0.22, h + 0.05, 0.04, paint('orange', 0.6), 0, -h / 2, 0, 0.012), many(new BoxGeometry(0.014, 0.05, 0.01), paint('paper'), [-0.085, 0.085].flatMap((x) => Array.from({ length: 4 }, (_, i) => [x, -0.05 - i * 0.1, 0.024]))), ...more);
    // metal rim, eyelet, stitched strap with a buckle
    card.add(box(1.96, 2.68, 0.09, metal('#dcd6e2', 0.35), 0, -2.3, 0, 0.12), bolts([[-0.85, -1.1, 0.07], [0.85, -1.1, 0.07], [-0.85, -3.5, 0.07], [0.85, -3.5, 0.07]], 0.03), box(0.5, 0.12, 0.14, paint('deep'), 0, -1.12, 0, 0.04));
    const pegs = [clip()], strap = [band(0.4), band(0.4, box(0.28, 0.06, 0.07, metal(), 0, -0.06, 0.01, 0.015)), group(ring(0.13, 0.035, metal(), 0, -0.1, 0), ring(0.075, 0.025, metal(), 0, -0.25, 0, 'x'))];
    return { obj, pegs, strap, parts: [...pegs, ...strap], kind: 'tag', half: 0.8, h: 2.5, loaded: true, ready: Promise.resolve(), wide: 2.7, tall: 3.9 };
}
