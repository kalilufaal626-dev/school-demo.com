// ── INIT ──
function hideAllAuth() {
 document.querySelectorAll('.auth-page').forEach(p =>p.classList.remove('active'));
}

function showAuthPage(id) {
 hideAllAuth();
 document.getElementById(id).classList.add('active');
 document.getElementById('app').style.display = 'none';
}

// ── NAVIGATION BETWEEN AUTH PAGES ──
function goRoles() { showAuthPage('pg-roles'); }

// ── BUG FIX 1: Removed reference to non-existent 'login-icon' element ──
function goLogin(role) {
 const cfgs = {
 admin: {title:'Admin Sign In', sub:'Full access to all management features'},
 teacher: {title:'Teacher Sign In', sub:'Access your class, attendance & grades'},
 student: {title:'Student Sign In', sub:'View your results and attendance'},
 parent: {title:'Parent Sign In', sub:'Monitor your child\'s progress'},
 };
 const c = cfgs[role] || cfgs.admin;
 document.getElementById('login-title').textContent = c.title;
 document.getElementById('login-sub').textContent = c.sub;
 // Show signup link for student/parent
 document.getElementById('login-footer-signup').style.display =
 ['student','parent'].includes(role) ? 'block' : 'none';
 document.getElementById('login-err').style.display = 'none';
 showAuthPage('pg-login');
 renderDemoCred(role);
}

function goSignup() { showAuthPage('pg-signup'); }

// ── CLASS PREVIEW (signup form) ──
function updateClassPreview() {
 const gradeNum = document.getElementById('su-grade').value;
 const stream = document.getElementById('su-stream').value;
 const streamNum = document.getElementById('su-stream-num').value;
 document.getElementById('su-stream-num-group').style.display = stream ? 'block' : 'none';
 let cls = gradeNum ? `Grade ${gradeNum}` : '';
 if (stream) cls += ` ${stream} ${streamNum}`;
 document.getElementById('su-class-preview').value = cls;
}

function toggleSignupRole() {
 const r = document.getElementById('su-role').value;
 document.getElementById('su-parent-section').style.display = r === 'student' ? 'block' : 'none';
 document.getElementById('su-child-section').style.display = r === 'parent' ? 'block' : 'none';
}

// ── LOGIN ──
async function doLogin() {
 const email = document.getElementById('li-email').value.trim();
 const pass = document.getElementById('li-pass').value;
 const btn = document.getElementById('li-btn');
 const err = document.getElementById('login-err');
 err.style.display = 'none';

 if (!email || !pass) { showErr(err, 'Please enter email and password'); return; }
 btn.textContent = 'Signing in…'; btn.disabled = true;

 try {
 const res = await fetch(`${API}/auth/login`, {
 method:'POST', headers:{'Content-Type':'application/json'},
 body: JSON.stringify({email, password:pass})
 });
 const data = await res.json();
 if (!res.ok) { showErr(err, data.error || 'Invalid email or password'); return; }

 token = data.token;
 currentUser = data.user || data.teacher;
 localStorage.setItem('school_token', token);
 localStorage.setItem('school_user', JSON.stringify(currentUser));
 hideAllAuth();
 showApp();
 } catch(e) {
 showErr(err, 'Connection failed. Check your internet.');
 } finally {
 btn.textContent = 'Sign In'; btn.disabled = false;
 }
}

// ── BUG FIX 2: Removed duplicate const declarations in doSignup ──
async function doSignup() {
 const role = document.getElementById('su-role').value;
 const full_name = document.getElementById('su-name').value.trim();
 const email = document.getElementById('su-email').value.trim();
 const pass = document.getElementById('su-pass').value;
 const gradeNum = document.getElementById('su-grade').value;
 const stream = document.getElementById('su-stream').value;
 const streamNum = document.getElementById('su-stream-num').value;
 const gender = document.getElementById('su-gender').value;
 const parentName = document.getElementById('su-parent-name').value.trim();
 const parentPhone = document.getElementById('su-parent-phone').value.trim();
 const parentEmail = document.getElementById('su-parent-email').value.trim();
 const childName = document.getElementById('su-child-name').value.trim();

 // Build normalized class name
 let grade = gradeNum ? `Grade ${gradeNum}` : '';
 let cls = grade;
 if (stream) cls += ` ${stream} ${streamNum}`;

 const err = document.getElementById('su-err');
 const ok = document.getElementById('su-ok');
 err.style.display = 'none'; ok.style.display = 'none';

 // Validation
 if (!full_name) { showErr(err,'Please enter your full name'); return; }
 if (!grade) { showErr(err,'Please select your grade'); return; }
 if (!email) { showErr(err,'Please enter your email'); return; }
 if (pass.length < 8) { showErr(err,'Password must be at least 8 characters'); return; }
 if (role === 'student' && !parentName) { showErr(err,'Please enter your parent\'s name'); return; }
 if (role === 'student' && !parentPhone) { showErr(err,'Please enter your parent\'s phone number'); return; }
 if (role === 'parent' && !childName) { showErr(err,'Please enter your child\'s full name'); return; }

 const btn = document.getElementById('su-btn');
 btn.textContent = 'Creating account…'; btn.disabled = true;

 try {
 const body = {
 full_name,
 email,
 password: pass,
 role,
 grade,
 class: cls,
 gender,
 parent_name: role === 'student' ? parentName : undefined,
 parent_phone: role === 'student' ? parentPhone : undefined,
 parent_email: role === 'student' ? parentEmail : undefined,
 student_name: role === 'parent' ? childName : undefined,
 };

 const res = await fetch(`${API}/auth/register/student`, {
 method:'POST', headers:{'Content-Type':'application/json'},
 body: JSON.stringify(body)
 });
 const data = await res.json();

 if (!res.ok) { showErr(err, data.error || 'Failed to create account'); return; }

 if (data.linked) {
 ok.textContent = ' Account created! Logging you in…';
 ok.style.background = 'var(--success-light)';
 ok.style.color = 'var(--success)';
 } else {
 ok.textContent = ' Account created but not fully linked. Contact your admin.';
 ok.style.background = '#fef3c7';
 ok.style.color = '#92400e';
 }
 ok.style.display = 'block';

 token = data.token;
 currentUser = data.user;
 localStorage.setItem('school_token', token);
 localStorage.setItem('school_user', JSON.stringify(currentUser));
 setTimeout(() => { hideAllAuth(); showApp(); }, 1200);

 } catch(e) {
 showErr(err, 'Connection failed. Check your internet.');
 } finally {
 btn.textContent = 'Create Account'; btn.disabled = false;
 }
}

function logout() {
 localStorage.removeItem('school_token');
 localStorage.removeItem('school_user');
 location.reload();
}

