/* nav.js: the menu on small screens, and links to a place on this page. */
import { glideTo, stopSweep } from './ui.js';

export function init() {
    const btn = document.getElementById('navMenu'), links = document.getElementById('navLinks');
    const show = (on) => { btn.setAttribute('aria-expanded', String(on)); links.classList.toggle('is-open', on); };
    const open = () => btn.getAttribute('aria-expanded') === 'true';
    if (btn && links) {
        btn.addEventListener('click', () => show(!open()));
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open()) { show(false); btn.focus(); } });
        document.addEventListener('pointerdown', (e) => { if (open() && !e.target.closest('#nav')) show(false); });
        document.getElementById('nav').addEventListener('focusout', (e) => { if (open() && e.relatedTarget && !e.relatedTarget.closest('#nav')) show(false); });
    }
    addEventListener('popstate', (e) => {
        stopSweep(); // a jump that has not landed yet must not land after this
        const drawer = document.getElementById('drawer');
        if ((drawer && drawer.open) || location.hash.startsWith('#/')) return; // case studies look after themselves
        const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
        if (e.state && Number.isFinite(e.state.y)) scrollTo({ top: e.state.y, behavior: 'instant' });
        else if (el) glideTo(el);
    });
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const id = a.getAttribute('href').slice(1), el = id && !id.includes('/') && document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        if (open()) show(false);
        // Back returns to where the link was pressed
        if (location.hash !== `#${id}`) { history.replaceState({ ...history.state, y: scrollY }, ''); history.pushState(null, '', `#${id}`); }
        glideTo(el);
        if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
        el.focus({ preventScroll: true }); // the next Tab goes on from here
    });
}
