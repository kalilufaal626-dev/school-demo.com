// ── ATTENDANCE ──
async function loadAttendance() {
 const date = document.getElementById('att-date').value;
 if(!date) return;
 const [studs,existing] = await Promise.all([api('/students'), api(`/attendance?date=${date}`)]);
 if(!studs) return;
 allStudents = studs;
 attendanceMap = {};
 if(existing) existing.forEach(a=>{ attendanceMap[a.student_id]=a.status; });
 renderAttChips();
 const grid = document.getElementById('att-grid');
 if(!studs.length){grid.innerHTML='<div class="loading">No students found</div>';return;}
 grid.innerHTML = studs.map(s=>`
 <div class="att-card ${attendanceMap[s.id]==='present'?'is-present':attendanceMap[s.id]==='absent'?'is-absent':''}" id="ac-${s.id}">
 <div><h4>${s.full_name}</h4><p>${s.class||'No class'}</p></div>
 <div class="att-toggle">
 <button class="att-btn p ${attendanceMap[s.id]==='present'?'active':''}" onclick="setAtt(${s.id},'present',this)">Present</button>
 <button class="att-btn a ${attendanceMap[s.id]==='absent'?'active':''}" onclick="setAtt(${s.id},'absent',this)">Absent</button>
 </div>
 </div>`).join('');
}

function setAtt(id,status,btn) {
 attendanceMap[id]=status;
 const card=btn.closest('.att-card');
 card.querySelectorAll('.att-btn').forEach(b=>b.classList.remove('active'));
 btn.classList.add('active');
 card.className=`att-card is-${status}`;
 renderAttChips();
}

function renderAttChips() {
 const present=Object.values(attendanceMap).filter(s=>s==='present').length;
 const absent=Object.values(attendanceMap).filter(s=>s==='absent').length;
 const total=allStudents.length;
 document.getElementById('att-chips').innerHTML=`
 <div class="att-chip t"> ${total} Students</div>
 <div class="att-chip p"> ${present} Present</div>
 <div class="att-chip a"> ${absent} Absent</div>
 ${total-present-absent>0?`<div class="att-chip" style="background:#f3f4f6;color:var(--text-2);">${total-present-absent} Unmarked</div>`:''}`;
}

async function saveAttendance() {
 const date=document.getElementById('att-date').value;
 if(!date){toast('Please select a date','e');return;}
 const records=Object.entries(attendanceMap).map(([student_id,status])=>({student_id:parseInt(student_id),status}));
 if(!records.length){toast('Please mark at least one student','e');return;}
 await api('/attendance/bulk',{method:'POST',body:JSON.stringify({date,attendance:records})});
 toast(`Attendance saved for ${records.length} students!`,'s');
}

