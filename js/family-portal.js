// ── STUDENT AND PARENT PORTAL ──
// Both see one student's record. Parents with more than one child can switch between them.
const FAMILY_PAGES = ['my-dashboard','my-results','my-attendance','my-fees','my-announcements','my-messages'];
let family = null;
let messages = null; // messages from the school, e.g. fee reminders

async function loadFamilyPortal(studentId) {
 const [students, anns, msgs] = await Promise.all([api('/students'), api('/announcements'), api('/notifications')]);
 messages = listOf(msgs);
 showMessageCount();
 const child = listOf(students).find(s => s.id === studentId) || listOf(students)[0];
 if (!Array.isArray(students) || !Array.isArray(anns)) { family = {failed: true}; return showFamilyPage(currentPage); }
 if (!child) { family = {students, anns, unlinked: true}; return showFamilyPage(currentPage); }

 const [grades, days, fees] = await Promise.all(['grades','attendance','fees'].map(x => api(`/${x}?student_id=${child.id}`)));
 family = [grades, days, fees].every(Array.isArray) ? {students, anns, child, grades, days, fees} : {failed: true};
 showFamilyPage(currentPage);
}

function showFamilyPage(page) {
 if (!FAMILY_PAGES.includes(page)) return;
 if (page === 'my-messages') return showMessages();
 const el = document.getElementById(`${page}-body`), isParent = currentUser.role === 'parent';
 const first = String(currentUser.full_name || '').split(' ')[0];
 if (!family?.child) {
 setPageHead({title: page === 'my-dashboard' ? `Hello, ${first}` : PAGE_TITLES[page]});
 el.innerHTML = !family ? '<div class="loading">Loading…</div>'
 : family.failed ? couldNotLoad('loadFamilyPortal()')
 : panel('Your account is not linked yet', '', nothing(`Please ask the school office to link your account to ${isParent ? "your child's" : 'your'} student record.`))
 + panel('Announcements', '', announcementRows(family.anns));
 return;
 }
 const c = family.child, cls = c.class || 'No class yet';
 const head = page === 'my-dashboard'
 ? isParent ? {title: c.full_name, sub: `Your child, ${cls}`, person: c.full_name}
 : {title: `Hello, ${first}`, sub: [cls, family.grades[0]?.term].filter(Boolean).join(', ')}
 : {title: PAGE_TITLES[page], sub: page === 'my-announcements' ? 'From the school' : `${c.full_name}, ${cls}`};
 const switcher = isParent && family.students.length > 1
 ? `<select class="search-input" aria-label="Choose child" onchange="loadFamilyPortal(Number(this.value))">${family.students.map(s =>
 `<option value="${s.id}" ${s.id === c.id ? 'selected' : ''}>${safe(s.full_name)}</option>`).join('')}</select>` : '';
 const card = ['my-dashboard','my-results'].includes(page) ? '<button class="btn btn-primary" onclick="printFamilyReportCard()">Print report card</button>' : '';
 setPageHead({...head, actions: switcher + card});
 el.innerHTML = {
 'my-dashboard': familyDashboard, 'my-results': resultsPage, 'my-attendance': attendancePage,
 'my-fees': feesPage, 'my-announcements': () => panel('All announcements', '', announcementRows(family.anns))
 }[page](isParent);
}

const printFamilyReportCard = () => openReportCard(family.child.id, safe(family.child.full_name));

function resultRows(grades) {
 const tone = g => ({A:'green', B:''}[String(g || '')[0]] ?? 'amber');
 return `<ul class="rows">${[...grades].sort((a, b) => b.score - a.score).map(g => `
 <li class="go"><span class="tile ${tone(g.grade)}">${safe(g.grade || '—')}</span>
 <div><h3>${safe(g.subject)}</h3><span class="sub wrap">${safe(g.notes || '')}</span></div>
 ${g.score == null ? '' : `<div class="score"><span class="bar"><i style="width:${Math.min(Number(g.score), 100)}%"></i></span><span>${Math.round(g.score)}%</span></div>`}</li>`).join('')}</ul>`;
}

const missedRows = days => days.length ? `<ul class="rows days">${days.map(a =>
 `<li><div><h3>${showDay(a.date)}</h3><span class="sub">${showDay(a.date, {weekday:'long'})}</span></div>${reasonPill(a.reason)}</li>`).join('')}</ul>`
 : nothing('No days missed.');

function feePanel(f, title) {
 const due = Number(f.amount_due) || 0, paid = Number(f.amount_paid) || 0, left = Math.max(due - paid, 0);
 const when = f.due_date ? `Payment ${isoDay(f.due_date) < todayIso() ? 'was' : 'is'} due on ${showDay(f.due_date)}.` : 'Payment is due.';
 return panel(title, '', `<p class="sub">${left ? 'Still to pay for' : 'Fully paid for'} ${safe(f.term)}</p><div class="money">${dalasi(left || paid)}</div>
 <div class="bar"><i style="width:${Math.min(percent(paid, due), 100)}%"></i></div><p class="sub">${percent(paid, due)}% paid</p>
 <dl class="sum"><div><dt>${safe(f.term)} fees</dt><dd>${dalasi(due)}</dd></div><div><dt>Paid so far</dt><dd>${dalasi(paid)}</dd></div><div><dt>Left to pay</dt><dd>${dalasi(left)}</dd></div></dl>
 ${left ? `<p class="tip"><b>${when}</b><br>You can pay at the school office, Monday to Friday.</p>` : '<p class="tip done"><b>Thank you.</b> Nothing is left to pay.</p>'}`, 'pay');
}
const isOwing = f => Number(f.amount_paid) < Number(f.amount_due);

