/* player.js: the demo video in the page's own frame, with the page's own controls.
   The markup is made by playerHtml(demo) and wired by player(figure). */
import { escapeHtml as esc, steadyVideo } from './ui.js';

const I = {
    play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>',
    loud: '<path d="M4 9v6h4l5 4.5v-15L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    quiet: '<path d="M4 9v6h4l5 4.5v-15L8 9z"/><path d="m16.5 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
};
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${I[n]}</svg>`;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// the length is rounded, so that the clock, the card and the button all say the same
const whole = (s) => clock(Math.round(s));
const spoken = (s) => `${Math.floor(s / 60) ? `${Math.floor(s / 60)} min ` : ''}${Math.floor(s % 60)} seconds`;

export const playerHtml = (d, cls = '', hidden = false) => `<figure class="player ${cls}"${hidden ? ' hidden' : ''}>
  <div class="player-screen"><video src="${esc(d.video)}" poster="${esc(d.poster)}" playsinline preload="metadata" aria-label="${esc(d.label)}"></video><button type="button" class="player-big" data-play aria-label="Play the demo">${svg('play')}</button><p class="player-note" role="status"></p></div>
  <div class="player-bar"><button type="button" data-play aria-label="Play">${svg('play')}</button><input type="range" min="0" max="${d.length}" step="0.1" value="0" aria-label="Position in the video" aria-valuetext="0 seconds"><span class="player-time" aria-hidden="true">0:00 / ${whole(d.length)}</span><button type="button" data-mute aria-label="Mute">${svg('loud')}</button><button type="button" data-full aria-label="Full screen">${svg('full')}</button></div>
  <div class="player-parts" role="group" aria-label="Parts of the demo">${d.parts.map(([t, name]) => `<button type="button" data-t="${t}">${esc(name)}</button>`).join('')}</div>
</figure>`;

export function player(f) {
    const v = f.querySelector('video'), bar = f.querySelector('input'), time = f.querySelector('.player-time'), note = f.querySelector('.player-note');
    const small = f.querySelector('.player-bar [data-play]'), mute = f.querySelector('[data-mute]'), full = f.querySelector('[data-full]'), parts = [...f.querySelectorAll('[data-t]')];
    let held = false, late = 0;
    const length = () => (Number.isFinite(v.duration) && v.duration) || +bar.max;
    const say = (t) => { note.textContent = t; };
    const start = () => v.play().catch((e) => { if (e.name !== 'AbortError') say('The video did not start. Press play to try again.'); });
    const toggle = () => { if (v.paused) start(); else v.pause(); };
    const paint = () => {
        const t = held ? +bar.value : v.currentTime, n = length();
        if (!held) bar.value = t;
        f.style.setProperty('--at', `${(t / n) * 100}%`);
        bar.setAttribute('aria-valuetext', `${spoken(t)} of ${spoken(Math.round(n))}`);
        time.textContent = `${t > n - 0.2 ? whole(n) : clock(t)} / ${whole(n)}`;
        const now = parts.findLast((b) => +b.dataset.t <= t + 0.05);
        parts.forEach((b) => { if (b === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    };
    const state = () => { f.classList.toggle('is-playing', !v.paused); small.innerHTML = svg(v.paused ? 'play' : 'pause'); small.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); };
    steadyVideo(v);
    v.addEventListener('click', toggle);
    f.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', toggle));
    for (const e of ['play', 'pause', 'ended']) v.addEventListener(e, state);
    for (const e of ['timeupdate', 'seeked', 'loadedmetadata']) v.addEventListener(e, paint);
    v.addEventListener('loadedmetadata', () => { bar.max = v.duration; });
    v.addEventListener('waiting', () => { clearTimeout(late); late = setTimeout(() => say('Loading'), 500); });
    v.addEventListener('playing', () => { clearTimeout(late); say(''); });
    v.addEventListener('error', () => { clearTimeout(late); say('The video could not load. Check your connection and reload the page.'); });
    bar.addEventListener('input', () => { held = true; v.currentTime = +bar.value; paint(); });
    bar.addEventListener('change', () => { held = false; paint(); });
    parts.forEach((b) => b.addEventListener('click', () => { v.currentTime = +b.dataset.t; start(); paint(); }));
    mute.addEventListener('click', () => { v.muted = !v.muted; });
    v.addEventListener('volumechange', () => { mute.innerHTML = svg(v.muted ? 'quiet' : 'loud'); mute.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute'); });
    full.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (f.requestFullscreen) f.requestFullscreen().catch(() => {});
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone: only the video itself can fill the screen
    });
    document.addEventListener('fullscreenchange', () => full.setAttribute('aria-label', document.fullscreenElement === f ? 'Leave full screen' : 'Full screen'));
    paint();
    return { v, start };
}
