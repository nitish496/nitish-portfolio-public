/* palette.js: Ctrl/⌘ K (or "/") search over sections, projects and links; toasts. */
import { profile, projects, topBuilds, usedFor } from './data.js';
import { escapeHtml as esc, copyText, emit, glideTo, on, toast } from './ui.js';

const SECTIONS = [
    ['top', 'Home'], ['about', 'About'], ['work', 'Six builds'], ['more', 'Smaller builds'],
    ['proof', 'Skills'], ['journey', 'Internships and certificates'], ['contact', 'Contact'],
];

export function init() {
    toasts();
    palette();
}

function toasts() {
    const box = document.getElementById('toasts');
    if (!box) return;
    on('toast', ({ text }) => {
        const t = document.createElement('div');
        t.className = 'toast';
        t.textContent = text;
        box.appendChild(t);
        setTimeout(() => t.remove(), 2400);
    });
}

function palette() {
    const dlg = document.getElementById('palette');
    const input = document.getElementById('paletteInput');
    const list = document.getElementById('paletteList');
    const btn = document.getElementById('openPalette');
    if (!dlg || !input || !list) return;

    const go = (id) => {
        const el = document.getElementById(id), drawer = document.getElementById('drawer');
        if (!el) return;
        if (drawer && drawer.open) emit('leave-project', { id, then: () => glideTo(el) });
        else glideTo(el);
    };
    // the same order as on the page: the six builds, the smaller ones, the early experiments
    const rank = (p) => (topBuilds.includes(p.id) ? topBuilds.indexOf(p.id) : p.old ? 99 : 50);
    const tools = (id) => Object.keys(usedFor).filter((t) => usedFor[t].some(([ref]) => ref === id)).join(' ');
    const items = [
        ...SECTIONS.map(([id, label]) => ({ label, kind: 'Section', run: () => go(id) })),
        ...[...projects].sort((a, b) => rank(a) - rank(b)).map((p) => ({ label: p.title, kind: p.old ? 'Experiment' : 'Project', keys: `${p.stack.join(' ')} ${p.tags.join(' ')} ${tools(p.id)}`, run: () => emit('open-project', { id: p.id }) })),
        { label: 'Copy email address', kind: 'Action', run: async () => toast((await copyText(profile.email)) ? 'Email copied' : profile.email) },
        { label: 'Write an email', kind: 'Action', run: () => { location.href = `mailto:${profile.email}`; } },
        { label: 'View and print résumé', kind: 'Action', run: () => { location.href = 'resume.html'; } },
        { label: 'View résumé', kind: 'Link', run: () => { location.href = 'resume.html'; } },
        { label: 'GitHub', kind: 'Link', run: () => open(profile.links.github, '_blank', 'noopener') },
        { label: 'LinkedIn', kind: 'Link', run: () => open(profile.links.linkedin, '_blank', 'noopener') },
        { label: 'Instagram', kind: 'Link', run: () => open(profile.links.instagram, '_blank', 'noopener') },
    ];
    let shown = items, sel = 0;
    const render = () => {
        const q = input.value.trim().toLowerCase();
        shown = q ? items.filter((it) => `${it.label} ${it.kind} ${it.keys || ''}`.toLowerCase().includes(q)) : items;
        sel = Math.min(sel, Math.max(0, shown.length - 1));
        list.innerHTML = shown.length
            ? shown.map((it, i) => `<li role="option" id="po-${i}" aria-selected="${i === sel}" data-i="${i}"><span>${esc(it.label)}</span><small>${esc(it.kind)}</small></li>`).join('')
            : '<li aria-disabled="true"><span>Nothing matches</span></li>';
        input.setAttribute('aria-activedescendant', shown.length ? `po-${sel}` : '');
        const on = list.querySelector('[aria-selected="true"]');
        if (on) on.scrollIntoView({ block: 'nearest' });
    };
    const run = (i) => { const it = shown[i]; if (!it) return; dlg.close(); it.run(); };
    const openIt = () => { if (dlg.open) return; input.value = ''; sel = 0; render(); dlg.showModal(); input.focus(); };

    if (btn) btn.addEventListener('click', openIt);
    document.addEventListener('keydown', (e) => {
        const typing = e.target.closest && e.target.closest('input, textarea, [contenteditable]');
        if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !document.querySelector('dialog[open]'))) { e.preventDefault(); openIt(); }
    });
    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
        else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) run(+li.dataset.i); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
