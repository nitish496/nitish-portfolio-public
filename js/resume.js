/* resume.js: the one-page résumé, built from the same data.js as the site, so the two never disagree.
   The PDF in assets/ is this page printed to A4 (see README). */
import { profile, projects, topBuilds, outcomes, hire, capabilities, certs } from './data.js';
import { escapeHtml as esc } from './ui.js';

const byId = (id) => projects.find((p) => p.id === id);
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const fmt = (d) => {
    if (!d) return '';
    const [y, m] = String(d).split('-');
    return m ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m - 1]} ${y}` : y;
};
const SITE = 'https://nitish-vc.vercel.app';

function render() {
    const el = document.getElementById('cv');
    const interns = certs.filter((c) => c.kind === 'internship');
    const others = certs.filter((c) => c.kind !== 'internship');
    const builds = topBuilds.map(byId).filter(Boolean);
    el.innerHTML = `
    <header class="cv-head">
      <div>
        <h1>${esc(profile.name)}</h1>
        <p class="cv-role">${esc(hire.headline)}</p>
      </div>
      <ul class="cv-contact">
        <li><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></li>
        <li><a href="${SITE}/">${host(SITE)}</a></li>
        <li><a href="${esc(profile.links.github)}">${host(profile.links.github)}</a></li>
        <li><a href="${esc(profile.links.linkedin)}">${host(profile.links.linkedin)}</a></li>
        <li>Andhra Pradesh, India · open to ${esc(hire.lookingFor)}</li>
      </ul>
    </header>

    <section><h2>Education</h2>
      <div class="row"><p><b>${esc(profile.degree)}</b>, ${esc(profile.university)}</p><span>${esc(profile.years)}</span></div>
    </section>

    <section><h2>Experience</h2>
      ${interns.map((c) => `<div class="item">
        <div class="row"><p><b>${esc(c.title)}</b>, ${esc(c.issuer)}${c.verifyUrl ? ' <span class="tag">verified</span>' : ''}</p><span>${esc((c.span || fmt(c.date)).split(' · ')[0])}</span></div>
        ${c.did ? `<ul class="cols">${c.did.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : `<p class="sub">${esc(c.detail)}</p>`}
        ${c.certId ? `<p class="sub">Certificate ID ${esc(c.certId)}${c.verifyUrl ? ` · verify online at ${esc(host(c.verifyUrl).split('/')[0])}` : ''}</p>` : ''}
      </div>`).join('')}
    </section>

    <section><h2>Projects</h2>
      ${builds.map((p) => {
        const hl = ((p.caseStudy && p.caseStudy.highlights) || []).slice(0, 1);
        const link = (p.links && (p.links.repo || p.links.live)) || (p.demo && p.demo.link) || `${SITE}/#/project/${p.id}`;
        const nums = (outcomes[p.id] || []).map(([n, l]) => `${n} ${l}`).join(' · ');
        return `<div class="item">
          <div class="row"><p><b>${esc(p.title)}</b> · <span class="stack">${p.stack.slice(0, 5).map(esc).join(', ')}</span></p><a href="${esc(link)}">${esc(host(link))}</a></div>
          <p class="sub">${esc(p.summary.split(/(?<=\.)\s/)[0])}</p>
          <ul>${hl.map((h) => `<li>${esc(h)}</li>`).join('')}${nums ? `<li>${esc(nums)}</li>` : ''}</ul>
        </div>`;
    }).join('')}
    </section>

    <section class="two">
      <div><h2>Skills</h2>
        <ul class="skills">${(() => { const seen = new Set(); return capabilities.map((c) => { const t = c.tools.filter((x) => x !== 'Voice' && !seen.has(x)); t.forEach((x) => seen.add(x)); return `<li><b>${esc(c.title)}:</b> ${t.map(esc).join(', ')}</li>`; }).join(''); })()}</ul>
      </div>
      <div><h2>Certificates</h2>
        <ul class="skills">${others.map((c) => `<li>${esc(c.title)}, ${esc(c.issuer)}${c.date ? ` (${esc(fmt(c.date.slice(0, 7)))})` : ''}</li>`).join('')}</ul>
      </div>
    </section>
    <p class="cv-foot">Case studies, code links and credentials: ${host(SITE)}</p>`;
}

render();
const pr = document.getElementById('printCv');
if (pr) pr.addEventListener('click', () => window.print());
