// ── TEACHERS ──
async function loadTeachers() {
 const data = await api('/teachers');
 if (!data) return;
 const withClasses = await Promise.all(data.map(async t => {
 const classes = await api(`/teachers/${t.id}/classes`);
 return { ...t, classes: (classes||[]).map(c=>c.class_name) };
 }));
 allTeachers = withClasses;
 renderTeachers(allTeachers);
}

function renderTeachers(list) {
 const tbody = document.getElementById('teachers-tbody');
 const cards = document.getElementById('teachers-cards');
 if (!list||!list.length) {
 const empty = '<div class="empty"><h3>No teachers found</h3><p>Add a teacher to get started</p></div>';
 if(tbody) tbody.innerHTML='<tr><td colspan="5" class="loading">No teachers found</td></tr>';
 if(cards) cards.innerHTML=empty;
 return;
 }

 const missing = list.filter(t =>t.role==='teacher' && (!t.classes||!t.classes.length) && !t.class);
 const alert = document.getElementById('teacher-no-class-alert');
 if (alert) alert.style.display = missing.length ? 'flex' : 'none';

 const rows = list.map(t => {
 const classes = t.classes?.length ? t.classes : (t.class ? [t.class] : []);
 const classTags = classes.length
 ? classes.map(c=>`
 <span style="display:inline-flex;align-items:center;gap:3px;background:var(--primary-light);
 color:var(--primary);padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;margin:2px;">
 ${c}
 <button onclick="removeTeacherClass(${t.id},'${esc(c)}')"
 style="background:none;border:none;cursor:pointer;color:var(--danger);font-size:13px;line-height:1;"></button>
 </span>`).join('')
 : `<span style="color:var(--danger);font-weight:700;font-size:12px;">Not set</span>`;
 return `<tr>
 <td><strong>${t.full_name}</strong></td>
 <td style="color:var(--text-2);font-size:12px;">${t.email}</td>
 <td>
 <div style="display:flex;flex-wrap:wrap;gap:3px;align-items:center;">
 ${classTags}
 <button onclick="addClassModal(${t.id},'${esc(t.full_name)}')"
 style="background:var(--success-light);color:var(--success);border:none;border-radius:6px;
 padding:3px 8px;font-size:11px;font-weight:700;cursor:pointer;margin:2px;">+ Add</button>
 </div>
 </td>
 <td><span class="badge ${['admin','principal'].includes(t.role)?'badge-blue':'badge-gray'}">${t.role}</span></td>
 <td><button class="btn btn-danger btn-sm" onclick="deleteTeacher(${t.id},'${esc(t.full_name)}')">Remove</button></td>
 </tr>`;
 });
 if(tbody) tbody.innerHTML = rows.join('');

 if(cards) cards.innerHTML = list.map(t => {
 const classes = t.classes?.length ? t.classes : (t.class ? [t.class] : []);
 const classTags = classes.length
 ? classes.map(c=>`
 <span style="display:inline-flex;align-items:center;gap:3px;background:var(--primary-light);
 color:var(--primary);padding:4px 8px;border-radius:8px;font-size:11px;font-weight:700;margin:2px;">
 ${c}
 <button onclick="removeTeacherClass(${t.id},'${esc(c)}')"
 style="background:none;border:none;cursor:pointer;color:var(--danger);font-size:13px;line-height:1;min-height:24px;padding:0 2px;"></button>
 </span>`).join('')
 : `<span style="color:var(--danger);font-weight:700;font-size:12px;">Not set</span>`;
 return `
 <div class="m-card">
 <div class="m-card-row">
 <span style="font-size:15px;font-weight:800;">${t.full_name}</span>
 <span class="badge ${['admin','principal'].includes(t.role)?'badge-blue':'badge-gray'}">${t.role}</span>
 </div>
 <div class="m-card-row"><span class="m-card-label">Email</span><span class="m-card-val">${t.email||'—'}</span></div>
 <div style="margin-top:10px;">
 <div class="m-card-label" style="margin-bottom:6px;">Classes</div>
 <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
 ${classTags}
 <button onclick="addClassModal(${t.id},'${esc(t.full_name)}')"
 style="background:var(--success-light);color:var(--success);border:none;border-radius:8px;
 min-height:32px;padding:4px 10px;font-size:11px;font-weight:800;cursor:pointer;margin:2px;">+ Add</button>
 </div>
 </div>
 <div class="m-card-actions">
 <button class="btn btn-danger btn-sm" onclick="deleteTeacher(${t.id},'${esc(t.full_name)}')">Remove</button>
 </div>
 </div>`;
 }).join('');
}

function filterTeachers() {
 const q = document.getElementById('tch-search').value.toLowerCase();
 renderTeachers(allTeachers.filter(t =>t.full_name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) ||
 (t.classes||[]).join(' ').toLowerCase().includes(q)
 ));
}

let addClassTeacherId = null;
function addClassModal(teacherId, teacherName) {
 addClassTeacherId = teacherId;
 document.getElementById('add-class-modal-title').textContent = `Add Class — ${teacherName}`;
 document.getElementById('add-class-grade').value = '';
 document.getElementById('add-class-stream').value = '';
 document.getElementById('add-class-num').value = '1';
 document.getElementById('add-class-preview').value = '';
 document.getElementById('add-class-stream-num').style.display = 'none';
 openModal('m-add-teacher-class');
}

function updateAddClassPreview() {
 const g = document.getElementById('add-class-grade').value;
 const s = document.getElementById('add-class-stream').value;
 const n = document.getElementById('add-class-num').value;
 document.getElementById('add-class-stream-num').style.display = s ? 'block' : 'none';
 let cls = g ? `Grade ${g}` : '';
 if (s) cls += ` ${s} ${n}`;
 document.getElementById('add-class-preview').value = cls;
}

async function saveTeacherClass() {
 const cls = document.getElementById('add-class-preview').value.trim();
 if (!cls) { toast('Please select a grade first', 'e'); return; }
 const r = await api(`/teachers/${addClassTeacherId}/classes`, {
 method: 'POST', body: JSON.stringify({ class_name: cls })
 });
 if (r?.error) { toast(r.error, 'e'); return; }
 closeModal('m-add-teacher-class');
 await loadTeachers();
 toast(`Class "${cls}" added!`, 's');
}

async function removeTeacherClass(teacherId, className) {
 if (!confirm(`Remove "${className}" from this teacher?`)) return;
 await api(`/teachers/${teacherId}/classes/${encodeURIComponent(className)}`, { method: 'DELETE' });
 await loadTeachers();
 toast('Class removed', 's');
}

async function addTeacher() {
 const body={
 full_name:document.getElementById('mt-name').value.trim(),
 email:document.getElementById('mt-email').value.trim(),
 password:document.getElementById('mt-pass').value,
 class:document.getElementById('mt-class').value.trim(),
 role:document.getElementById('mt-role').value,
 };
 if(!body.full_name||!body.email||!body.password){toast('Fill all required fields','e');return;}
 const r=await api('/teachers',{method:'POST',body:JSON.stringify(body)});
 if(r?.error){toast(r.error,'e');return;}
 closeModal('m-add-teacher');
 ['mt-name','mt-email','mt-pass','mt-class'].forEach(id=>document.getElementById(id).value='');
 await loadTeachers(); await loadDashboard();
 toast('Teacher added!','s');
}

async function deleteTeacher(id,name) {
 if(!confirm(`Remove ${name}? This cannot be undone.`)) return;
 await api(`/teachers/${id}`,{method:'DELETE'});
 await loadTeachers(); await loadDashboard();
 toast(`${name} removed.`,'s');
}

