// ── DEMO CREDENTIALS AUTOFILL ──
const DEMO_CREDS = {
  admin:   {label:'Admin',   email:'admin@school.com',   pass:'passenger'},
  teacher: {label:'Teacher', email:'teacher@demo.com',   pass:'12345678'},
  student: {label:'Student', email:'student@demo.com',   pass:'12345678'},
  parent:  {label:'Parent',  email:'parent@demo.com',    pass:'passenger'},
};

function renderDemoCred(role) {
  const list = document.getElementById('demo-cred-list');
  if (!list) return;
  const d = DEMO_CREDS[role];
  if (!d) {
    list.innerHTML = '';
    return;
  }
  list.innerHTML = `<div class="demo-cred-row" data-email="${d.email}" data-pass="${d.pass}" onclick="fillDemoCred(this)">
    <span class="demo-cred-role">${d.label} <span style="font-size:10px;background:var(--primary);color:#fff;padding:1px 5px;border-radius:4px;font-weight:600;">selected</span></span>
    <span class="demo-cred-email">${d.email}</span>
    <span class="demo-cred-pass">${d.pass}</span>
  </div>`;
}

function fillDemoCred(el) {
  document.getElementById('li-email').value = el.dataset.email;
  document.getElementById('li-pass').value = el.dataset.pass;
  // Highlight the selected row
  document.querySelectorAll('.demo-cred-row').forEach(r => r.style.border = '1px solid var(--border)');
  el.style.border = '2px solid var(--primary)';
  el.style.opacity = '1';
  toast('Credentials filled — click Sign In','s');
}

