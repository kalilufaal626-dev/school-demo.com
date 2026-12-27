// ── AUDIT LOG ──
function auditActionBadge(action) {
 const map = {
 create: 'badge-green', update: 'badge-blue', delete: 'badge-red',
 send: 'badge-purple', view: 'badge-gray', login: 'badge-yellow'
 };
 const cls = map[action] || 'badge-gray';
 const label = action ? action.charAt(0).toUpperCase()+action.slice(1) : '—';
 return `<span class="badge ${cls}">${label}</span>`;
}

function auditEntityLabel(entity) {
 const map = {
 grade:'Grade', attendance:'Attendance', announcement:'Announcement',
 student:'Student', teacher:'Teacher', fee:'Fee',
 student_account:'Portal Account', teacher_class:'Teacher Class',
 report_card:'Report Card'
 };
 return map[entity] || entity || '—';
}

async function loadAuditLogs() {
 const entity = document.getElementById('audit-entity-filter')?.value;
 const action = document.getElementById('audit-action-filter')?.value;
 let url = '/audit-logs?limit=100';
 if (entity) url += `&entity=${encodeURIComponent(entity)}`;
 if (action) url += `&action=${encodeURIComponent(action)}`;

 const data = await api(url);
 const tbody = document.getElementById('audit-tbody');
 const cards = document.getElementById('audit-cards');

 if (!data || !data.length) {
 const empty = `<div class="empty"><h3>No activity yet</h3><p>Changes to grades, attendance, fees, and announcements will show up here</p></div>`;
 if (tbody) tbody.innerHTML = `<tr><td colspan="5">${empty}</td></tr>`;
 if (cards) cards.innerHTML = empty;
 return;
 }

 if (tbody) tbody.innerHTML = data.map(a => `
 <tr>
 <td style="white-space:nowrap;font-size:12px;color:var(--text-2);">${new Date(a.created_at).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</td>
 <td><strong>${a.actor_name || 'System'}</strong><br><span style="font-size:11px;color:var(--text-2);">${a.actor_role || ''}</span></td>
 <td>${auditActionBadge(a.action)}</td>
 <td><span class="badge badge-gray">${auditEntityLabel(a.entity)}</span>${a.entity_id ? ` #${a.entity_id}` : ''}</td>
 <td style="font-size:12px;color:var(--text-2);">${a.description || '—'}</td>
 </tr>`).join('');

 if (cards) cards.innerHTML = data.map(a => `
 <div class="m-card">
 <div class="m-card-row">
 <span style="font-size:13px;font-weight:700;">${a.actor_name || 'System'}</span>
 ${auditActionBadge(a.action)}
 </div>
 <div class="m-card-row">
 <span class="m-card-label">Record</span>
 <span class="m-card-val">${auditEntityLabel(a.entity)}${a.entity_id ? ' #'+a.entity_id : ''}</span>
 </div>
 <div class="m-card-row">
 <span class="m-card-label">When</span>
 <span class="m-card-val">${new Date(a.created_at).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span>
 </div>
 <div style="font-size:12px;color:var(--text-2);margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">${a.description || '—'}</div>
 </div>`).join('');
}

