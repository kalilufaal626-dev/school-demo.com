// ── SHARED DASHBOARD PIECES (used by every role) ──
const safe = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const listOf = v => Array.isArray(v) ? v : [];
const total = (list, fn) => list.reduce((sum, x) => sum + (Number(fn(x)) || 0), 0);
const percent = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
const dalasi = n => 'D' + Math.round(n).toLocaleString('en-GB');
const initials = name => String(name || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const isoDay = d => String(d || '').slice(0, 10);
const showDay = (d, opts = {day:'numeric', month:'long'}) =>
 new Date(isoDay(d) + 'T12:00:00Z').toLocaleDateString('en-GB', {timeZone:'UTC', ...opts});
const LONG_DAY = {weekday:'long', day:'numeric', month:'long'};
const todayIso = () => new Date().toISOString().slice(0, 10);

// The newest term in a list of grades or fees (the API sends newest first)
const sameTerm = (a, b) => a.term === b.term && a.academic_year === b.academic_year;
const latestTerm = list => list.filter(x => sameTerm(x, list[0]));

const avatar = name => `<span class="av" aria-hidden="true">${safe(initials(name))}</span>`;
const link = (label, action) => `<button type="button" class="text-link" onclick="${action}">${label}</button>`;
const nothing = text => `<p class="nothing">${text}</p>`;

function statCards(cards) {
 return `<section class="stats" aria-label="Summary">${cards.map(c => `
 <div class="box stat">
 <span class="stat-ic ${c.tone}">${icon(c.icon)}</span>
 <span class="l">${safe(c.label)}</span><b>${safe(c.value)}</b><span class="sub">${safe(c.sub)}</span>
 </div>`).join('')}</section>`;
}

const panel = (title, more, body, cls = '') =>
 `<section class="box panel ${cls}"><div class="hd"><h2>${safe(title)}</h2>${more || ''}</div>${body}</section>`;
const twoPanels = (wide, narrow) => `<div class="two">${wide}${narrow}</div>`;

function attendanceRing(present, absent, presentLabel, absentLabel) {
 const length = 2 * Math.PI * 84, all = present + absent;
 return `<div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true">
 <circle cx="100" cy="100" r="84" fill="none" stroke="#f3cfc9" stroke-width="18"/>
 <circle cx="100" cy="100" r="84" fill="none" stroke="#0e9f6e" stroke-width="18" stroke-dasharray="${length * present / all} ${length}" transform="rotate(-90 100 100)"/>
 </svg><div><b>${percent(present, all)}%</b><span class="sub">in school</span></div></div>
 <div class="pa"><div><b>${present}</b>${presentLabel}</div><div><b>${absent}</b>${absentLabel}</div></div>`;
}

const reasonPill = reason => `<span class="pill ${reason ? '' : 'no'}">${safe(reason || 'No reason given')}</span>`;
const absentRows = list => `<ul class="rows people">${list.map(a =>
 `<li>${avatar(a.full_name)}<div><h3>${safe(a.full_name)}</h3><span class="sub">${safe(a.class || 'No class')}</span></div>${reasonPill(a.reason)}</li>`).join('')}</ul>`;

const announcementRows = list => list.length ? `<ul class="news">${list.map(a =>
 `<li><h3>${safe(a.title || 'Announcement')}</h3><p>${safe(a.message)}</p><span class="sub">${showDay(a.created_at)}</span></li>`).join('')}</ul>`
 : nothing('No announcements yet.');

const couldNotLoad = retry => `<section class="box panel">${nothing('This page could not be loaded. Check your connection.')}
 <button type="button" class="btn btn-primary" onclick="${retry}">Try again</button></section>`;

// The title, line of text and buttons at the top of every page
function setPageHead({title, sub, person, actions = ''}) {
 document.getElementById('page-title').textContent = title;
 document.getElementById('today-date').textContent = sub || showDay(todayIso(), LONG_DAY);
 document.getElementById('page-person').innerHTML = person ? avatar(person) : '';
 document.getElementById('page-actions').innerHTML = actions;
}
