// ── PRINCIPAL AND TEACHER DASHBOARDS ──
async function loadDashboard() {
 const isAdmin = ['admin','principal'].includes(currentUser.role);
 setPageHead({
 title: isAdmin ? 'Dashboard' : 'My classroom',
 actions: `<button class="btn btn-secondary" onclick="showPage('${isAdmin ? 'announcements' : 'grades'}')">${isAdmin ? 'Post announcement' : 'Enter grades'}</button>
 <button class="btn btn-primary" onclick="showPage('attendance')">Take attendance</button>`
 });
 const el = document.getElementById('dash-body');
 if (!el.innerHTML) el.innerHTML = '<div class="loading">Loading…</div>';

 const [, register, ...rest] = await Promise.all([
 studentsLoaded ? null : loadStudents(),
 latestRegister(),
 ...(isAdmin ? ['/teachers','/fees','/announcements'] : ['/grades']).map(p => api(p))
 ]);
 if (!studentsLoaded || !register || !rest.every(Array.isArray)) { el.innerHTML = couldNotLoad('loadDashboard()'); return; }
 el.innerHTML = isAdmin ? principalDashboard(register, ...rest) : teacherDashboard(register, ...rest);
}

// Today's attendance, or the most recent school day in the past week
async function latestRegister() {
 const d = new Date();
 for (let i = 0; i < 8; i++, d.setUTCDate(d.getUTCDate() - 1)) {
 const date = d.toISOString().slice(0, 10);
 const rows = await api(`/attendance?date=${date}`);
 if (!Array.isArray(rows)) return null;
 if (rows.length) return {
 date, isToday: i === 0, rows,
 present: rows.filter(a => a.status === 'present').length,
 absent: rows.filter(a => a.status === 'absent')
 };
 }
 return {rows: [], present: 0, absent: []};
}

function openRegister(date) {
 document.getElementById('att-date').value = date;
 showPage('attendance');
}

function presentCard(r) {
 if (!r.rows.length) return {icon:'attendance', tone:'green', label:'Present today', value:'—', sub:'not taken yet'};
 return {icon:'attendance', tone:'green', label: r.isToday ? 'Present today' : `Present, ${showDay(r.date, {day:'numeric', month:'short'})}`,
 value: r.present, sub: `${r.absent.length} absent`};
}

function attendancePanel(r) {
 if (!r.rows.length) return panel("Today's attendance", '', nothing('Attendance has not been taken this week.'));
 return panel(r.isToday ? "Today's attendance" : 'Latest attendance', r.isToday ? '' : `<span class="sub">${showDay(r.date)}</span>`,
 attendanceRing(r.present, r.absent.length, 'Present', 'Absent'), 'today');
}

function absentPanel(r) {
 const more = r.absent.length > 5 ? link(`View all ${r.absent.length}`, `openRegister('${r.date}')`) : '';
 return panel(r.rows.length && !r.isToday ? `Absent on ${showDay(r.date)}` : 'Absent today', more,
 r.absent.length ? absentRows(r.absent.slice(0, 5))
 : nothing(r.rows.length ? 'Everyone was in school.' : 'Attendance has not been taken yet.'));
}

