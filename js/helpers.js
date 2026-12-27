// ── MODALS ──
function openModal(id){document.getElementById(id).classList.add('open');}
function closeModal(id){document.getElementById(id).classList.remove('open');}

// ── HELPERS ──
function showErr(el,msg){el.textContent=msg;el.style.display='block';setTimeout(()=>el.style.display='none',5000);}

function toast(msg,type='') {
 const wrap=document.getElementById('toasts');
 const el=document.createElement('div');
 el.className=`toast ${type}`;
 el.innerHTML=`${msg}`;
 wrap.appendChild(el);
 setTimeout(()=>el.remove(),3500);
}

function gradeColor(g) {
 if(!g) return 'gray';
 const c=g.charAt(0);
 if(c==='A') return 'green';
 if(c==='B') return 'blue';
 if(c==='C') return 'yellow';
 return 'red';
}

function esc(s){return (s||'').replace(/'/g,"\\'");}