function familyDashboard(isParent) {
 const {child, days, fees, anns} = family, first = child.full_name.split(' ')[0];
 const grades = latestTerm(family.grades), scored = grades.filter(g => g.score != null);
 const best = [...scored].sort((a, b) => b.score - a.score)[0];
 const present = days.filter(d => d.status === 'present').length, missed = days.filter(d => d.status === 'absent');
 const owed = total(fees, f => Math.max(f.amount_due - f.amount_paid, 0));
 const ring = days.length ? attendanceRing(present, missed.length, 'Days present', 'Days absent') : nothing('No attendance recorded yet.');

 return statCards([
 {icon:'grades', tone:'blue', label:'Average score', value: scored.length ? Math.round(total(scored, g => g.score) / scored.length) + '%' : '—', sub: grades[0]?.term || 'no results yet'},
 {icon:'attendance', tone:'green', label:'Attendance', value: days.length ? percent(present, days.length) + '%' : '—', sub: `${present} of ${days.length} days`},
 {icon:'teachers', tone:'violet', label:'Best subject', value: best ? Math.round(best.score) + '%' : '—', sub: best?.subject || 'no results yet'},
 isParent ? {icon:'fees', tone:'amber', label:'Fees to pay', value: dalasi(owed), sub: `of ${dalasi(total(fees, f => f.amount_due))}`}
 : {icon:'book', tone:'amber', label:'Subjects', value: new Set(grades.map(g => g.subject)).size, sub: 'this term'},
 ]) + twoPanels(
 panel(isParent ? `${first}'s results` : 'My results', '', grades.length ? resultRows(grades) : nothing('No results yet.')),
 !isParent ? panel('My attendance', '', ring, 'today')
 // The oldest unpaid term first; otherwise the latest one
 : fees.length ? feePanel(fees.filter(isOwing).pop() || fees[0], 'School fees') : panel('School fees', '', nothing('No fee records yet.')))
 + twoPanels(
 panel('Announcements', link('View all', "showPage('my-announcements')"), announcementRows(anns.slice(0, 3))),
 panel(isParent ? `Days ${first} missed` : 'Days I missed', missed.length > 4 ? link('View all', "showPage('my-attendance')") : '', missedRows(missed.slice(0, 4))));
}

function resultsPage() {
 const terms = family.grades.filter((g, i, all) => all.findIndex(x => sameTerm(x, g)) === i);
 return terms.map(t => panel([t.term, t.academic_year].filter(Boolean).join(', ') || 'Results', '', resultRows(family.grades.filter(g => sameTerm(g, t))))).join('')
 || panel('Results', '', nothing('No results yet.'));
}

function attendancePage() {
 const present = family.days.filter(d => d.status === 'present').length, missed = family.days.filter(d => d.status === 'absent');
 return family.days.length
 ? twoPanels(panel('Days missed', '', missedRows(missed)), panel('Attendance so far', '', attendanceRing(present, missed.length, 'Days present', 'Days absent'), 'today'))
 : panel('Attendance', '', nothing('No attendance recorded yet.'));
}

const feesPage = () => family.fees.map(f => feePanel(f, [f.term, f.academic_year].filter(Boolean).join(', '))).join('')
 || panel('School fees', '', nothing('No fee records yet.'));

// ── MESSAGES FROM THE SCHOOL ──
const unread = () => listOf(messages).filter(m => !m.is_read).length;

function showMessageCount() {
 const n = unread();
 document.querySelectorAll('[data-page="my-messages"]').forEach(b => {
  b.querySelector('.nav-count')?.remove();
  if (n) b.insertAdjacentHTML('beforeend', `<b class="nav-count" aria-label="${n} unread">${n > 99 ? '99+' : n}</b>`);
 });
 document.getElementById('bn-more')?.classList.toggle('has-new', !!n && !!document.querySelector('.bn-more-item[data-page="my-messages"]'));
}

const messageRows = list => list.length ? `<ul class="news messages">${list.map(m => `
 <li class="${m.is_read ? '' : 'unread'}"><h3>${safe(m.title || 'Message from the school')}</h3><p>${safe(m.message)}</p>
 <span class="sub">${[m.sent_by_name && 'From ' + safe(m.sent_by_name), showDay(m.created_at)].filter(Boolean).join(', ')}</span></li>`).join('')}</ul>`
 : nothing('No messages yet. Reminders from the school will appear here.');

async function showMessages() {
 const el = document.getElementById('my-messages-body');
 setPageHead({title: PAGE_TITLES['my-messages'], sub: 'From the school'});
 if (messages === null) { el.innerHTML = '<div class="loading">Loading…</div>'; messages = listOf(await api('/notifications')); }
 if (currentPage !== 'my-messages') return;
 el.innerHTML = panel('Messages', '', messageRows(messages));
 // Opening the page counts as reading them
 const fresh = messages.filter(m => !m.is_read);
 fresh.forEach(m => { m.is_read = true; });
 showMessageCount();
 await Promise.all(fresh.map(m => api(`/notifications/${m.id}/read`, {method: 'PATCH'})));
}
