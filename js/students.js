// ── STUDENTS ──
async function loadStudents() {
 const data = await api('/students');
 studentsLoaded = Array.isArray(data);
 if (!studentsLoaded) return;
 allStudents = data;

 const banner = document.getElementById('teacher-no-class-banner');
 if (banner) banner.style.display = (data.length===0 && currentUser.role==='teacher') ? 'block' : 'none';

 renderStudents(allStudents);
 populateStudentSelects();
}

function renderStudents(list) {
 const tbody = document.getElementById('students-tbody');
 const cards = document.getElementById('students-cards');
 const empty = `<div class="empty"><h3>No students</h3><p>Add your first student to get started</p></div>`;

 if (!list.length) {
 if(tbody) tbody.innerHTML = `<tr><td colspan="6">${empty}</td></tr>`;
 if(cards) cards.innerHTML = empty;
 return;
 }

 if(tbody) tbody.innerHTML = list.map(s=>`
 <tr>
 <td><strong>${s.full_name}</strong></td>
 <td><span class="badge badge-blue">${s.class||'—'}</span></td>
 <td>${s.parent_name||'—'}</td>
 <td>${s.parent_phone||'—'}</td>
 <td><span class="badge ${s.status==='active'||!s.status?'badge-green':'badge-gray'}">${s.status||'active'}</span></td>
 <td>
 <div class="flex gap-2">
 <button class="btn btn-secondary btn-sm" onclick="viewNotes(${s.id},'${esc(s.full_name)}')">Notes</button>
 <button class="btn btn-secondary btn-sm" onclick="openReportCard(${s.id},'${esc(s.full_name)}')">Report Card</button>
 </div>
 </td>
 </tr>`).join('');

 if(cards) cards.innerHTML = list.map(s=>`
 <div class="m-card">
 <div class="m-card-row">
 <span style="font-size:15px;font-weight:700;">${s.full_name}</span>
 <span class="badge ${s.status==='active'||!s.status?'badge-green':'badge-gray'}">${s.status||'active'}</span>
 </div>
 <div class="m-card-row">
 <span class="m-card-label">Class</span>
 <span class="m-card-val"><span class="badge badge-blue">${s.class||'—'}</span></span>
 </div>
 <div class="m-card-row">
 <span class="m-card-label">Parent</span>
 <span class="m-card-val">${s.parent_name||'—'}</span>
 </div>
 <div class="m-card-row">
 <span class="m-card-label">Phone</span>
 <span class="m-card-val">${s.parent_phone?`<a href="tel:${s.parent_phone}" style="color:var(--primary);">${s.parent_phone}</a>`:'—'}</span>
 </div>
 <div class="m-card-actions">
 <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="viewNotes(${s.id},'${esc(s.full_name)}')">Notes</button>
 <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="openReportCard(${s.id},'${esc(s.full_name)}')">Report Card</button>
 </div>
 </div>`).join('');
}

function filterStudents() {
 const q = document.getElementById('stu-search').value.toLowerCase();
 renderStudents(allStudents.filter(s=>s.full_name.toLowerCase().includes(q)||
 (s.class||'').toLowerCase().includes(q)||
 (s.parent_name||'').toLowerCase().includes(q)
 ));
}

async function addStudent() {
 const body = {
 full_name: document.getElementById('ms-name').value.trim(),
 class: document.getElementById('ms-class').value.trim(),
 gender: document.getElementById('ms-gender').value,
 date_of_birth:document.getElementById('ms-dob').value||null,
 parent_name: document.getElementById('ms-pname').value.trim(),
 parent_phone: document.getElementById('ms-pphone').value.trim(),
 parent_email: document.getElementById('ms-pemail').value.trim(),
 };
 if (!body.full_name) { toast('Please enter student name','e'); return; }
 const r = await api('/students',{method:'POST',body:JSON.stringify(body)});
 if (r?.error) { toast(r.error,'e'); return; }
 closeModal('m-add-student');
 ['ms-name','ms-class','ms-pname','ms-pphone','ms-pemail'].forEach(id=>document.getElementById(id).value='');
 await loadStudents();
 toast('Student added!','s');
}

function populateStudentSelects() {
 ['mg-stu','mf-stu'].forEach(id=>{
 const el = document.getElementById(id);
 if(el) el.innerHTML = '<option value="">Select student…</option>'+
 allStudents.map(s=>`<option value="${s.id}">${s.full_name} (${s.class||'—'})</option>`).join('');
 });
 const gs = document.getElementById('grades-stu-sel');
 if(gs) gs.innerHTML = '<option value="">Select a student…</option>'+
 allStudents.map(s=>`<option value="${s.id}">${s.full_name} (${s.class||'—'})</option>`).join('');
}

