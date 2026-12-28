// ── MOBILE SIDEBAR ──
function toggleSidebar() {
 const sb = document.querySelector('.sidebar');
 const overlay = document.getElementById('sidebar-overlay');
 sb.classList.toggle('open');
 overlay.classList.toggle('open');
 document.body.classList.toggle('no-scroll', sb.classList.contains('open'));
}
function closeSidebar() {
 document.querySelector('.sidebar')?.classList.remove('open');
 document.getElementById('sidebar-overlay')?.classList.remove('open');
 document.body.classList.remove('no-scroll');
}

// ── BOTTOM NAV ──
const SHORT_TITLES = {dashboard:'Home', 'my-dashboard':'Home', 'my-announcements':'News', 'my-messages':'Messages'};
const ADMIN_TABS = ['dashboard','attendance','students','fees'];

function buildBottomNav(role) {
 const pages = pagesFor(role);
 document.getElementById('bottom-nav').classList.add('on');
 // When there are more pages than fit, the rest go under "More"
 const tabs = pages.length <= 5 ? pages : ADMIN_TABS.every(p => pages.includes(p)) ? ADMIN_TABS : pages.slice(0, 4);
 const more = pages.filter(p => !tabs.includes(p));
 document.getElementById('bottom-nav-inner').innerHTML = tabs.map(page =>
 `<button type="button" class="bn-item" data-page="${page}" onclick="showPage('${page}')">${pageIcon(page)}${SHORT_TITLES[page] || PAGE_TITLES[page]}</button>`
 ).join('') + (more.length ? `
 <button type="button" class="bn-item" id="bn-more" aria-expanded="false" onclick="toggleMoreMenu(event)">${icon('more')}More</button>
 <div class="bn-more-menu" id="bn-more-menu">${more.map(page =>
 `<button type="button" class="bn-more-item" data-page="${page}" onclick="showPage('${page}')">${pageIcon(page)}${PAGE_TITLES[page]}</button>`).join('')}</div>` : '');
}

function setMoreMenu(open) {
 document.getElementById('bn-more-menu')?.classList.toggle('open', open);
 document.getElementById('bn-more')?.setAttribute('aria-expanded', open);
}
function toggleMoreMenu(e) {
 e.stopPropagation();
 setMoreMenu(!document.getElementById('bn-more-menu').classList.contains('open'));
}
document.addEventListener('click', () => setMoreMenu(false));

function updateBottomNav(page) {
 let inMore = false;
 document.querySelectorAll('.bn-item, .bn-more-item').forEach(b => {
 const on = b.dataset.page === page;
 b.classList.toggle('active', on);
 if (on && b.classList.contains('bn-more-item')) inMore = true;
 });
 document.getElementById('bn-more')?.classList.toggle('active', inMore);
}
