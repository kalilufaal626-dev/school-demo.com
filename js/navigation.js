// ── MENUS ──
const PAGE_TITLES = {
 dashboard:'Dashboard', attendance:'Attendance', students:'Students',
 grades:'Grades', teachers:'Teachers', fees:'Fees',
 accounts:'Portal accounts', announcements:'Announcements', audit:'Audit log',
 'my-dashboard':'My dashboard', 'my-results':'Results', 'my-attendance':'Attendance',
 'my-fees':'Fees', 'my-announcements':'Announcements', 'my-messages':'Messages', notifications:'Notifications'
};
const PAGE_ICONS = {'my-dashboard':'dashboard', 'my-results':'grades', 'my-attendance':'attendance', 'my-fees':'fees', 'my-announcements':'announcements', 'my-messages':'messages'};
const pageIcon = page => icon(PAGE_ICONS[page] || page);

const ADMIN_PAGES = ['dashboard','attendance','students','grades','teachers','fees','accounts','announcements','audit'];
const NAV = {
 admin: ADMIN_PAGES,
 principal: ADMIN_PAGES,
 teacher: ['dashboard','attendance','students','grades'],
 student: ['my-dashboard','my-results','my-attendance','my-announcements','my-messages'],
 parent: ['my-dashboard','my-results','my-attendance','my-fees','my-announcements','my-messages'],
};
const pagesFor = role => NAV[role] || NAV.teacher;

function buildSidebar(role) {
 document.getElementById('sb-nav').innerHTML = pagesFor(role).map(page =>
 `<button type="button" class="nav-item" data-page="${page}" onclick="showPage('${page}')">${pageIcon(page)}<span>${PAGE_TITLES[page]}</span></button>`
 ).join('');
}

// ── SHOW APP ──
function showApp() {
 hideAllAuth();
 document.getElementById('app').style.display = 'block';

 const name = currentUser.full_name || 'User';
 const role = String(currentUser.role || 'teacher').toLowerCase();
 currentUser.role = role;

 document.getElementById('sb-name').textContent = name;
 document.getElementById('sb-role').textContent = role.charAt(0).toUpperCase()+role.slice(1);
 document.getElementById('sb-avatar').textContent = initials(name);
 document.getElementById('mb-avatar').textContent = initials(name);

 buildSidebar(role);
 buildBottomNav(role);
 showPage(pagesFor(role)[0]);
 family = null; messages = null; // never show the previous person's data
 if (['student','parent'].includes(role)) loadFamilyPortal();
}

// ── NAVIGATION ──
let currentPage = '';

function showPage(page) {
 if (page !== 'notifications' && !pagesFor(currentUser?.role).includes(page)) {
 toast('You do not have permission to view this page','e'); return;
 }
 currentPage = page;

 document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === `page-${page}`));
 document.querySelectorAll('.nav-item').forEach(n => {
 const on = n.dataset.page === page;
 n.classList.toggle('active', on);
 if (on) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current');
 });
 setPageHead({title: PAGE_TITLES[page] || page});

 closeSidebar();
 updateBottomNav(page);
 window.scrollTo(0, 0);

 if (page==='dashboard') loadDashboard();
 if (page==='attendance') loadAttendance();
 if (page==='teachers') loadTeachers();
 if (page==='fees') loadFees();
 if (page==='accounts') loadAccounts();
 if (page==='announcements') loadAnnouncements();
 if (page==='grades') populateStudentSelects();
 if (page==='audit') loadAuditLogs();
 if (page==='notifications') loadNotifications();
 showFamilyPage(page);
}
