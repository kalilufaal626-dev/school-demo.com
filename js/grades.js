// ── GRADES ──
async function loadGrades() {
 const sid=document.getElementById('grades-stu-sel').value;
 if(!sid) return;
 const grades=await api(`/grades?student_id=${sid}`);
 const tbody=document.getElementById('grades-tbody');
 const cards=document.getElementById('grades-cards');
 if(!grades||!grades.length){
 const empty='<div class="empty"><h3>No grades yet</h3><p>Saved grades will appear here</p></div>';
 if(tbody) tbody.innerHTML='<tr><td colspan="6" class="loading">No grades yet</td></tr>';
 if(cards) cards.innerHTML=empty;
 return;
 }
 if(tbody) tbody.innerHTML=grades.map(g=>`
 <tr>
 <td>${g.full_name}</td>
 <td>${g.subject||'—'}</td>
 <td>${g.score!=null?`<strong>${g.score}%</strong>`:'—'}</td>
 <td><span class="badge badge-${gradeColor(g.grade)}">${g.grade||'—'}</span></td>
 <td>${g.term||'—'}</td>
 <td>${g.notes||'—'}</td>
 </tr>`).join('');
 if(cards) cards.innerHTML=grades.map(g=>`
 <div class="m-card">
 <div class="m-card-row">
 <span style="font-size:15px;font-weight:800;">${g.subject||'Subject'}</span>
 <span class="badge badge-${gradeColor(g.grade)}">${g.grade||'—'}</span>
 </div>
 <div class="m-card-row"><span class="m-card-label">Student</span><span class="m-card-val">${g.full_name||'—'}</span></div>
 <div class="m-card-row"><span class="m-card-label">Score</span><span class="m-card-val">${g.score!=null?g.score+'%':'—'}</span></div>
 <div class="m-card-row"><span class="m-card-label">Term</span><span class="m-card-val">${g.term||'—'}</span></div>
 ${g.notes?`<div style="font-size:12px;color:var(--text-2);line-height:1.55;margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">${g.notes}</div>`:''}
 </div>`).join('');
}

async function addGrade() {
 const body={
 student_id:parseInt(document.getElementById('mg-stu').value),
 subject:document.getElementById('mg-sub').value,
 score:parseFloat(document.getElementById('mg-score').value)||null,
 grade:document.getElementById('mg-grade').value,
 term:document.getElementById('mg-term').value,
 academic_year:document.getElementById('mg-year').value,
 notes:document.getElementById('mg-notes').value,
 };
 if(!body.student_id||!body.subject){toast('Select student and enter subject','e');return;}
 await api('/grades',{method:'POST',body:JSON.stringify(body)});
 closeModal('m-add-grade'); loadGrades(); toast('Grade saved!','s');
}

