/* stage.js: the workshop behind the page. One world unit is S pixels and the camera follows the scroll, so every
   [data-spot] in the HTML is also a place in 3D: move the element and its object moves with it.
   Frames are drawn only when something changed. Without WebGL the page keeps its plain layout. */
import {
    CatmullRomCurve3, Color, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, NeutralToneMapping, Object3D,
    PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RoomEnvironment, Scene, ShadowMaterial, Shape, SphereGeometry,
    TubeGeometry, Vector3, WebGLRenderer,
} from '../vendor/three.custom.min.js';
import { onYes, answered } from './ask.js';
import { certs } from './data.js';
import { emit, on, reducedMotion } from './ui.js';
import { glyphs } from './stage/glyphs.js';
import { makeArm } from './stage/arm.js';
import { MINIS } from './stage/minis.js';
import { line } from './stage/rope.js';
import { MODELS, envelope, hangCert, hangTag, postbox } from './stage/models.js';
import { STRIPES, gloss, guide, ribbon, stroke } from './stage/paint.js';
import { backdrop, planet, pot, ruled, starShape } from './stage/scenery.js';
import { signature } from './stage/signature.js';
import { bolts, box, circle, clamp, cyl, ease, group, lerp, metal, out, paint, part, print, ring } from './stage/kit.js';

const FOV = 27, WALL = -2.95, MAST = -1.72, DOWN = -Math.PI / 2;
/* The colour each build is shown against. */
const DISC = {
    jarvis: '#7466ff', 'ai-career-copilot': '#ff7fb0', 'cwt-x-sentiment-agent': '#ffb02e', 'harbor-downloads': '#ffd9b8', 'still-photo-archive': '#ff5a1c', sprinix: '#a99fff', post: '#6a5cf5',
    'wellbeing-companion': '#7466ff', leetcode: '#ff7fb0', aura: '#ffb02e', 'semester-console': '#ff7fb0', 'rent-tracker': '#a99fff', 'vision-ballot': '#ffb02e',
};
const $ = (s) => document.querySelector(s);
const nap = () => new Promise((r) => setTimeout(r, 0));

