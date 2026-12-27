// ── API helper ──
async function api(path, opts={}) {
 try {
 const res = await fetch(`${API}${path}`, {
 ...opts,
 headers: {
 'Content-Type':'application/json',
 'Authorization':`Bearer ${token}`,
 ...opts.headers
 }
 });
 if (res.status === 401) { logout(); return null; }
 return res.json();
 } catch(e) {
 console.error('API:', e); return null;
 }
}

