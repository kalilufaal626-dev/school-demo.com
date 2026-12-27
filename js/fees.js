// ── FEES ──
async function loadFees() {
 let url='/fees';
 const sf=document.getElementById('fees-status-filter')?.value;
 if(sf) url+=`?status=${sf}`;
 const data=await api(url);
 const tbody=document.getElementById('fees-tbody');
 const cards=document.getElementById('fees-cards');
 if(!data||!data.length){
 const empty='<div class="empty"><h3>No fee records</h3><p>Fee records will appear here</p></div>';
 if(tbody) tbody.innerHTML='<tr><td colspan="7" class="loading">No fee records</td></tr>';
 if(cards) cards.innerHTML=empty;
 document.getElementById('fees-summary').textContent='';
 return;
 }
 const smap={};allStudents.forEach(s=>smap[s.id]=s.full_name);
 let due=0,paid=0;
 data.forEach(f=>{due+=parseFloat(f.amount_due||0);paid+=parseFloat(f.amount_paid||0);});
 document.getElementById('fees-summary').textContent=`D${due.toLocaleString()} due · D${paid.toLocaleString()} paid`;
 // Build student→account_id map for reminder targeting
 const acctRes = await api('/student-accounts').catch(()=>null);
 const accountMap = {};
 if (acctRes) acctRes.forEach(a=>{ if(a.student_id) accountMap[a.student_id]=a.id; });

 if(tbody) tbody.innerHTML=data.map(f=>`
 <tr>
 <td><strong>${smap[f.student_id]||'#'+f.student_id}</strong></td>
 <td>${f.term||'—'}</td>
 <td>D${parseFloat(f.amount_due).toLocaleString()}</td>
 <td>D${parseFloat(f.amount_paid||0).toLocaleString()}</td>
 <td><span class="badge ${f.status==='paid'?'badge-green':f.status==='partial'?'badge-yellow':'badge-red'}">${f.status}</span></td>
 <td>${f.due_date?new Date(f.due_date).toLocaleDateString('en-GB'):'—'}</td>
 <td>${f.status!=='paid'
   ? `<button class="btn-reminder" onclick="openFeeReminder(${f.id},${f.student_id},${accountMap[f.student_id]||0},'${esc(smap[f.student_id]||'')}','${f.term||''}',${parseFloat(f.amount_due)},${parseFloat(f.amount_paid||0)})">Remind</button>`
   : '<span style="font-size:11px;color:var(--text-2);">Paid</span>'}
 </td>
 </tr>`).join('');

 if(cards) cards.innerHTML=data.map(f=>`
 <div class="m-card">
 <div class="m-card-row">
 <span style="font-size:15px;font-weight:800;">${smap[f.student_id]||'#'+f.student_id}</span>
 <span class="badge ${f.status==='paid'?'badge-green':f.status==='partial'?'badge-yellow':'badge-red'}">${f.status}</span>
 </div>
 <div class="m-card-row"><span class="m-card-label">Term</span><span class="m-card-val">${f.term||'—'}</span></div>
 <div class="m-card-row"><span class="m-card-label">Due</span><span class="m-card-val">D${parseFloat(f.amount_due).toLocaleString()}</span></div>
 <div class="m-card-row"><span class="m-card-label">Paid</span><span class="m-card-val">D${parseFloat(f.amount_paid||0).toLocaleString()}</span></div>
 <div class="m-card-row"><span class="m-card-label">Due Date</span><span class="m-card-val">${f.due_date?new Date(f.due_date).toLocaleDateString('en-GB'):'—'}</span></div>
 <div class="m-card-actions">
 ${f.status!=='paid'
   ? `<button class="btn-reminder" onclick="openFeeReminder(${f.id},${f.student_id},${accountMap[f.student_id]||0},'${esc(smap[f.student_id]||'')}','${f.term||''}',${parseFloat(f.amount_due)},${parseFloat(f.amount_paid||0)})">Remind</button>`
   : '<span style="font-size:12px;color:var(--text-2);">Paid</span>'}
 </div>
 </div>`).join('');
}

async function addFee() {
 const body={
 student_id:parseInt(document.getElementById('mf-stu').value),
 term:document.getElementById('mf-term').value,
 academic_year:document.getElementById('mf-year').value,
 amount_due:parseFloat(document.getElementById('mf-amount').value),
 due_date:document.getElementById('mf-due').value||null,
 };
 if(!body.student_id||!body.term||!body.amount_due){toast('Fill required fields','e');return;}
 await api('/fees',{method:'POST',body:JSON.stringify(body)});
 closeModal('m-add-fee'); loadFees(); toast('Fee record added!','s');
}