export async function init() {
    const canvas = $('#stage');
    if (!canvas) return;
    let gl;
    try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return; }
    const root = document.documentElement;
    // printed labels are drawn on canvases, so the typeface has to be there first
    await Promise.race([Promise.all(["600 40px 'Funnel Sans'", "800 40px 'Funnel Display'", "40px 'Special Elite'", "40px 'Saira Stencil One'", "900 40px 'Chivo Mono'", "italic 40px Molle", "40px Righteous", "40px 'Young Serif'", "900 40px Doto"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});

    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 0.98;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = PCFShadowMap;
    const scene = new Scene(), cam = new PerspectiveCamera(FOV, 1, 1, 80);
    const light = () => { const pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose(); };
    light();
    scene.environmentIntensity = 0.42;
    const sun = new DirectionalLight('#fff1e2', 2.5), sky = new HemisphereLight('#cfd2ff', '#3a2f7a', 0.7), rim = new DirectionalLight('#7a6cff', 1.6);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
    sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target, rim, rim.target, sky);
    const wall = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ color: '#03040c', opacity: 0.34 }));
    wall.receiveShadow = true;
    scene.add(wall);
    // the workshop wall: painted steel panels with seams, screws and a few scratches, very quiet
    const seams = print(1024, 1024, (c, w) => {
        c.clearRect(0, 0, w, w); c.lineWidth = 5;
        const seam = (x0, y0, x1, y1) => { c.strokeStyle = 'rgba(5,5,24,.34)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = 'rgba(190,180,255,.07)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + (y0 === y1 ? 0 : 4), y0 + (y0 === y1 ? 4 : 0)); c.lineTo(x1 + (y0 === y1 ? 0 : 4), y1 + (y0 === y1 ? 4 : 0)); c.stroke(); c.lineWidth = 5; };
        seam(0, 6, w, 6); seam(0, 518, w, 518); seam(260, 6, 260, 518); seam(772, 518, 772, 1024);
        for (const [x, y] of [[296, 42], [224, 42], [296, 482], [224, 482], [808, 554], [736, 554], [808, 988], [736, 988]]) { c.fillStyle = 'rgba(5,5,24,.34)'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.strokeStyle = 'rgba(200,190,255,.13)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0.4, 3.4); c.moveTo(x - 5, y + 3); c.lineTo(x + 5, y - 3); c.stroke(); }
        c.strokeStyle = 'rgba(200,190,255,.07)'; for (let i = 0; i < 26; i++) { const x = (i * 397) % 980, y = (i * 613) % 1000; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + (i % 5) * 14, y + (i % 3) * 5); c.stroke(); }
    });
    seams.transparent = true; seams.depthWrite = false; seams.map.wrapS = seams.map.wrapT = 1000;
    const panels = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: seams.map, transparent: true, depthWrite: false })); // flat: lighting a whole wall costs more than it shows
    scene.add(panels);

    /* ---------- page to world ---------- */
    let sharp = 2, slow = 0, W = 1, H = 1, S = 90, pageH = 1, scroll = 0;
    const X = (px) => (px - W / 2) / S, Y = (px) => -px / S;
    const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, l: r.left, t: r.top + scrollY, w: r.width, h: r.height, b: r.bottom + scrollY }; };

    /* ---------- tweens ---------- */
    const tweens = new Set();
    let still = reducedMotion(), dirty = true;
    const tween = (ms, fn) => new Promise((done) => {
        if (still || document.hidden) { fn(1); dirty = true; done(); return; }
        tweens.add({ t: 0, ms, fn, done });
        wake();
    });

    /* ---------- the mast and the arm ---------- */
    const arm = makeArm();
    scene.add(arm.root);
    const rails = group(box(0.14, 1, 0.14, metal(), -0.3, 0, 0, 0.02), box(0.14, 1, 0.14, metal(), 0.3, 0, 0, 0.02), box(0.42, 1, 0.08, paint('bottle', 0.5), 0, 0, -0.1, 0.02));
    const teeth = new InstancedMesh(box(0.2, 0.09, 0.08, null, 0, 0, 0, 0.02).geometry, metal('steel', 0.45), 90);
    const studs = new InstancedMesh(cyl(0.035, 0.03, null, 0, 0, 0, 'z', 0.035, 6).geometry, metal('dark'), 60);
    const mast = group(rails, teeth, studs);
    scene.add(mast);
    const pose = { p: new Vector3(3, -2, 0), pitch: DOWN, twist: 0, gap: 0.5 }, look = new Vector3(), lookTo = new Vector3();
    let baseY = -3;
    const go = (to, ms, arc = 0) => {
        const p0 = pose.p.clone(), p1 = to.p || p0, a = { pitch: pose.pitch, twist: pose.twist, gap: pose.gap };
        return tween(ms, (t) => {
            const k = ease(t);
            pose.p.lerpVectors(p0, p1, k);
            pose.p.y += arc * Math.sin(Math.PI * k);
            for (const f of ['pitch', 'twist', 'gap']) if (to[f] !== undefined) pose[f] = lerp(a[f], to[f], k);
        });
    };

    /* ---------- the name ---------- */
    const ROWS = ['VENKATESWARA', 'CHOWDARY'], KERN = { AT: -0.09, TE: -0.02, WA: -0.07, AR: -0.01, DA: -0.05, RY: -0.05, KA: -0.03, OW: -0.03, SW: -0.02 };
    const letters = new Group(), rows = [], shelf = box(1, 1, 1, metal('#a59fc4', 0.4), 0, 0, 0, 0.02);
    const enamel = paint('#fff6ea', 0.3), under = paint('orange', 0.42);
    const props = [0, 1, 2, 3].map(() => group(box(0.07, 0.34, 0.5, metal('dark'), 0, -0.2, -0.1, 0.02), box(0.1, 0.05, 0.62, metal('dark'), 0, -0.07, 0, 0.015), bolts([[0, -0.29, 0.16], [0, -0.14, 0.16]], 0.022)));
    letters.add(...props);
    const glyph = (ch) => {
        const k = 1 / glyphs.cap, paths = [];
        let s;
        for (const [op, ...a] of glyphs.g[ch].c) {
            if (op === 'moveTo') { s = new Shape(); paths.push(s); s.moveTo(a[0][0] * k, a[0][1] * k); }
            else if (op === 'lineTo') s.lineTo(a[0][0] * k, a[0][1] * k);
            else if (op === 'qCurveTo') a.slice(0, -1).forEach((c, i) => {
                const n = a[i + 1], last = i === a.length - 2;
                s.quadraticCurveTo(c[0] * k, c[1] * k, (last ? n[0] : (c[0] + n[0]) / 2) * k, (last ? n[1] : (c[1] + n[1]) / 2) * k);
            });
        }
        // the largest contour is the letter, the others are its holes
        const size = (q) => { const xs = q.getPoints(4).map((v) => v.x); return Math.max(...xs) - Math.min(...xs); };
        paths.sort((a, b) => size(b) - size(a));
        paths[0].holes = paths.slice(1);
        const g = new ExtrudeGeometry(paths[0], { depth: 0.2, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 });
        g.translate((-glyphs.g[ch].w / 2) * k, 0.012, -0.1);
        return { geo: g, w: glyphs.g[ch].w * k };
    };
    const cut = new Map();
    for (const word of ROWS) {
        const row = { w: 0, list: [] };
        [...word].forEach((ch, j) => {
            if (!cut.has(ch)) cut.set(ch, glyph(ch));
            const g = cut.get(ch), m = part(g.geo, enamel);
            row.w += KERN[word[j - 1] + ch] || 0;
            const back = part(g.geo, under, 0.028, -0.0, -0.17); back.scale.set(1, 1, 0.55); m.add(back); // a second layer in orange, like a cut metal sign
            row.list.push({ m, x: row.w + g.w / 2 });
            row.w += g.w;
            letters.add(m);
        });
        rows.push(row);
    }
    letters.add(shelf);
    // "T. Nitish" is painted by the arm. The dots and the cross wait for a yes; thin yellow lines show where they go.
    const sig = new Group(), lines = signature.s.map(([kind, pts], i) => ({ kind, m: stroke(pts, gloss, 0.1 + i * 0.006) }));
    for (const q of lines) {
        sig.add(q.m);
        q.m.draw(q.kind === 'T' ? 1 : 0);
        if (q.kind === 'x') { q.guide = stroke(signature.s[lines.indexOf(q)][1], guide, 0.1, 0.34); q.guide.visible = false; sig.add(q.guide); }
    }
    const moon = planet(), rules = ruled();
    scene.add(letters, sig, moon, rules);
    // star dust in the wet paint: brush past the name and it flies off, then finds its way back
    const dust = [], grit = new InstancedMesh(starShape(), paint('paper', 0.3), 150), speck = new Object3D(), hand = { x: 0, y: 0, vx: 0, vy: 0, on: false };
    grit.frustumCulled = false; sig.add(grit);
    { const from = lines.filter((q) => q.kind !== 'x'), all = from.reduce((n, q) => n + q.m.len, 0);
        for (const q of from) for (let i = 0, n = Math.floor((150 * q.m.len) / all); i < n; i++) { const [x, y, z] = q.m.top((i + 0.5) / n), a = i * 2.4; dust.push({ q, x: x + Math.cos(a) * 0.028, y: y + Math.sin(a) * 0.028, z: z + 0.012, a, s: 0.009 + ((i * 7) % 5) * 0.0028, dx: 0, dy: 0, vx: 0, vy: 0 }); }
        grit.count = dust.length; }
    let settled = false;
    const sift = (h) => {
        let moving = false;
        dust.forEach((d, i) => {
            if (hand.on) { const ex = d.x + d.dx - hand.x, ey = d.y + d.dy - hand.y, l = Math.hypot(ex, ey); if (l < 0.3) { const f = (1 - l / 0.3) * 7; d.vx += (ex / (l || 1)) * f + hand.vx * 0.25; d.vy += (ey / (l || 1)) * f + hand.vy * 0.25; } }
            d.vx += (-38 * d.dx - 5.5 * d.vx) * h; d.vy += (-38 * d.dy - 5.5 * d.vy) * h; d.dx += d.vx * h; d.dy += d.vy * h;
            const off = Math.hypot(d.dx, d.dy); if (off > 0.003 || Math.abs(d.vx) + Math.abs(d.vy) > 0.02) moving = true; else d.dx = d.dy = d.vx = d.vy = 0;
            speck.position.set(d.x + d.dx, d.y + d.dy, d.z + Math.min(0.25, off * 0.6)); speck.rotation.z = d.a + off * 5; speck.scale.setScalar(d.q.done || d.q.kind === 'T' ? d.s * (1 + Math.min(2.2, off * 7)) : 0.0001); speck.updateMatrix(); grit.setMatrixAt(i, speck.matrix);
        });
        hand.on = false; grit.instanceMatrix.needsUpdate = true;
        return moving;
    };
    // small lamps along the shelf: they come on one after the other, and all together after a yes
    const bulbs = new InstancedMesh(new SphereGeometry(0.045, 14, 10), paint('yellow', 0.3).clone(), 41); bulbs.material.emissive.set('#ff8a00');
    letters.add(bulbs);
    let glowTo = 0.55, letter = 'held', sigS = 1, nameH = 1; // held: waiting for an answer. placed: finished

    /* ---------- the objects ---------- */
    const things = {}, minis = {};
    const miniSpots = [...document.querySelectorAll('[data-mini]')].map((el) => ({ el, id: el.dataset.mini }));
    const disc = (id, rad) => backdrop(id, DISC[id], rad);
    const spots = [...document.querySelectorAll('[data-spot]')].map((el) => ({ el, id: el.dataset.spot }));
    const spot = (id) => spots.find((s) => s.id === id);
    const rack = () => {
        const g = group(box(3.9, 0.12, 2.5, metal('#a59fc4', 0.4), 0, -0.06, 0.1, 0.03));
        return g;
    };
    /* the keyboard in the skills section: a cap behind every filter button, so the buttons stay real buttons */
    const keys = [...document.querySelectorAll('#ledgerFilter button')].map((el) => ({ el, down: 0 }));
    const board = group(), plate = $('#ledgerFilter');
    scene.add(board);
    let pressed = '';
    on('key', ({ tool }) => { pressed = tool; wake(); });
    for (const k of keys) for (const [t, v] of [['pointerenter', true], ['pointerleave', false]]) k.el.addEventListener(t, () => { k.over = v; wake(); });
    const buildKeys = () => {
        board.traverse((o) => o.geometry && o.geometry.dispose());
        board.clear();
        const r = rect(plate), u = Math.min(1, 95 / S), pad = 0.4 * u; // same thickness in pixels on every screen
        board.unit = u;
        board.bounds = r;
        board.add(box(r.w / S + pad * 2, r.h / S + pad * 2, 0.34 * u, paint('#4a3cd6', 0.4), X(r.x), Y(r.t + r.h / 2), -0.72 * u, 0.16 * u));
        // a dark tray under the caps, a screw in every corner, a cable up to the screen
        const bw = r.w / S + pad * 2, bh = r.h / S + pad * 2, bx = X(r.x), by = Y(r.t + r.h / 2), g = rect($('#skillScreen'));
        board.add(box(bw - pad * 0.9, bh - pad * 0.9, 0.05, paint('rubber', 0.7), bx, by, -0.54 * u, 0.12 * u), bolts([-1, 1].flatMap((a) => [-1, 1].map((b) => [bx + a * (bw / 2 - 0.12 * u), by + b * (bh / 2 - 0.12 * u), -0.54 * u])), 0.05 * u));
        const above = g.t < r.t, cx = bx + bw / 2 - 0.7 * u, t0 = above ? by + bh / 2 : Y(g.t) + 0.15 * u, t1 = above ? Y(g.b) - 0.15 * u : by - bh / 2;
        board.add(part(new TubeGeometry(new CatmullRomCurve3([[cx, t0 - 0.1, -0.7], [cx + 0.05, t0 + 0.12, -0.62], [cx + 0.35 * u, (t0 + t1) / 2, -0.5], [cx - 0.1, t1 - 0.05, -0.6], [cx - 0.1, t1 + 0.2, -0.6]].map((p) => new Vector3(p[0], p[1], p[2] * u))), 50, 0.045 * u, 8), paint('orange', 0.45)));
        for (const k of keys) {
            const q = rect(k.el), w = q.w / S, h = q.h / S;
            k.skin = k.skin || paint('paper', 0.38).clone();
            k.cap = group(box(w, h, 0.3 * u, k.skin, 0, 0, -0.16 * u, 0.12 * u), box(w * 0.99, h * 0.99, 0.2 * u, paint('#d9cdbf', 0.5), 0, -0.02 * u, -0.38 * u, 0.09 * u));
            k.cap.position.set(X(q.x), Y(q.t + q.h / 2), 0);
            board.add(k.cap);
        }
    };
    const PAPER = new Color('#fff6ea'), ORANGE = new Color('#ff5a1c');
    /* certificates and internship tags on wires: rope.js does the physics, the moving page and the pointer push */
    const hangs = [...document.querySelectorAll('[data-hang]')].map((el, i) => ({ el, i }));
    let ropes = [];
    const hang = (h) => {
        const [kind, id] = h.el.dataset.hang.split(':'), c = certs.find((k) => k.id === id);
        const m = kind === 'cert' ? hangCert(id) : hangTag(id, { name: c.issuer, role: c.title.replace(' Programme', ''), when: c.span.split(' · ')[0], long: [String(c.weeks), 'weeks'] }, h.i % 2 ? '#ff7fb0' : '#a99fff');
        h.m = m;
        m.ready.catch(() => { m.lost = true; }).then(() => { if (hangs.every((q) => !q.m || q.m.loaded || q.m.lost)) { string(); wake(); } }); // a picture that fails leaves its own place empty, no more
        const a = h.el.closest('a, .job');
        // a hand brushes past: the card moves the way the pointer moves, more on the side that was touched
        let px = 0, pt = 0;
        const brush = (e) => {
            const dt = Math.max(8, e.timeStamp - pt), vx = ((e.clientX - px) / dt) * 5, r = h.el.getBoundingClientRect();
            const first = dt > 200; px = e.clientX; pt = e.timeStamp;
            if (still || !h.rope) return;
            const side = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1);
            h.rope.sim.push(h.n, first ? 0 : vx * 0.35, first ? -1.6 : -Math.min(0.5, Math.abs(vx) * 0.12), side); wake();
        };
        for (const type of ['pointerenter', 'pointermove', 'pointerdown']) a.addEventListener(type, brush);
    };
    const pots = [['#ff5a1c', 0.5], ['#ffb02e', 0.85], ['#fff6ea', 0.55], ['#ff7fb0', 1.0], ['#7466ff', 0.65]].map((a) => pot(...a));
    // the pointer stirs the star dust and the pots it passes
    $('.hero').addEventListener('pointermove', (e) => {
        if (!still) { const x = (X(e.clientX) - sig.position.x) / sigS, y = (Y(e.clientY + scroll) - sig.position.y) / sigS; hand.vx = clamp((e.movementX || 0) / S / sigS * 20, -4, 4); hand.vy = clamp((-e.movementY || 0) / S / sigS * 20, -4, 4); hand.x = x; hand.y = y; hand.on = x > -0.3 && x < signature.w + 0.3 && y > -0.3 && y < 1.4; if (hand.on) { settled = true; wake(); } }
        const q = ropes.find((o) => o.kind === 'pot');
        if (still || !q || e.clientY > H * 0.42) return;
        q.list.forEach((h, n) => { const d = Math.abs(e.clientX - W / 2 - (q.root.position.x + h.at * q.k) * S * 0.86); if (d < 70) q.sim.push(n, clamp(e.movementX * 0.05, -0.8, 0.8), -0.12); });
        wake();
    });
    /* one wire for every row of the page, so that neighbours feel each other */
    const rod = cyl(1, 1, null, 0, 0, 0).geometry, basis = new Object3D(), v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3();
    const string = () => {
        for (const q of ropes) { scene.remove(q.root); q.wire.dispose(); }
        ropes = [];
        for (const h of hangs) {
            h.r = rect(h.el);
            if (!h.m || !h.r.w) continue;
            const row = ropes.find((q) => q.kind === h.m.kind && Math.abs(q.t - h.r.t) < 4);
            if (row) row.list.push(h); else ropes.push({ kind: h.m.kind, t: h.r.t, b: h.r.b, list: [h] });
        }
        for (const q of ropes) {
            const f = q.list[0], l = q.list.at(-1), k = Math.min(f.r.w / S / f.m.wide, f.r.h / S / f.m.tall), mid = (f.r.x + l.r.x) / 2;
            q.list.forEach((h) => { h.at = (h.r.x - mid) / S / k; });
            spanWire(q, k, ((l.r.x - f.r.x + f.r.w) / S / k) * 1.06, X(mid), Y(q.t) - 0.12, 0);
        }
        // the five paints of the name, on their own wire at the top of the first screen
        const a = rect($('.ask--letter')), wideScreen = W > 760, from = wideScreen ? a.l + a.w + 40 : 14, to = (arm.root.position.x * S) + W / 2 - (wideScreen ? 60 : 34), z = -2.2, deep = 1 - z / cam.position.z;
        const n = pots.length, w = (to - from) / S * deep, k = clamp(w / (n * 1.55), 0.3, 0.72), q = { kind: 'pot', t: 0, b: H, list: pots.map((m, i) => ({ m, at: ((i + 0.5) / n - 0.5) * (w / k) * 0.94 })) };
        ropes.push(q);
        spanWire(q, k, w / k, X((from + to) / 2) * deep, Y(64 + 14) + (H / 2 / S - 14 / S) * (1 - deep) * -1 - 0.06, z);
    };
    const spanWire = (q, k, span, x, y, z) => {
        q.k = k;
        q.sim = line(q.list.map((h) => ({ kind: h.m.kind, x: h.at, a: h.m.a, h: h.m.h, half: h.m.half, long: h.m.long })), span);
        q.wire = new InstancedMesh(rod, metal('#dcd6e2', 0.3), q.sim.wire.length - 1); q.wire.castShadow = true;
        // a hook in the wall at both ends
        const hook = (s) => group(cyl(0.05, 0.9, metal('dark'), s * span / 2, 0, -0.4, 'z'), ring(0.075, 0.03, metal(), s * span / 2, 0, 0.02), cyl(0.15, 0.07, paint('orange', 0.45), s * span / 2, 0, -0.84, 'z'), cyl(0.07, 0.05, metal('dark'), s * span / 2, 0, 0.06, 'z', 0.07, 6));
        q.root = group(q.wire, hook(-1), hook(1));
        q.list.forEach((h, n) => { h.rope = q; h.n = n; q.root.add(h.m.obj, ...h.m.pegs || [], ...h.m.strap || []); });
        q.root.scale.setScalar(k); q.root.position.set(x, y, z);
        scene.add(q.root); drape(q);
    };
    /* stand an object at a, its y axis pointing away from b, its x axis as near to (sx, sy, sz) as it can */
    const aim = (m, a, b, sx = 1, sy = 0, sz = 0) => {
        v2.set(a.x - b.x, a.y - b.y, a.z - b.z).normalize(); v3.set(sx, sy, sz).cross(v2).normalize(); v1.crossVectors(v2, v3);
        basis.matrix.makeBasis(v1, v2, v3); m.quaternion.setFromRotationMatrix(basis.matrix); m.position.set(a.x, a.y, a.z);
    };
    const drape = (q) => {
        const w = q.sim.wire, p = basis;
        for (let i = 1; i < w.length; i++) {
            const a = w[i - 1], b = w[i]; aim(p, a, b, 0, 0, 1);
            p.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); p.scale.set(0.024, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) + 0.01, 0.024);
            p.updateMatrix(); q.wire.setMatrixAt(i - 1, p.matrix);
        }
        p.scale.set(1, 1, 1); q.wire.instanceMatrix.needsUpdate = true;
        q.sim.bodies.forEach((b, n) => {
            const { m } = q.list[n], [l, r, c, d] = b.card, sx = d.x - c.x, sy = d.y - c.y, sz = d.z - c.z;
            const top = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, z: (l.z + r.z) / 2 }, low = { x: (c.x + d.x) / 2, y: (c.y + d.y) / 2, z: (c.z + d.z) / 2 };
            aim(m.obj, top, low, sx, sy, sz);
            if (!m.loaded) return;
            m.pegs.forEach((g, i) => aim(g, b.peg[i], b.strap ? b.strap[0] : b.card[i], sx, sy, sz));
            if (b.strap) [b.peg[0], ...b.strap].forEach((a, i, s) => { if (i < 3) aim(m.strap[i], a, s[i + 1], sx, sy, sz); });
        });
    };
    const near2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near2.disconnect(); hangs.forEach(hang); layout(); wake(); } }), { rootMargin: '1200px' });
    if (hangs.length) near2.observe($('#journey'));
    const stamp = envelope(), post = postbox();
    post.v = 9;
    post.disc = backdrop('post', DISC.post, 2.5);
    post.root = group(post.obj, post.disc, box(4.2, 0.12, 1.8, metal('#a59fc4', 0.4), 0, -0.06, 0, 0.03));
    scene.add(stamp.obj, post.root);
    let frame3 = [], mail = 1, drop = 0, built = false;

    function layout() {
        if (!built) return; // coming back to a place far down the page asks for this before every model is there
        W = canvas.clientWidth; H = canvas.clientHeight; pageH = root.scrollHeight;
        const page = Math.min(W, 1720), out = (W - page) / 2; // the page stops growing at 1720 px, and the workshop with it
        S = W <= 760 ? Math.max(W / 7.6, 50) : clamp(Math.min(page / 13.5, H / 5.6), 50, 200); // one column, or two
        gl.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.75 : 2, sharp));
        gl.setSize(W, H, false);
        cam.aspect = W / H;
        cam.position.z = H / S / 2 / Math.tan((FOV * Math.PI) / 360);
        cam.updateProjectionMatrix();
        wall.scale.set((W / S) * 1.8, (H / S) * 1.8, 1);
        panels.scale.copy(wall.scale); seams.map.repeat.set(wall.scale.x / 7, wall.scale.y / 7);
        const c = Math.max(W, H) / S / 2 + 2.5, sc = sun.shadow.camera;
        sc.left = -c; sc.right = c; sc.top = c; sc.bottom = -c; sc.near = 1; sc.far = 46; sc.updateProjectionMatrix();

        const mx = X(W - out - clamp(page * 0.052, 30, 84));
        arm.root.position.set(mx, baseY, MAST);
        mast.position.set(mx, 0, MAST - 0.98);
        rails.scale.y = pageH / S + 8; rails.position.y = -pageH / S / 2;

        // the name: the painted line as wide as the page allows, the rest in letters on a shelf below it
        const r = rect(spot('letters').el), GAP = 0.3, one = W > 760, SPACE = 0.42;
        const total = one ? rows[0].w + SPACE + rows[1].w : 0, below = one ? 1 / total : 1 / rows[0].w + 1 / rows[1].w;
        const wide = Math.min(r.w / S, (r.h / S - GAP * (one ? 1 : 2)) / (1.17 / signature.w + below));
        sigS = wide / signature.w;
        letters.position.set(Math.max(X(r.l), mx - 9.8 - wide * 0.23), Y(r.b), 0);
        let y = 0, x = 0;
        for (const row of one ? [rows[1], rows[0]] : [rows[1], rows[0]]) {
            const c = one ? wide / total : wide / row.w;
            x = one && row === rows[1] ? (rows[0].w + SPACE) * c : 0;
            row.list.forEach((g) => { g.m.scale.set(c, c, Math.max(c, 0.7)); g.y = y; g.m.position.set(x + g.x * c, y, 0); });
            if (!one || row === rows[0]) y += c + GAP * (one ? 1 : 0.7);
        }
        shelf.scale.set(wide + 0.3, 0.09, 0.6);
        shelf.position.set(wide / 2, -0.045, 0);
        props.forEach((p, i) => p.position.set(0.25 + (i / 3) * (wide - 0.5), 0, 0));
        sig.scale.setScalar(sigS);
        sig.position.set(letters.position.x, letters.position.y + y + 0.06 * sigS, 0);
        nameH = y + 1.17 * sigS;
        const big = Math.min(W / S * 0.31, H / S * 0.4);
        moon.scale.setScalar(big);
        rules.scale.set(wide * 1.12, sigS * 1.62, 1); rules.position.set(letters.position.x + wide * 0.5, sig.position.y + sigS * 0.49, WALL + 0.32);
        const o = new Object3D(); for (let i = 0; i < 41; i++) { o.position.set(-0.1 + (i / 40) * (wide + 0.2), -0.045, 0.31); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix); }
        bulbs.instanceMatrix.needsUpdate = true;
        moon.position.set(letters.position.x + wide * 0.72, letters.position.y + nameH * 0.86, WALL + 0.1);

        for (const s of spots) {
            const q = (s.r = rect(s.el));
            if (MODELS[s.id]) {
                const m = things[s.id], k = Math.min(q.w / S / 3.75, q.h / S / 3.7);
                m.root.scale.setScalar(k);
                m.root.position.set(X(q.x), Y(q.b) + 0.2 * k, 0);
                m.disc.position.set(0, 1.75, (WALL + 0.1) / k);
                m.root.updateMatrixWorld(true);
            }
        }
        if (plate && keys.length) buildKeys();
        string();
        // the postbox stands in its spot; the arm holds the letter over it
        const e = spot('envelope').r, bk = Math.min(e.w / S / 3.5, e.h / S / 5.9);
        post.root.scale.setScalar(bk);
        post.root.position.set(Math.max(X(e.x), mx - 4.6), Y(e.b) + 0.15 * bk, -0.2);
        post.disc.position.set(0, 2.3, (WALL + 0.35) / bk);
        // the page's own screens hang in steel frames: the skills display, and the demo video on its cable from Jarvis
        frame3.forEach((o) => { scene.remove(o); o.geometry.dispose(); });
        frame3 = [];
        const u = Math.min(1, 95 / S), chrome = metal('#dcd6e2', 0.35);
        for (const el of document.querySelectorAll('#skillScreen, .build-video')) {
            const f = rect(el), w = f.w / S, h = f.h / S, x = X(f.x), y = Y(f.t + f.h / 2);
            if (!f.w || !f.h) continue;
            frame3.push(box(w + 0.4 * u, h + 0.4 * u, 0.34 * u, chrome, x, y, -0.3 * u, 0.16 * u), box(w + 0.1 * u, h + 0.1 * u, 0.05, paint('rubber', 0.4), x, y, -0.13 * u, 0.1 * u), box(0.9, (el.id ? 1.6 : 0.8) * u, 0.12 * u, chrome, x, Y(f.b) - (el.id ? 0.5 : 0.2) * u, -1.05 * u, 0.04));
            for (const a of [-1, 1]) for (const b of [-1, 1]) frame3.push(cyl(0.045 * u, 0.03, metal('dark'), x + a * (w / 2 + 0.115 * u), y + b * (h / 2 + 0.115 * u), -0.12 * u, 'z', 0.045 * u, 6));
            if (el.id) continue;
            const j = rect(spot('jarvis').el), top = y + h / 2 + 0.2 * u, from = Y(j.b), side = X(j.l) + 0.35;
            frame3.push(part(new TubeGeometry(new CatmullRomCurve3([new Vector3(X(j.x) - 0.5, from + 0.1, -0.7), new Vector3(side, from - 0.15, -0.6), new Vector3(side - 0.12, (from + top) / 2, -0.55), new Vector3(side + 0.3, top + 0.12, -0.5), new Vector3(side + 0.34, top - 0.1, -0.35)]), 60, 0.045 * u, 8), paint('orange', 0.45)));
        }
        if (frame3.length) scene.add(...frame3);
        for (const s of miniSpots) {
            const q = (s.r = rect(s.el));
            if (!MINIS[s.id]) continue;
            const m = minis[s.id], k = Math.min(q.w / S / 3.3, q.h / S / 3.3);
            m.root.scale.setScalar(k);
            m.root.position.set(X(q.x), Y(q.b) + 0.3 * k, 0);
            m.disc.position.set(0, 1.5, -1.8);
        }
        paintStripe(mx);
        dirty = true;
        settle(true);
    }

    /* the stripe on the wall: down beside the mast, behind all six builds, and on to the envelope */
    let stripe = null;
    function paintStripe(mx) {
        const at = (id) => spot(id).r, a = at('jarvis'), b = at('sprinix'), e = at('envelope'), deep = 1 - WALL / cam.position.z; // the wall is further away, so it needs wider steps
        const w = clamp(Math.min(W, 1720) / S * 0.11, 0.8, 1.5), side = (mx + 0.1) * deep, cx = X(a.x) * deep, top = Y(rect($('#work')).t + 40), out2 = Y(rect($('#more')).t + 30), low = W > 1000 ? Y(rect($('#contact')).t - H * 0.12) : Y(rect($('.contact-text')).b + 62); // one column: past the words first
        if (stripe) { scene.remove(stripe); stripe.geometry.dispose(); }
        const turn = (y) => [[side, y], [cx, y]];
        stripe = ribbon([[side, 3], ...(W > 760 ? [...turn(top), ...turn(out2).reverse()] : []), [side, low], // on phones the text needs that wall
             [X(e.x) * deep, low], [X(e.x) * deep, Y(e.t + e.h * 0.6)]], w, w * 1.1);
        stripe.position.z = WALL + 0.03;
        scene.add(stripe);
    }

    /* Fingers and tilt that put the marker's nib on a point of the painted name, lifted a little if asked. */
    const nib = new Vector3();
    const hold = ([x, y, z], up = 0) => {
        nib.set(sig.position.x + x * sigS, sig.position.y + y * sigS + up * 0.6, sig.position.z + z * sigS + up);
        const dx = nib.x - arm.root.position.x, dz = nib.z - arm.root.position.z, r = Math.hypot(dx, dz), pitch = lerp(DOWN, -0.8, clamp((r - 1.6) / 4)), c = Math.cos(pitch) * arm.nib / r;
        return { p: new Vector3(nib.x - dx * c, nib.y - Math.sin(pitch) * arm.nib, nib.z - dz * c), pitch, gap: 0.24 };
    };

    /* ---------- where the arm waits, and what a yes does ---------- */
    const at = (m, v) => m.obj.localToWorld(v.clone());
    const wait = {
        letters: () => (letter === 'held' ? hold(lines.find((q) => q.kind === 'x').m.top(0), 0.45) : { ...hold([4.6, 1.05, 0.3], 0.6) }),
        more: () => { const r = spot('more').r; return { p: new Vector3(arm.root.position.x - 2.6, Y(r.b) + 0.5, 0.6), gap: 0.4 }; },
envelope: () => { const k = post.root.scale.x; return { p: new Vector3(post.root.position.x, post.root.position.y + (post.slot + stamp.H + 0.35) * k, post.root.position.z), gap: 0.06 }; },
    };
    const home = (id) => (wait[id] ? wait[id]() : (() => { // beside the object, so that its screens can be read
        const m = things[id], p = at(m, m.press), k = m.root.scale.x;
        return { p: new Vector3(Math.min(m.root.position.x + 2.15 * k, arm.root.position.x - 1.15), p.y + 1.1 * k, p.z + 0.1), gap: m.grip ? 0.75 : 0.3 };
    })());

    let current = 'letters', busy = null, moving = 0;
    const nearest = () => {
        const mid = scroll + H * 0.52;
        let best = current, d = Infinity;
        for (const s of spots) {
            const y = s.r.t + s.r.h / 2;
            const k = Math.abs(y - mid);
            if (k < d) { d = k; best = s.id; }
        }
        return best;
    };
    const seen = (id) => { const r = spot(id).r; return r.b > scroll - 60 && r.t < scroll + H + 60; };
    const lampFor = (id) => arm.status.glow(id === 'letters' ? (answered('letter') === 'yes' ? 'green' : 'yellow') : 'dark');

    async function settle(jump = false) {
        if (busy) return;
        const id = nearest(), my = ++moving;
        const from = current;
        current = id;
        if (id === 'letters' && from !== id) star();
        lampFor(id);
        const h = home(id), far = pose.p.distanceTo(h.p);
        if (jump) { pose.p.copy(h.p); pose.pitch = h.pitch ?? DOWN; pose.twist = 0; pose.gap = h.gap; baseY = pose.p.y - 0.55; dirty = true; return; }
        if (from !== id || far > 0.05) {
            if (far > 14) { pose.p.set(h.p.x, h.p.y + Math.sign(pose.p.y - h.p.y) * 9, h.p.z); baseY = pose.p.y; }
            const p0 = pose.p.clone(), g0 = pose.gap, tw = pose.pitch;
            await tween(clamp(far * 130, 450, 1200), (t) => {
                if (my !== moving || busy) return;
                const k = ease(t);
                pose.p.lerpVectors(p0, h.p, k); pose.gap = lerp(g0, h.gap, k); pose.pitch = lerp(tw, h.pitch ?? DOWN, k);
            });
        }
    }
    const task = (fn) => async () => {
        while (busy) await busy;
        moving++;
        let free;
        busy = new Promise((r) => { free = r; });
        arm.status.glow('green');
        try { await fn(); } finally { busy = null; free(); settle(); }
    };

    /* Paint every stroke of one kind, in writing order. Scrolling away finishes it at once. */
    const write = async (kind, pace) => {
        const list = lines.filter((q) => q.kind === kind), all = list.reduce((n, q) => n + q.m.len, 0);
        for (const q of list) {
            const { m } = q;
            q.done = true;
            const away = () => still || scroll > H * 0.75;
            if (away()) { m.draw(1); dirty = true; continue; }
            await go(hold(m.top(0), 0.2), 150);
            await tween(Math.max(260, (pace * m.len) / all), (t) => {
                const k = away() ? 1 : t, h = hold(m.top(k));
                m.draw(k); pose.p.copy(h.p); pose.pitch = h.pitch; pose.gap = h.gap;
            });
            m.draw(1);
            await go(hold(m.top(1), 0.2), 90);
        }
    };
    /* after the first yes: drops of all five paints jump off the name, fall, and bounce on the shelf */
    let party = null;
    const cheer = () => {
        if (still) return;
        party = [...'01234'].map((_, i) => { const m = new InstancedMesh(new SphereGeometry(1, 12, 9), paint(STRIPES[i], 0.18), 26); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
        const p = party, wide = shelf.scale.x, o = new Object3D(), floor = letters.position.y;
        const drops = p.map(() => Array.from({ length: 26 }, () => ({ x: letters.position.x + Math.random() * wide, y: sig.position.y + Math.random() * sigS * 0.5, z: 0.2, vx: (Math.random() - 0.5) * 5, vy: 3 + Math.random() * 5.5, vz: Math.random() * 1.6, r: 0.025 + Math.random() * 0.075 })));
        let was2 = 0;
        tween(2600, (t) => {
            const h = Math.min(0.05, (t - was2) * 2.6); was2 = t;
            drops.forEach((list, i) => { list.forEach((d, n) => { d.vy -= 13 * h; d.x += d.vx * h; d.y += d.vy * h; d.z += d.vz * h; if (d.y < floor + d.r && d.vy < 0 && d.y > floor - 0.4 && d.z < 0.35) { d.y = floor + d.r; d.vy *= -0.42; d.vx *= 0.7; } const s = d.r * (1 - ease(clamp((t - 0.75) * 4))), v = clamp(Math.abs(d.vy) * 0.06, 0, 0.6); o.position.set(d.x, d.y, d.z); o.scale.set(s * (1 - v * 0.4), s * (1 + v), s); o.updateMatrix(); p[i].setMatrixAt(n, o.matrix); }); p[i].instanceMatrix.needsUpdate = true; });
            glowTo = 1.6 * (0.6 + 0.4 * Math.sin(t * 40));
        }).then(() => { glowTo = 1.1; p.forEach((m) => { scene.remove(m); m.geometry.dispose(); m.dispose(); }); });
    };
    const star = () => { if (!still && scroll < H * 0.6) tween(1500, (t) => moon.shoot(t)); };
    const begin = task(async () => { current = 'letters'; await write('n', 3000); star(); if (letter === 'held') for (const q of lines) if (q.guide) q.guide.visible = true; });
    onYes('letter', task(async () => {
        current = 'letters';
        if (letter === 'placed') return;
        await write('x', 1500);
        letter = 'placed'; cheer();
        for (const q of lines) if (q.guide) q.guide.visible = false;
        flow += 1;
    }));

    const touch = (id) => task(async () => {
        current = id;
        layout(); // the page may have made room for the demo video
        const m = things[id], top = at(m, m.press), over = top.clone().add(new Vector3(0, 0.55, 0));
        const contact = m.grip ? top.clone().add(new Vector3(0, -0.2, 0)) : top;
        await go({ p: over, pitch: DOWN, gap: m.grip ? 0.62 : 0.02 }, 420);
        if (m.before) await m.before(tween);
        await go({ p: contact }, 260);
        const sc = m.root.scale.x;
        const run = () => m.run(tween, { step: (n) => emit('step', { id, n }), world: (v) => at(m, v), arm: { hold: (p) => { pose.p.copy(p); pose.p.y -= 0.2; } } });
        if (m.grip) {
            await go({ gap: m.grip * sc }, 160);
            const next = await run();
            const now = pose.p.clone(); now.y += 0.9;
            await go({ gap: 0.62 }, 140); await go({ p: now }, 320);
            if (next) m.press.copy(next);
        } else {
            const done = run();
            await go({ p: contact.clone().add(new Vector3(0, -0.04, 0)) }, 90);
            await go({ p: over }, 300);
            await go(home(id), 650); // out of the way: the screens are the show
            await done;
        }
    })();
    for (const id of Object.keys(MODELS)) if (spot(id)) onYes(id, () => touch(id));
    // point at a question and the hand opens a little: it is listening
    for (const el of document.querySelectorAll('.ask [data-yes]')) for (const [type, to] of [['pointerenter', 0.3], ['focus', 0.3], ['pointerleave', 0], ['blur', 0]]) el.addEventListener(type, () => {
        if (busy || still) return;
        const g0 = pose.gap, g1 = home(current).gap + to, my = moving;
        tween(220, (t) => { if (!busy && my === moving) pose.gap = lerp(g0, g1, out(t)); });
    });
    onYes('email', task(async () => {
        current = 'envelope';
        const h = home('envelope'), k = post.root.scale.x, down = (stamp.H + 0.2) * k;
        mail = 1; drop = 0; post.flag.rotation.z = 1.5;
        await go({ p: h.p.clone().add(new Vector3(-0.15, -0.1, 1.3)), pitch: DOWN, gap: 0.06 }, 700);
        await tween(450, () => {});
        await go({ p: h.p }, 600);
        await go({ p: h.p.clone().add(new Vector3(0, -0.55 * k, 0)) }, 350);
        await go({ gap: 0.4 }, 140);
        tween(420, (t) => { drop = down * t * t; });
        await go({ p: h.p }, 450);
        mail = 0;
        await tween(420, (t) => { post.flag.rotation.z = 1.5 * (1 - out(t)); });
    }));

    /* ---------- the frame ---------- */
    // for tools/check.js: how far the arm falls short of each place it has to reach, in world units
    canvas.reach = () => Object.fromEntries(spots.map(({ id }) => { const { p } = home(id); return [id, arm.short(p, p.y - 0.55)]; }).concat(lines.filter((q) => q.kind !== 'T').map(({ m }, i) => { const { p } = hold(m.top(0)); return [`stroke ${i}`, arm.short(p, p.y - 0.55)]; })));
    canvas.letter = () => letter;
    canvas.written = () => lines.filter((q) => q.kind === 'n' && q.done).length / lines.filter((q) => q.kind === 'n').length;
    canvas.dust = () => ({ big: Math.max(...dust.map((_, i) => Math.hypot(...grit.instanceMatrix.array.slice(i * 16, i * 16 + 3)))), off: Math.max(...dust.map((d) => Math.hypot(d.dx, d.dy))) });
    canvas.busy = () => tweens.size;
    canvas.hung = () => hangs.filter((h) => h.rope && h.m.loaded && h.m.pegs.every((p) => p.parent)).length;
    canvas.stretch = () => Math.max(...ropes.map((q) => q.sim.stretch()));
    canvas.minis = () => Object.keys(minis).length;
    // Drawing load of the last frame, for docs/performance.md
    canvas.load = () => ({ calls: gl.info.render.calls, tris: gl.info.render.triangles });
    let raf = 0, last = 0, hot = 0, intro = 0, was = 0, flow = 0, shift = 0, penS = 1, pace = 0;
    function wake() { if (!built) return; hot = 3; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(now) {
        raf = 0;
        const real = now - last, dt = clamp(real, 0, 90); last = now;
        // a graphics chip that can't keep up gets fewer pixels, not fewer frames
        slow = real > 40 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 24 && sharp > 0.75) { sharp = sharp > 1.5 ? 1.5 : sharp > 1 ? 1 : 0.75; slow = 0; gl.setPixelRatio(Math.min(devicePixelRatio || 1, sharp)); }
        for (const a of tweens) { a.t += dt / a.ms; a.fn(Math.min(1, a.t)); if (a.t >= 1) { tweens.delete(a); a.done(); } }
        const k = still ? 1 : 1 - Math.exp(-dt / 110);
        let live = tweens.size > 0;
        // the letters land on their shelf once, and turn away as you scroll past them
        if (intro < 1) { intro = still ? 1 : Math.min(1, intro + dt / 1500); live = true; }
        const gone = still ? 0 : clamp(scroll / (H * 0.9));
        rows.forEach((q, i) => q.list.forEach((g, j) => {
            const turn = -1.25 * ease(clamp(gone * 1.7 - j * 0.045 - i * 0.06)), t = out(clamp(intro * 2.1 - j * 0.07 - i * 0.3));
            g.m.position.y = g.y + (1 - t) * 1.1; g.m.position.z = (1 - t) * 1.6;
            g.m.rotation.set((1 - t) * -1.2, turn, 0); g.m.visible = t > 0.01;
        }));
        // the colours run through the paint when you move or scroll
        const wantFlow = flow + (still ? 0 : lookTo.x * 0.9 + scroll / H * 0.6);
        if (Math.abs(wantFlow - shift) > 0.0015) { shift += (wantFlow - shift) * k * 0.35; live = true; }
        gloss.map.offset.x = shift;
        const lit = bulbs.material, dg = glowTo * intro - lit.emissiveIntensity;
        if (Math.abs(dg) > 0.01) { lit.emissiveIntensity += dg * k; live = true; }
        if (sig.visible && (settled || dirty || tweens.size)) { settled = sift(clamp(dt / 1000, 0, 0.033)); if (settled) live = true; }
        sig.rotation.set(-look.y * 0.35, look.x * 0.35, 0);
        const wantPen = current === 'letters' ? 1 : 0;
        if (Math.abs(wantPen - penS) > 0.01) { penS += (wantPen - penS) * k; live = true; } else penS = wantPen;
        arm.pen.visible = penS > 0.02; arm.pen.scale.setScalar(Math.max(0.01, penS));
        // the objects turn with the scroll and face you in the middle of the screen
        const face = (m, r, id) => { const y0 = m.obj.rotation.y; if (busy && id === current) return; const want = -0.2 + (still ? 0 : 0.95 * clamp((r.t + r.h / 2 - scroll - H / 2) / H, -0.8, 0.8)), d = want - m.obj.rotation.y; if (!m.root.visible || Math.abs(d) < 0.002) m.obj.rotation.y = want; else { m.obj.rotation.y += d * k; live = true; } if (m.obj.rotation.y !== y0) m.disc.sway(m.obj.rotation.y + 0.2); };
        for (const id in things) face(things[id], spot(id).r, id);
        for (const s of miniSpots) if (minis[s.id]) face(minis[s.id], s.r);
        const e0 = spot('envelope').r, pv = still ? 0 : clamp((e0.t + e0.h / 2 - scroll - H / 2) / H, -0.8, 0.8);
        if (Math.abs(pv - post.v) > 0.002) { post.v += (pv - post.v) * k; post.disc.sway(post.v); live = true; }
        moon.sway(gone * 0.9 + look.x * 0.25);
        look.lerp(lookTo, k);
        if (look.distanceTo(lookTo) > 0.004) live = true;
        const wantY = pose.p.y - 0.55;
        if (Math.abs(wantY - baseY) > 0.002) { baseY += (wantY - baseY) * k; live = true; }
        arm.root.position.y = clamp(baseY, pose.p.y - 1.9, pose.p.y + 1.2);
        if (board.bounds) {
            board.visible = board.bounds.b > scroll - 100 && board.bounds.t < scroll + H + 100;
            for (const q of keys) {
                const on = q.el.dataset.tool === pressed, to = on ? 1 : q.over ? 0.35 : 0;
                if (Math.abs(to - q.down) > 0.004) { q.down += (to - q.down) * (still ? 1 : 1 - Math.exp(-dt / 55)); live = true; } else q.down = to;
                q.cap.position.z = -0.17 * board.unit * q.down;
                q.skin.color.lerpColors(PAPER, ORANGE, on ? q.down : 0);
            }
        }
        // the page is a frame that speeds up and stops: things on it get heavier, lighter, and feel the air
        const sec = Math.max(dt, 4) / 1000, speed = clamp((scroll - was) / S / sec, -40, 40), had = pace;
        was = scroll; pace += (speed - pace) * (1 - Math.exp(-sec / 0.05));
        if (Math.abs(pace) < 0.02) pace = 0;
        const lift = (pace - had) / sec;
        for (const q of ropes) {
            q.root.visible = q.b > scroll - 200 && q.t < scroll + H + 200;
            if (still || !q.root.visible) continue;
            if (q.sim.move(dt / 1000, lift * 0.55, pace * (q.kind === 'pot' ? 0.7 : 1.5))) { drape(q); live = true; }
        }
        const free = busy ? 0 : 1;
        const tip = pose.p.clone().addScaledVector(look, free);
        arm.solve(tip, pose.pitch, pose.twist, pose.gap);
        const has = current === 'envelope' && mail > 0, bk = post.root.scale.x;
        stamp.obj.visible = has;
        if (has) { if (!drop) stamp.y = tip.y; stamp.obj.scale.setScalar(bk); stamp.obj.position.set(drop ? post.root.position.x : tip.x, stamp.y - drop - (stamp.H / 2 - 0.1) * bk, drop ? post.root.position.z : tip.z); stamp.obj.rotation.y = drop ? 0 : look.x * 0.6; }
        post.root.visible = spot('envelope').r.t < scroll + H + 300;

        const cy = Y(scroll + H / 2);
        cam.position.set(0, cy, cam.position.z);
        wall.position.set(0, cy, WALL); panels.position.set(0, cy, WALL + 0.01); seams.map.offset.y = (cy - wall.scale.y / 2) / 7;
        sun.position.set(-7, cy + 10, 13); sun.target.position.set(0, cy, 0);
        rim.position.set(9, cy - 4, 3); rim.target.position.set(0, cy, 0);
        const o = new Object3D(), y0 = Math.round(cy / 0.2) * 0.2;
        for (let i = 0; i < 90; i++) { o.position.set(0, y0 + (i - 45) * 0.2, 0.0); o.updateMatrix(); teeth.setMatrixAt(i, o.matrix); }
        const y1 = Math.round(cy / 0.8) * 0.8;
        for (let i = 0; i < 60; i++) { o.position.set(i % 2 ? 0.3 : -0.3, y1 + ((i >> 1) - 15) * 0.8, 0.08); o.updateMatrix(); studs.setMatrixAt(i, o.matrix); }
        teeth.instanceMatrix.needsUpdate = studs.instanceMatrix.needsUpdate = true;
        for (const id in things) { const r = spot(id).r; things[id].root.visible = r.b > scroll - 300 && r.t < scroll + H + 300; }
        for (const s of miniSpots) if (minis[s.id]) minis[s.id].root.visible = s.r.b > scroll - 200 && s.r.t < scroll + H + 200;
        letters.visible = sig.visible = moon.visible = rules.visible = scroll < H * 1.6;

        gl.render(scene, cam);
        dirty = false;
        if (live) hot = 3;
        if (hot-- > 0 || dirty) raf = requestAnimationFrame(frame);
    }

    /* ---------- wiring ---------- */
    let near = 0;
    const onScroll = () => {
        scroll = scrollY; wake();
        clearTimeout(near);
        near = setTimeout(() => settle(), 90);
        if (!busy && nearest() !== current) settle();
    };
    // the smaller builds move when you point at them, and once when they come into view
    const playing = new Set();
    const play = async (id) => { const m = minis[id]; if (!m || still || playing.has(id)) return; playing.add(id); await m.play(tween); playing.delete(id); };
    const first = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { first.unobserve(e.target); play(e.target.dataset.mini); } }), { threshold: 0.8 });
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => { still = e.matches; });
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('gl', 'gl-ready'); root.classList.add('no-gl'); });
    canvas.addEventListener('webglcontextrestored', () => { root.classList.remove('no-gl'); root.classList.add('gl', 'gl-ready'); light(); layout(); wake(); });

    root.classList.add('gl'); // the spots take their size now
    // one object at a time, so that the page can answer in between
    for (const { id } of spots) if (MODELS[id]) { const m = MODELS[id](); m.disc = disc(id, 2.3); m.root = group(m.obj, rack(), m.disc); scene.add(m.root); things[id] = m; await nap(); }
    for (const { id } of miniSpots) if (MINIS[id]) { const m = MINIS[id](); m.disc = disc(id, 1.42); m.root = group(m.obj, box(2.95, 0.1, 2.0, metal('#a59fc4', 0.4), 0, -0.05, 0.06, 0.03), m.disc); scene.add(m.root); minis[id] = m; await nap(); }
    built = true;
    scroll = scrollY;
    layout();
    addEventListener('scroll', onScroll, { passive: true });
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { lookTo.set((e.clientX / W - 0.5) * 0.34, (0.5 - e.clientY / H) * 0.22, 0); wake(); }, { passive: true });
    for (const { el, id } of miniSpots) {
        first.observe(el);
        const a = el.closest('a');
        for (const t of ['pointerenter', 'focus']) a.addEventListener(t, () => play(id));
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    const key = () => [canvas.clientWidth, canvas.clientHeight, root.scrollHeight, ...spots.map((s) => Math.round(rect(s.el).t))].join();
    let size = key();
    const sizes = new ResizeObserver(() => {
        const n = key();
        if (n === size) return;
        size = n; scroll = scrollY; layout();
        cancelAnimationFrame(raf); hot = 3; frame(performance.now()); // now, so that the 3D is not a frame behind the page
    });
    for (const el of [document.body, ...document.querySelectorAll('.build-show')]) sizes.observe(el);
    wake();
    begin();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('gl-ready')));
    return true;
}
