// ── NOTES ──
async function viewNotes(sid,name) {
 const notes=await api(`/notes?student_id=${sid}`);
 const text=notes?.length?notes.map(n=>`• ${n.note} (${new Date(n.created_at).toLocaleDateString()})`).join('\n'):'No notes yet';
 const n=prompt(`Notes for ${name}:\n\n${text}\n\nAdd a note (or cancel):`);
 if(n){await api('/notes',{method:'POST',body:JSON.stringify({student_id:sid,note:n})});toast('Note saved!','s');}
}

// ── REPORT CARD ──
// The report-card endpoint requires the Authorization header, so a plain <a href>
// won't work — fetch it as HTML and open it in a new tab via a Blob URL instead.
async function openReportCard(sid, name) {
 toast(`Generating report card for ${name}…`);
 try {
 const res = await fetch(`${API}/report-card/${sid}`, {
 headers: { 'Authorization': `Bearer ${token}` }
 });
 if (!res.ok) { toast('Could not generate report card','e'); return; }
 const html = await res.text();
 const blob = new Blob([html], { type: 'text/html' });
 const url = URL.createObjectURL(blob);
 const win = window.open(url, '_blank');
 if (!win) toast('Please allow pop-ups to view the report card','e');
 } catch(e) {
 toast('Connection failed while generating report card','e');
 }
}

