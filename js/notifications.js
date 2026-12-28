// ── NOTIFICATIONS (student / parent inbox) ──
let unreadPollTimer = null;

async function pollUnreadCount() {
  // Poll every 60s — lightweight endpoint
  const r = await api('/notifications/unread-count');
  if (r && typeof r.count === 'number') {
    const badge = document.getElementById('notif-badge');
    if (r.count > 0) {
      badge.textContent = r.count > 99 ? '99+' : r.count;
      badge.classList.add('visible');
    } else {
      badge.classList.remove('visible');
    }
  }
  clearTimeout(unreadPollTimer);
  unreadPollTimer = setTimeout(pollUnreadCount, 60000);
}

async function loadNotifications() {
  const data = await api('/notifications');
  const el = document.getElementById('notif-list');

  if (!data || !data.length) {
    el.innerHTML = '<div class="empty"><h3>No notifications</h3><p>Reminders from the school will appear here</p></div>';
    return;
  }

  el.innerHTML = data.map(n => `
    <div class="notif-item ${n.is_read ? '' : 'unread'}" onclick="markRead(${n.id}, this)">
      <div class="notif-dot ${n.is_read ? 'read' : ''}"></div>
      <div style="flex:1;">
        <div class="notif-title">${safe(n.title || 'Notification')}</div>
        <div class="notif-body">${safe(n.message).replace(/\n/g,'<br>')}</div>
        <div class="notif-meta">${new Date(n.created_at).toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}${n.sent_by_name ? ' · from ' + safe(n.sent_by_name) : ''}</div>
      </div>
    </div>`).join('');

  // Refresh badge after viewing
  pollUnreadCount();
}

async function markRead(id, el) {
  if (el.classList.contains('unread')) {
    el.classList.remove('unread');
    el.querySelector('.notif-dot')?.classList.add('read');
    await api(`/notifications/${id}/read`, { method: 'PATCH' });
    pollUnreadCount();
  }
}

async function markAllRead() {
  const items = document.querySelectorAll('.notif-item.unread');
  for (const item of items) {
    const id = item.getAttribute('onclick')?.match(/markRead\x28(\d+)/)?.[1];
    if (id) {
      item.classList.remove('unread');
      item.querySelector('.notif-dot')?.classList.add('read');
      await api(`/notifications/${id}/read`, { method: 'PATCH' });
    }
  }
  document.getElementById('notif-badge')?.classList.remove('visible');
  toast('All notifications marked as read','s');
}

