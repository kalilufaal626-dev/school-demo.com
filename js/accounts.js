// ── PORTAL ACCOUNTS ──
async function loadAccounts() {
 const [data, studs] = await Promise.all([api('/student-accounts'), api('/students')]);
 if(studs) allStudents = studs;
 const tbody=document.getElementById('accounts-tbody');
 const cards=document.getElementById('accounts-cards');
 if(!data||!data.length){
 const empty='<div class="empty"><h3>No portal accounts yet</h3><p>Student and parent accounts will appear here</p></div>';
 if(tbody) tbody.innerHTML='<tr><td colspan="7" class="loading">No portal accounts yet.</td></tr>';
 if(cards) cards.innerHTML=empty;
 return;
 }

 const unlinked = data.filter(a=>!a.linked_student).length;
 const banner = document.getElementById('accounts-unlinked-banner');
 if(banner) banner.style.display = unlinked ? 'flex' : 'none';

 if(tbody) tbody.innerHTML=data.map(a=>`
 <tr>
 <td><strong>${a.full_name}</strong></td>
 <td style="font-size:12px;color:var(--text-2);">${a.email}</td>
 <td><span class="badge ${a.role==='student'?'badge-blue':'badge-purple'}">${a.role}</span></td>
 <td>${a.grade||'—'}</td>
 <td>${a.class||'—'}</td>
 <td>
 ${a.linked_student
 ? `<span class="badge badge-green"> ${a.linked_student}</span>`
 : `<button class="btn btn-warning btn-sm" onclick="openLinkModal(${a.id},'${esc(a.full_name)}','${a.role}')">Link</button>`
 }
 </td>
 <td><button class="btn btn-danger btn-sm" onclick="deleteAccount(${a.id},'${esc(a.full_name)}')">Remove</button></td>
 </tr>`).join('');

 if(cards) cards.innerHTML=data.map(a=>`
 <div class="m-card">
 <div class="m-card-row">
 <span style="font-size:15px;font-weight:800;">${a.full_name}</span>
 <span class="badge ${a.role==='student'?'badge-blue':'badge-purple'}">${a.role}</span>
 </div>
 <div class="m-card-row"><span class="m-card-label">Email</span><span class="m-card-val">${a.email||'—'}</span></div>
 <div class="m-card-row"><span class="m-card-label">Grade</span><span class="m-card-val">${a.grade||'—'}</span></div>
 <div class="m-card-row"><span class="m-card-label">Class</span><span class="m-card-val">${a.class||'—'}</span></div>
 <div class="m-card-row"><span class="m-card-label">Linked</span><span class="m-card-val">${
 a.linked_student
 ? `<span class="badge badge-green">${a.linked_student}</span>`
 : `<button class="btn btn-warning btn-sm" onclick="openLinkModal(${a.id},'${esc(a.full_name)}','${a.role}')">Link</button>`
 }</span></div>
 <div class="m-card-actions">
 <button class="btn btn-danger btn-sm" onclick="deleteAccount(${a.id},'${esc(a.full_name)}')">Remove</button>
 </div>
 </div>`).join('');
}

let linkingAccountId = null;
function openLinkModal(accountId, accountName, role) {
 linkingAccountId = accountId;
 document.getElementById('link-modal-title').textContent = `Link "${accountName}" to a student`;
 document.getElementById('link-modal-hint').textContent =
 role === 'parent'
 ? 'Select the student who is this parent\'s child.'
 : 'Select the student record that matches this account.';
 const sel = document.getElementById('link-student-sel');
 sel.innerHTML = '<option value="">Select student…</option>' +
 allStudents.map(s=>`<option value="${s.id}">${s.full_name} (${s.class||'—'})</option>`).join('');
 openModal('m-link-account');
}

async function linkAccount() {
 const sid = document.getElementById('link-student-sel').value;
 if(!sid){toast('Please select a student','e');return;}
 const r = await api(`/student-accounts/${linkingAccountId}`,{
 method:'PATCH', body:JSON.stringify({student_id:parseInt(sid)})
 });
 if(r?.error){toast(r.error,'e');return;}
 closeModal('m-link-account');
 await loadAccounts();
 toast('Account linked successfully!','s');
}

async function deleteAccount(id,name) {
 if(!confirm(`Remove account for ${name}?`)) return;
 await api(`/student-accounts/${id}`,{method:'DELETE'});
 loadAccounts(); toast(`${name}'s account removed.`,'s');
}

