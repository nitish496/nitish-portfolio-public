/* kit.js: paint, metal and the small parts every model is made of. */
import {
    CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry,
    RoundedBoxGeometry, Shape, SRGBColorSpace, TorusGeometry,
} from '../../vendor/three.custom.min.js';

export const PAINT = {
    bottle: '#2a2870', deep: '#14123a', orange: '#ff5a1c', yellow: '#ffb02e', sea: '#cfc8ff', leaf: '#7466ff',
    paper: '#fff6ea', steel: '#c4bfd0', dark: '#29264a', rubber: '#17152c', blue: '#ff7fb0', green: '#2fd07f',
};

const mats = new Map();
/* paint(name) is glossy enamel; metal(name) is brushed steel. Materials are shared, so never tint one in place. */
export const paint = (c, rough = 0.42) => {
    const k = `p${c}${rough}`;
    if (!mats.has(k)) mats.set(k, new MeshStandardMaterial({ color: PAINT[c] || c, roughness: rough, metalness: 0 }));
    return mats.get(k);
};
export const metal = (c = 'steel', rough = 0.32) => {
    const k = `m${c}${rough}`;
    if (!mats.has(k)) mats.set(k, new MeshStandardMaterial({ color: PAINT[c] || c, roughness: rough, metalness: 0.85 }));
    return mats.get(k);
};
/* A lamp has its own material because it changes colour. */
export const lamp = (c = 'dark') => {
    const m = new MeshStandardMaterial({ color: PAINT[c], roughness: 0.35, emissive: PAINT[c], emissiveIntensity: c === 'dark' ? 0 : 0.7 });
    m.glow = (n) => { m.color.set(PAINT[n]); m.emissive.set(PAINT[n]); m.emissiveIntensity = n === 'dark' ? 0 : 0.7; };
    return m;
};

/* Screws and other small things throw no shadow anyone could see, and leaving them out halves the shadow work. */
const big = (g, r) => { if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius > r; };
export const part = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = big(geo, 0.11); m.receiveShadow = true;
    return m;
};
export const box = (w, h, d, mat, x, y, z, r = 0.05) => part(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z);
export const cyl = (r, h, mat, x, y, z, axis = 'y', r2 = r, seg = 40) => {
    const g = new CylinderGeometry(r, r2, h, seg);
    if (axis === 'x') g.rotateZ(-Math.PI / 2);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    return part(g, mat, x, y, z);
};
export const ring = (r, t, mat, x, y, z, axis = 'z', seg = 48) => {
    const g = new TorusGeometry(r, t, 12, seg);
    if (axis === 'y') g.rotateX(Math.PI / 2);
    if (axis === 'x') g.rotateY(Math.PI / 2);
    return part(g, mat, x, y, z);
};
export const face = (w, h, mat, x, y, z) => { const m = part(new PlaneGeometry(w, h), mat, x, y, z); m.castShadow = false; return m; };
/* The same small part many times, in one draw. Each place is [x, y, z, rx, ry, rz, scale]. */
export const many = (geo, mat, list) => {
    const m = new InstancedMesh(geo, mat, list.length), o = new Object3D();
    list.forEach(([x, y, z, rx = 0, ry = 0, rz = 0, s = 1], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = big(geo, 0.09); m.receiveShadow = true;
    return m;
};
/* Hexagon bolts, heads facing the viewer (z), up (y) or sideways (x). */
export const bolts = (list, r = 0.035, mat = metal('steel', 0.35), axis = 'z') => many(cyl(r, r * 0.9, null, 0, 0, 0, axis, r, 6).geometry, mat, list);
export const circle = (n, r, z, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.283) * r, y + Math.sin((i / n) * 6.283) * r, z]);
export const group = (...kids) => { const g = new Group(); if (kids.length) g.add(...kids); return g; };

/* A machine link: the hull of two circles, r1 at the origin and r2 at x = len, extruded and bevelled. */
export const link = (len, r1, r2, depth, mat) => {
    const a = Math.acos((r1 - r2) / len), s = new Shape();
    s.absarc(0, 0, r1, a, Math.PI * 2 - a, false);
    s.absarc(len, 0, r2, -a, a, false);
    s.closePath();
    const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 28 });
    g.translate(0, 0, -depth / 2);
    return part(g, mat);
};

/* A printed face: draw(ctx, w, h) on a canvas, used as a texture. */
export const print = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return new MeshStandardMaterial({ map: t, roughness: 0.75 });
};

/* A screen: like print, but lit from inside, and show(...) draws it again. */
export const live = (w, h, draw) => {
    let ctx;
    const m = print(w, h, (c) => { ctx = c; });
    m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.62; m.roughness = 0.35;
    m.show = (...a) => { ctx.save(); draw(ctx, w, h, ...a); ctx.restore(); m.map.needsUpdate = true; };
    return m;
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out = (t) => 1 - Math.pow(1 - t, 3);
