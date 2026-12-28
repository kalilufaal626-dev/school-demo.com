// ── ICONS ──
const ICON_PATHS = {
 dashboard: 'M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z',
 attendance: 'M5 5h14v15H5zM9 3v4M15 3v4M9 13l2 2 4-4',
 students: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6M18 14.5c2 .8 3 2.8 3 5.5',
 grades: 'M5 20V10M12 20V4M19 20v-7',
 teachers: 'M3 5h18v11H3zM8 20l4-4 4 4M7 9h6',
 fees: 'M3 7h18v11H3zM12 15a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM6 10v5M18 10v5',
 accounts: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
 announcements: 'M4 10v4h3l8 5V5l-8 5zM19 9v6',
 audit: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',
 messages: 'M4 6h16v12H4zM4 7l8 6 8-6',
 book: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
 more: 'M4 7h16M4 12h16M4 17h16',
 signout: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON_PATHS[name]}"/></svg>`;
