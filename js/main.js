/* Entry point. Content renders first (sections.js); every other feature loads on its own,
   so one failure cannot break the rest. */
const root = document.documentElement;
// A reload always starts at the opening. Left to itself the browser goes back to an old position before the content is in.
history.scrollRestoration = 'manual';
const visit = performance.getEntriesByType('navigation')[0];
if (visit && visit.type === 'reload') {
    if (location.hash && !location.hash.startsWith('#/')) history.replaceState(null, '', location.pathname + location.search);
    scrollTo({ top: 0, behavior: 'instant' });
}
// Coming back from the résumé, the page opens where it was left.
const KEY = 'left-at';
let leftAt = null;
try {
    if (visit && visit.type === 'back_forward') leftAt = Number(sessionStorage.getItem(KEY));
    addEventListener('pagehide', () => sessionStorage.setItem(KEY, String(Math.round(scrollY))));
} catch { /* no storage: it opens at the top */ }
// Without WebGL the plain layout is there from the start: no skeleton, and nothing jumps later.
const has3D = (() => {
    try {
        const g = document.createElement('canvas').getContext('webgl2');
        if (g) g.getExtension('WEBGL_lose_context')?.loseContext();
        return !!g;
    } catch { return false; }
})();
root.classList.add('js', has3D ? 'gl-wait' : 'no-gl'); // gl-wait: the 3D is on its way, its places show a skeleton until it is ready

const load = (name) => import(`./${name}.js`)
    .then((m) => (typeof m.init === 'function' ? m.init() : undefined))
    .catch((err) => console.warn(`[${name}] failed`, err));

load('sections').then(() => {
    // the browser followed the link before the content above its target existed
    const spot = location.hash.length > 1 && !location.hash.includes('/') && document.getElementById(location.hash.slice(1));
    const place = leftAt > 0 ? () => scrollTo({ top: leftAt, behavior: 'instant' }) : spot ? () => spot.scrollIntoView({ block: 'start', behavior: 'instant' }) : null;
    if (place) {
        let moved = false;
        for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, () => { moved = true; }, { once: true, passive: true });
        const again = () => requestAnimationFrame(() => { if (!moved) place(); });
        place();
        // the lettering and the 3D change how tall the page is, and not every browser holds the place
        document.fonts.ready.then(again);
        addEventListener('stage-ready', again, { once: true });
    }
    for (const name of ['passes', 'ask', 'drawer', 'palette', 'nav', 'water']) load(name);
    if (!has3D) return;
    let over = false;
    const ready = (ok) => {
        root.classList.remove('gl-wait');
        if (ok) { root.classList.remove('no-gl'); root.classList.add('gl'); } // also when it was only late
        else { root.classList.remove('gl', 'gl-ready'); root.classList.add('no-gl'); }
        over = true;
        dispatchEvent(new Event('stage-ready'));
    };
    load('stage').then(ready);
    setTimeout(() => { if (!over) ready(false); }, 20000); // a request that never ends must not leave the skeleton up
});
