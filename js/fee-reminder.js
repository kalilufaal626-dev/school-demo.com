// ── FEE REMINDER ──
function openFeeReminder(feeId, studentId, accountId, studentName, term, amountDue, amountPaid) {
  const outstanding = (amountDue - amountPaid).toFixed(2);
  document.getElementById('fr-fee-id').value = feeId;
  document.getElementById('fr-student-id').value = studentId;
  document.getElementById('fr-account-id').value = accountId;
  document.getElementById('fr-title').value = 'Fee Payment Reminder';

  // Pre-fill a sensible default message
  document.getElementById('fr-message').value =
    `Dear Parent/Guardian,\n\nThis is a reminder that the school fee for ${term} has an outstanding balance of D${outstanding}.\n\nKindly make payment at your earliest convenience.\n\nThank you,\nLumina Academy`;

  // Summary banner
  document.getElementById('fr-summary').innerHTML =
    `<strong>${studentName}</strong> — ${term}<br>` +
    `<span style="font-size:12px;">Due: D${parseFloat(amountDue).toLocaleString()} &nbsp;·&nbsp; ` +
    `Paid: D${parseFloat(amountPaid).toLocaleString()} &nbsp;·&nbsp; ` +
    `<strong style="color:var(--danger);">Outstanding: D${outstanding}</strong></span>`;

  if (!accountId || accountId === 0) {
    document.getElementById('fr-send-btn').disabled = true;
    document.getElementById('fr-send-btn').title = 'No portal account linked to this student';
    document.getElementById('fr-summary').innerHTML +=
      '<br><span style="color:var(--danger);font-size:12px;margin-top:4px;display:block;">⚠️ No portal account found for this student — ask them to register first.</span>';
  } else {
    document.getElementById('fr-send-btn').disabled = false;
    document.getElementById('fr-send-btn').title = '';
  }

  openModal('m-fee-reminder');
}

async function sendFeeReminder() {
  const accountId = parseInt(document.getElementById('fr-account-id').value);
  const studentId = parseInt(document.getElementById('fr-student-id').value);
  const feeId     = parseInt(document.getElementById('fr-fee-id').value);
  const title     = document.getElementById('fr-title').value.trim();
  const message   = document.getElementById('fr-message').value.trim();

  if (!message) { toast('Please enter a message','e'); return; }
  if (!accountId) { toast('No portal account linked to this student','e'); return; }

  const btn = document.getElementById('fr-send-btn');
  btn.textContent = 'Sending…'; btn.disabled = true;

  const r = await api('/notifications', {
    method: 'POST',
    body: JSON.stringify({
      recipient_account_id: accountId,
      student_id: studentId,
      fee_id: feeId,
      kind: 'fee_reminder',
      title: title || 'Fee Payment Reminder',
      message
    })
  });

  btn.textContent = 'Send Notification'; btn.disabled = false;

  if (r?.error) { toast(r.error,'e'); return; }

  closeModal('m-fee-reminder');
  toast('Reminder sent to student/parent portal!','s');
}

