/* paint.js: the striped paint. Brush strokes with a real thickness, and the long stripe on the wall. */
import { Mesh, MeshStandardMaterial, PlaneGeometry } from '../../vendor/three.custom.min.js';
import { print } from './kit.js';

export const STRIPES = ['#ff5a1c', '#ffb02e', '#fff6ea', '#ff7fb0', '#7466ff'];
const REPEAT = 1000; // three's RepeatWrapping
const bands = (rough) => {
    const m = print(640, 8, (c, w, h) => STRIPES.forEach((s, i) => { c.fillStyle = s; c.fillRect((i * w) / 5, 0, w / 5 + 1, h); }));
    m.roughness = rough;
    m.map.wrapS = m.map.wrapT = REPEAT;
    return m;
};
export const gloss = bands(0.2), matt = bands(0.85);
export const guide = new MeshStandardMaterial({ color: '#ffc22e', roughness: 0.6 }); // yellow means: waiting for you

/* One brush stroke along [x, y, half width] points: an oval tube with round ends. draw(0..1) paints it.
   thin < 1 makes the guide line that shows where a stroke will go. */
const AROUND = 28;
export function stroke(raw, mat, z = 0, thin = 1) {
    // the brush was recorded in short steps: two rounded ones for each, so that no bend shows a corner
    const pts = [], n3 = raw.length;
    for (let i = 0; i < n3 - 1; i++) { const [a, b, c, d] = [raw[Math.max(0, i - 1)], raw[i], raw[i + 1], raw[Math.min(n3 - 1, i + 2)]]; for (let k = 0; k < 2; k++) { const t = k / 2; pts.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } }
    pts.push([...raw[n3 - 1]]);
    const dir = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const rows = [], end = (i, s) => {
        const [x, y, r] = pts[i], [dx, dy] = dir(i), R = r * thin, list = [];
        for (let k = 0; k <= 7; k++) { const a = (k / 7) * (Math.PI / 2); list.push([x + s * dx * R * Math.cos(a), y + s * dy * R * Math.cos(a), R * Math.sin(a), dx, dy, s * Math.cos(a), Math.sin(a)]); }
        return s < 0 ? list : list.reverse();
    };
    rows.push(...end(0, -1));
    pts.forEach(([x, y, r], i) => { if (i && i < pts.length - 1) rows.push([x, y, r * thin, ...dir(i)]); });
    rows.push(...end(pts.length - 1, 1));
    const g = new PlaneGeometry(1, 1, AROUND, rows.length - 1), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    rows.forEach(([x, y, r, dx, dy, tip = 0, side = 1], j) => {
        const d = r * 0.62 + Math.min(r, 0.04);
        for (let i = 0; i <= AROUND; i++) {
            const a = -Math.PI / 2 - (i / AROUND) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = j * (AROUND + 1) + i;
            P.setXYZ(n, x - dy * c * r, y + dx * c * r, z + s * d);
            const l = Math.hypot(c * d, s * r) || 1; // at the round ends the surface turns towards the end of the stroke
            N.setXYZ(n, (side * -dy * c * d) / l + tip * dx, (side * dx * c * d) / l + tip * dy, (side * s * r) / l);
            U.setXY(n, 0.5 + c * 0.5, j / rows.length);
        }
    });
    const m = new Mesh(g, mat), all = (rows.length - 1) * AROUND * 6;
    m.castShadow = m.receiveShadow = true;
    m.draw = (t) => { g.setDrawRange(0, t >= 1 ? all : Math.floor(t * (rows.length - 1)) * AROUND * 6); m.visible = t > 0; };
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    m.len = len;
    m.top = (t) => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i, q = [0, 1, 2].map((n) => pts[i][n] + (pts[i + 1][n] - pts[i][n]) * k); return [q[0], q[1], z + q[2] * 0.62]; };
    return m;
}

/* A flat stripe through corner points, with round bends. */
export function ribbon(corners, width, bend) {
    const line = [], add = (x, y, dx, dy) => line.push([x, y, dx, dy]);
    const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
    corners.forEach((p, i) => {
        if (!i) { const [x, y] = unit(p, corners[1]); return add(...p, x, y); }
        const a = unit(corners[i - 1], p);
        if (i === corners.length - 1) return add(...p, a[0], a[1]);
        const b = unit(p, corners[i + 1]), r = Math.min(bend, a[2] / 2.01, b[2] / 2.01);
        for (let k = 0; k <= 16; k++) {
            const t = k / 16, u = 1 - t, w = Math.SQRT1_2, q = u * u + 2 * w * u * t + t * t; // a true quarter circle
            const s = [p[0] - a[0] * r, p[1] - a[1] * r], e = [p[0] + b[0] * r, p[1] + b[1] * r], an = t * Math.PI / 2;
            add((u * u * s[0] + 2 * w * u * t * p[0] + t * t * e[0]) / q, (u * u * s[1] + 2 * w * u * t * p[1] + t * t * e[1]) / q, a[0] * Math.cos(an) + b[0] * Math.sin(an), a[1] * Math.cos(an) + b[1] * Math.sin(an));
        }
    });
    const g = new PlaneGeometry(1, 1, 1, line.length - 1), P = g.attributes.position, U = g.attributes.uv;
    line.forEach(([x, y, dx, dy], j) => {
        const l = Math.hypot(dx, dy) || 1;
        for (const i of [0, 1]) { const s = ((i ? -1 : 1) * width) / 2 / l; P.setXYZ(j * 2 + i, x - dy * s, y + dx * s, 0); U.setXY(j * 2 + i, i, 0); }
    });
    // facing the viewer, whichever way it was wound
    const ix = g.index.array, v = (n) => [P.getX(n), P.getY(n)], [A, B, C] = [v(ix[0]), v(ix[1]), v(ix[2])];
    if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
    const m = new Mesh(g, matt);
    m.receiveShadow = true;
    return m;
}
