/* arm.js: a five-joint arm on a vertical mast. solve() is closed-form inverse kinematics: give it where the
   fingertips should be and which way the tool points, and it finds every joint angle. */
import { BoxGeometry, CatmullRomCurve3, Group, Mesh, TubeGeometry, Vector3 } from '../../vendor/three.custom.min.js';
import { PAINT, bolts, box, circle, clamp, cyl, face, group, lamp, link, many, metal, paint, print, ring } from './kit.js';

const L1 = 2.7, L2 = 2.45, TOOL = 1.72, SLIDE = 3.85;     // shoulder to elbow, elbow to wrist, wrist to fingertips, how far the forearm slides out
const SHOULDER = { r: 0.3, h: 0.95 };       // shoulder joint, seen from the base

export function makeArm() {
    const root = new Group();
    const orange = paint('orange', 0.36), dark = paint('dark', 0.5), steel = metal();

    // the carriage that rides the mast, and the turret
    root.add(box(1.0, 1.3, 0.34, dark, 0, -0.35, -0.72, 0.08), box(0.86, 0.2, 1.3, dark, 0, -0.1, -0.1, 0.07));
    for (const x of [-0.36, 0.36]) for (const y of [-0.85, 0.15]) root.add(cyl(0.05, 0.06, steel, x, y, -0.53, 'z', 0.05, 12));
    root.add(cyl(0.46, 0.18, steel, 0, 0.09, 0), cyl(0.5, 0.08, dark, 0, 0.2, 0));
    // guide wheels on the rails, a warning plate, and bolts round the turret
    root.add(many(cyl(0.13, 0.12, null, 0, 0, 0, 'x', 0.13, 24).geometry, paint('rubber', 0.8), [-0.44, 0.44].flatMap((x) => [0.12, -0.82].map((y) => [x, y, -0.96]))), bolts([-0.51, 0.51].flatMap((x) => [0.12, -0.82].map((y) => [x, y, -0.96])), 0.05, steel, 'x'));
    root.add(face(0.6, 0.3, print(480, 240, (c, w, h) => { c.fillStyle = PAINT.yellow; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.deep; for (let i = -2; i < 16; i++) { c.beginPath(); c.moveTo(i * 44, 0); c.lineTo(i * 44 + 22, 0); c.lineTo(i * 44 - 18, 52); c.lineTo(i * 44 - 40, 52); c.fill(); } c.font = "700 74px 'Funnel Sans', sans-serif"; c.fillText('Asks first', 34, 140); c.font = "500 44px 'Funnel Sans', sans-serif"; c.fillText('then it moves', 36, 200); }), 0, -0.6, -0.545));
    root.add(many(new BoxGeometry(0.62, 0.025, 0.02), paint('rubber', 0.9), [-0.28, -0.34, -0.4].map((y) => [0, y, -0.55])), bolts(Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236) * 0.42, 0.19, Math.sin(i * 0.5236) * 0.42]), 0.03, steel, 'y'));
    const yaw = new Group();
    root.add(yaw);
    yaw.add(ring(0.475, 0.022, paint('yellow', 0.4), 0, 0.27, 0, 'y'), many(new BoxGeometry(0.012, 0.09, 0.03), paint('deep'), Array.from({ length: 24 }, (_, i) => [Math.cos(i * 0.2618) * 0.468, 0.36, Math.sin(i * 0.2618) * 0.468, 0, -i * 0.2618, 0])));
    yaw.add(bolts([0.36, -0.36].flatMap((z) => [[-0.1, 0.58], [0.42, 0.58], [-0.1, 0.99], [0.42, 0.99]].map(([x, y]) => [x, y, z + Math.sign(z) * 0.135])), 0.034));
    yaw.add(cyl(0.44, 0.34, orange, 0, 0.4, 0, 'y', 0.48), box(0.72, 0.62, 0.26, orange, 0.16, 0.78, 0.36, 0.1), box(0.72, 0.62, 0.26, orange, 0.16, 0.78, -0.36, 0.1));

    // upper arm
    const s = new Group();
    s.position.set(SHOULDER.r, SHOULDER.h, 0);
    yaw.add(s);
    s.add(link(L1, 0.4, 0.29, 0.3, orange), cyl(0.3, 1.08, dark, 0, 0, 0, 'z'), cyl(0.2, 1.14, steel, 0, 0, 0, 'z'));
    s.add(box(1.25, 0.2, 0.44, dark, 1.4, 0, 0, 0.09));
    // on the joints: a circle of bolts and a white mark that shows the turning; on the arm: its name, seams and cable clips
    for (const z of [1, -1]) {
        s.add(bolts(circle(8, 0.25, z * 0.55), 0.03), box(0.2, 0.035, 0.012, paint('paper'), 0.08, 0, z * 0.575, 0.004));
        const plate = face(1.16, 0.15, print(928, 120, (c, w, h) => { c.fillStyle = PAINT.dark; c.fillRect(0, 0, w, h); c.fillStyle = PAINT.paper; c.font = "700 74px 'Funnel Display', sans-serif"; c.fillText('T. Nitish', 34, 86); c.textAlign = 'right'; c.font = "500 58px 'Funnel Sans', sans-serif"; c.fillText('Arm no. 1', w - 34, 82); }), 1.4, 0, z * 0.224); if (z < 0) plate.rotation.y = Math.PI;
        s.add(plate, bolts([[0.62, 0.17], [0.62, -0.17], [2.18, 0.13], [2.18, -0.13]].map(([x, y]) => [x, y, z * 0.205]), 0.03));
        s.add(box(0.03, 0.62, 0.012, paint('#c23d0c', 0.5), 0.5, 0, z * 0.202, 0.004), box(0.03, 0.5, 0.012, paint('#c23d0c', 0.5), 2.32, 0, z * 0.202, 0.004));
    }
    s.add(many(ring(0.055, 0.018, null, 0, 0, 0, 'x', 20).geometry, steel, [[1.1, 0.42, 0.4], [2.1, 0.5, 0.4]]), box(0.05, 0.16, 0.1, dark, 1.1, 0.32, 0.3, 0.015), box(0.05, 0.22, 0.1, dark, 2.1, 0.36, 0.3, 0.015));
    // forearm
    const e = new Group();
    e.position.x = L1;
    s.add(e);
    e.add(cyl(0.29, 0.86, dark, 0, 0, 0, 'z'), cyl(0.18, 0.92, steel, 0, 0, 0, 'z'), box(0.95, 0.56, 0.52, orange, -0.08, 0.02, 0, 0.16));
    e.add(cyl(0.2, 1.75, orange, 1.2, 0, 0, 'x', 0.27), box(0.42, 0.42, 0.44, orange, L2 - 0.3, 0, 0, 0.12));
    e.add(cyl(0.21, 0.36, dark, -0.68, 0.02, 0, 'x'));
    // the forearm wears the five stripes; the motor has cooling fins and the cover has screws
    const r = (x) => 0.278 - (0.07 * (x - 0.325)) / 1.75;
    ['yellow', 'paper', 'blue', 'leaf'].forEach((c, i) => e.add(cyl(r(1.2 + i * 0.085), 0.075, paint(c, 0.38), 1.2 + i * 0.085, 0, 0, 'x', r(1.16 + i * 0.085))));
    e.add(ring(r(1.75), 0.02, dark, 1.75, 0, 0, 'x'), many(cyl(0.245, 0.018, null, 0, 0, 0, 'x', 0.245, 28).geometry, steel, [0, 1, 2, 3, 4].map((i) => [-0.62 - i * 0.055, 0.02, 0])));
    for (const z of [1, -1]) e.add(bolts([[-0.45, 0.22], [0.28, 0.22], [-0.45, -0.18], [0.28, -0.18]].map(([x, y]) => [x, y, z * 0.262]), 0.028), bolts(circle(6, 0.235, z * 0.435), 0.026), box(0.16, 0.03, 0.012, paint('paper'), 0.06, 0, z * 0.462, 0.004), box(0.24, 0.24, 0.012, paint('#c23d0c', 0.5), L2 - 0.3, 0, z * 0.222, 0.03));
    const status = lamp('dark');
    e.add(ring(0.245, 0.05, status, 0.62, 0, 0, 'x'));
    const rod = cyl(0.13, 1, metal('steel', 0.18), 0, 0, 0, 'x'), collar = cyl(0.2, 0.16, dark, 0, 0, 0, 'x');
    const scale = many(new BoxGeometry(0.012, 0.012, 0.09), dark, Array.from({ length: 29 }, (_, i) => [L2 - 0.2 + i * 0.1, 0.128, 0]));
    e.add(rod, collar, scale);
    // wrist and tool
    const w = new Group();
    w.position.x = L2;
    e.add(w);
    w.add(cyl(0.19, 0.56, dark, 0, 0, 0, 'z'), cyl(0.12, 0.62, steel, 0, 0, 0, 'z'), cyl(0.16, 0.3, orange, 0.26, 0, 0, 'x'));
    w.add(many(cyl(0.175, 0.022, null, 0, 0, 0, 'x', 0.175, 24).geometry, dark, [0.16, 0.21, 0.26, 0.31, 0.36].map((x) => [x, 0, 0])), bolts([...circle(5, 0.085, 0.315), ...circle(5, 0.085, -0.315)], 0.018));
    const roll = new Group();
    w.add(roll);
    roll.add(cyl(0.22, 0.09, steel, 0.45, 0, 0, 'x'), box(0.3, 0.34, 0.98, dark, 0.64, 0, 0, 0.07));
    // the gripper: screws, a grease mark, and the small camera it looks through
    roll.add(bolts([-0.4, 0.4].flatMap((z) => [-0.1, 0.1].map((y) => [0.795, y, z])), 0.026, steel, 'x'), box(0.012, 0.05, 0.6, paint('yellow', 0.4), 0.797, 0, 0, 0.004), box(0.2, 0.14, 0.2, dark, 0.64, 0.23, 0, 0.04), cyl(0.075, 0.07, steel, 0.76, 0.23, 0, 'x'), cyl(0.055, 0.075, paint('#1a1650', 0.08), 0.765, 0.23, 0, 'x'), cyl(0.02, 0.08, paint('leaf', 0.2), 0.768, 0.245, 0.015, 'x'));
    const finger = (side) => {
        const f = group(
            box(0.2, 0.26, 0.17, steel, 0.86, 0, 0, 0.03),
            box(0.82, 0.2, 0.09, steel, 1.3, 0, side * 0.03, 0.03),
            box(0.3, 0.19, 0.05, paint('rubber', 0.9), 1.56, 0, side * -0.03, 0.02),
        );
        f.add(many(new BoxGeometry(0.022, 0.2, 0.02), paint('rubber', 0.9), [0, 1, 2, 3, 4, 5].map((i) => [1.45 + i * 0.045, 0, side * -0.055])), bolts([[0.8, 0.09, side * 0.09], [0.92, 0.09, side * 0.09], [0.8, -0.09, side * 0.09], [0.92, -0.09, side * 0.09]], 0.018), box(0.42, 0.07, 0.02, dark, 1.2, 0, side * 0.08, 0.01));
        roll.add(f);
        return f;
    };
    const fa = finger(1), fb = finger(-1);
    // the paint marker it writes the name with
    const pen = group(cyl(0.12, 0.95, paint('paper', 0.3), 1.5, 0, 0, 'x'), cyl(0.125, 0.16, orange, 1.12, 0, 0, 'x'), cyl(0.09, 0.14, dark, 2.03, 0, 0, 'x', 0.12), cyl(0.045, 0.24, paint('yellow', 0.5), 2.2, 0, 0, 'x', 0.085));
    pen.add(cyl(0.122, 0.34, print(512, 170, (c, w, h) => { ['#ff5a1c', '#ffb02e', '#fff6ea', '#ff7fb0', '#7466ff'].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, (i * h) / 5, w, h / 5); }); }), 1.5, 0, 0, 'x'), ring(0.122, 0.012, dark, 1.95, 0, 0, 'x'), box(0.4, 0.03, 0.05, steel, 1.3, 0.13, 0, 0.01));
    roll.add(pen);

    // the cable from shoulder to forearm; redrawn when the elbow moves
    const cable = new Mesh(undefined, paint('rubber', 0.7));
    cable.castShadow = true;
    s.add(cable);
    let bent = null;
    const drape = (elbow) => {
        if (bent !== null && Math.abs(elbow - bent) < 0.03) return;
        bent = elbow;
        const c = Math.cos(elbow), n = Math.sin(elbow);
        const at = (x, y) => new Vector3(L1 + x * c - y * n, x * n + y * c, 0.34);
        const curve = new CatmullRomCurve3([new Vector3(0.2, 0.3, 0.34), new Vector3(1.1, 0.42, 0.4), new Vector3(2.1, 0.5, 0.4), at(-0.3, 0.52), at(0.35, 0.36), at(1.0, 0.2)]);
        if (cable.geometry) cable.geometry.dispose();
        cable.geometry = new TubeGeometry(curve, 40, 0.04, 8);
    };

    const tip = new Vector3();
    /* t: fingertip position in the arm's parent space. pitch: -90 degrees points straight down.
       twist 0 keeps the fingers opening toward the viewer. gap: distance between the pads. */
    function solve(t, pitch, twist, gap) {
        const dx = t.x - root.position.x, dz = t.z - root.position.z, dy = t.y - root.position.y;
        const y = Math.atan2(-dz, dx), r = Math.hypot(dx, dz);
        yaw.rotation.y = y;
        const wx = r - TOOL * Math.cos(pitch) - SHOULDER.r, wy = dy - TOOL * Math.sin(pitch) - SHOULDER.h;
        const slide = clamp(Math.hypot(wx, wy) - (L1 + L2 - 0.3), 0, SLIDE), l2 = L2 + slide;
        const d = clamp(Math.hypot(wx, wy), 0.6, L1 + l2 - 0.02);
        const bend = Math.acos(clamp((d * d - L1 * L1 - l2 * l2) / (2 * L1 * l2), -1, 1));
        const a1 = Math.atan2(wy, wx) + Math.atan2(l2 * Math.sin(bend), L1 + l2 * Math.cos(bend));
        w.position.x = l2;
        rod.scale.x = slide + 0.3; rod.position.x = L2 - 0.3 + (slide + 0.3) / 2;
        collar.position.x = l2 - 0.3; rod.visible = collar.visible = slide > 0.01; scale.count = clamp(Math.floor((slide - 0.12) * 10), 0, 29);
        s.rotation.z = a1;
        e.rotation.z = -bend;
        w.rotation.z = pitch - a1 + bend;
        roll.rotation.x = -y * Math.sin(pitch) + twist;
        fa.position.z = gap / 2 + 0.05;
        fb.position.z = -gap / 2 - 0.05;
        drape(-bend);
        tip.copy(t);
    }
    /* How much too far away a point is for a tool pointing straight down, with the carriage at height y. */
    const short = (t, y) => {
        const r = Math.hypot(t.x - root.position.x, t.z - root.position.z);
        return Math.max(0, Math.hypot(r - SHOULDER.r, t.y - y + TOOL - SHOULDER.h) - (L1 + L2 + SLIDE - 0.02));
    };
    return { root, solve, short, status, pen, nib: 0.6 };
}
