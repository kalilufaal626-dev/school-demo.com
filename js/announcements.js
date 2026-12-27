// ── ANNOUNCEMENTS ──
async function loadAnnouncements() {
 const data=await api('/announcements');
 const el=document.getElementById('anns-list');
 if(!data||!data.length){el.innerHTML='<div class="loading">No announcements yet</div>';return;}
 el.innerHTML=data.map(a=>`
 <div class="ann-card">
 <div class="ann-hdr">
 <div class="ann-title">${a.title||'Announcement'}</div>
 <div class="ann-date">${new Date(a.created_at).toLocaleDateString('en-GB')}</div>
 </div>
 <div class="ann-body">${a.message}</div>
 </div>`).join('');
}

async function postAnnouncement() {
 const title=document.getElementById('ann-title').value.trim();
 const message=document.getElementById('ann-msg').value.trim();
 if(!message){toast('Please enter a message','e');return;}
 await api('/announcements',{method:'POST',body:JSON.stringify({title,message,target:'all'})});
 document.getElementById('ann-title').value='';
 document.getElementById('ann-msg').value='';
 toast('Announcement sent!','s'); loadAnnouncements();
}

