let token = localStorage.getItem('school_token');
let currentUser = null;
try {
 currentUser = JSON.parse(localStorage.getItem('school_user') || 'null');
} catch(e) {
 localStorage.removeItem('school_user');
}
let allStudents = [], allTeachers = [], attendanceMap = {};
let studentsLoaded = false;

// ── DATE ──
document.getElementById('att-date').value = new Date().toISOString().split('T')[0];

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(o =>o.addEventListener('click', e => { if(e.target===o) o.classList.remove('open'); })
);

