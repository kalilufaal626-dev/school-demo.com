function initAppSession() {
 if (token && currentUser) {
 hideAllAuth();
 showApp();
 } else {
 showAuthPage('pg-roles');
 }
}

initAppSession();