function principalDashboard(register, staff, allFees, anns) {
 const teachers = staff.filter(t => !['admin','principal'].includes(t.role));
 const classes = new Set(allStudents.map(s => s.class).filter(Boolean));
 const fees = latestTerm(allFees), term = fees[0]?.term || '';
 const due = total(fees, f => f.amount_due), paid = total(fees, f => f.amount_paid);
 const owing = fees.filter(f => Number(f.amount_paid) < Number(f.amount_due)).length;

 // Fees by grade: "Grade 10 Science 1" counts towards "Grade 10"
 const gradeOf = {}, byGrade = {};
 allStudents.forEach(s => { gradeOf[s.id] = (/^\D*\d+/.exec(s.class || '') || [s.class || 'No class'])[0]; });
 fees.forEach(f => {
 const g = byGrade[gradeOf[f.student_id] || 'No class'] ||= {due: 0, paid: 0};
 g.due += Number(f.amount_due) || 0; g.paid += Number(f.amount_paid) || 0;
 });
 const feeRows = Object.keys(byGrade).sort((a, b) => a.localeCompare(b, 'en', {numeric: true})).map(name => {
 const p = percent(byGrade[name].paid, byGrade[name].due);
 return `<div class="fee-row"><span>${safe(name)}</span><span class="bar"><i style="width:${Math.min(p, 100)}%"></i></span><b>${p}%</b></div>`;
 }).join('');

 return statCards([
 {icon:'students', tone:'blue', label:'Students', value: allStudents.length, sub: `in ${classes.size} classes`},
 presentCard(register),
 {icon:'fees', tone:'amber', label:'Fees collected', value: dalasi(paid), sub: `of ${dalasi(due)}`},
 {icon:'teachers', tone:'violet', label:'Teachers', value: teachers.length, sub: 'on staff'},
 ]) + twoPanels(absentPanel(register), attendancePanel(register))
 + twoPanels(
 panel(`${term} fees collected`.trim().replace(/^f/, 'F'), link('View fees', "showPage('fees')"), fees.length
 ? `<p class="sub owed">${owing ? `${dalasi(due - paid)} is still owed by ${owing} student${owing === 1 ? '' : 's'}` : 'All fees are paid'}</p>${feeRows}`
 : nothing('No fee records yet.')),
 panel('Announcements', link('View all', "showPage('announcements')"), announcementRows(anns.slice(0, 2))));
}

function teacherDashboard(register, allGrades) {
 const grades = latestTerm(allGrades).filter(g => g.score != null);
 const subjects = [...new Set(grades.map(g => g.subject))];
 const subject = subjects.length === 1 ? (subjects[0] === 'Mathematics' ? 'Maths' : subjects[0]) : '';
 const averageName = subject ? `${subject} average` : 'Average score';
 const average = list => list.length ? Math.round(total(list, g => g.score) / list.length) : null;
 const classes = [...new Set(allStudents.map(s => s.class).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en', {numeric: true}));
 if (subject) document.getElementById('sb-role').textContent = `${subject} teacher`;

 const classRows = classes.map(name => {
 const size = allStudents.filter(s => s.class === name).length;
 const here = register.rows.filter(a => a.class === name && a.status === 'present').length;
 const avg = average(grades.filter(g => g.class === name));
 const seen = register.rows.length ? `, ${here} present ${register.isToday ? 'today' : 'on ' + showDay(register.date, {day:'numeric', month:'short'})}` : '';
 return `<li class="go"><span class="tile">${safe((/\d+/.exec(name) || [initials(name)])[0])}</span>
 <div><h3>${safe(name)}</h3><span class="sub wrap">${size} students${seen}</span></div>
 ${avg == null ? '<span class="sub">No grades yet</span>' : `<div class="score"><span class="bar"><i style="width:${avg}%"></i></span><span>${avg}%</span><span class="sub cap">${safe(averageName)}</span></div>`}</li>`;
 }).join('');
 const lowest = [...grades].sort((a, b) => a.score - b.score).slice(0, 4);

 return statCards([
 {icon:'students', tone:'blue', label:'My students', value: allStudents.length, sub: `in ${classes.length} class${classes.length === 1 ? '' : 'es'}`},
 presentCard(register),
 {icon:'grades', tone:'violet', label: averageName, value: grades.length ? average(grades) + '%' : '—', sub: grades[0]?.term || 'no grades yet'},
 {icon:'book', tone:'amber', label:'Grades entered', value: new Set(grades.map(g => g.student_id)).size, sub: `of ${allStudents.length} students`},
 ]) + twoPanels(
 panel('My classes', '', classRows ? `<ul class="rows classes">${classRows}</ul>`
 : nothing('No class is set for your account yet. Please ask the school office.')),
 attendancePanel(register))
 + twoPanels(absentPanel(register),
 panel(subject ? `Lowest ${subject.toLowerCase()} scores` : 'Lowest scores', link('View grades', "showPage('grades')"), lowest.length
 ? `<ul class="rows">${lowest.map(g => `<li>${avatar(g.full_name)}<div><h3>${safe(g.full_name)}</h3><span class="sub">${safe(subject ? g.class : `${g.subject}, ${g.class}`)}</span></div><span class="pill amber">${Math.round(g.score)}%</span></li>`).join('')}</ul>`
 : nothing('No grades entered yet.')));
}
