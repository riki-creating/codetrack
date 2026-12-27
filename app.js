import { revisionTopics, problemLink, mergeProgress, parseSchedule, javaFeedUrl } from './model.js';
import { createProgress } from './progress.js';
const pagesDemo = location.hostname.endsWith('.github.io');
const { signIn, signOut } = document.documentElement.dataset;
const $ = (s) => document.querySelector(s);
const paths = {
  notebook:
    'M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18m4-13h4m-4 4h3',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
  edit: 'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5zm10-10 4 4',
  check: 'm5 12 4 4L19 6',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  cloud: 'M7 18a5 5 0 0 1-1-10A7 7 0 0 1 19 10a4 4 0 0 1 0 8ZM9 13l2 2 4-4',

  trophy:
    'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v4m-5 3h10m-7-3h4l1 3H9z',
  bookmark: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z',
  chart: 'M4 19V9m7 10V4m7 15v-7',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  down: 'm6 9 6 6 6-6',
  prev: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  moon: 'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0m-5-10v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  timer: 'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 14l3-4M10 2h4m4 6 2-2',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  bell: 'M18 9a6 6 0 1 0-12 0c0 5-2 6-2 8h16c0-2-2-3-2-8M10 20q2 3 4 0',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  refresh: 'M3 10a9 9 0 0 1 15-5l3 3m0-5v5h-5M21 14a9 9 0 0 1-15 5l-3-3m0 5v-5h5',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  github:
    'M9 22v-4c-4 .8-4-2-6-2.5M15 22v-4c0-1-.2-1.5-1-2 4-.5 7-2 7-7a6 6 0 0 0-2-4.3Q20 2 18.5 2L15 3.5a12 12 0 0 0-6 0L5.5 2Q4 2 5 4.7A6 6 0 0 0 3 9c0 5 3 6.5 7 7-.8.5-1 1-1 2',
  close: 'M6 6l12 12M6 18 18 6',
  plus: 'M12 4v16M4 12h16',
  trash: 'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7',
};
const icon = (key) =>
  `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[key]}"/></svg>`;
const logos = {
  Codeforces:
    '<rect x="1" y="9" width="6" height="13" rx="1.4" fill="#efb732"/><rect x="9" y="2" width="6" height="20" rx="1.4" fill="#3186d6"/><rect x="17" y="6" width="6" height="16" rx="1.4" fill="#df3e49"/>',
  LeetCode:
    '<g fill="none" stroke-width="3" stroke-linecap="round"><path stroke="#f39a13" d="m15 2-10 10q-2 2 0 4l5 5q3 2 6-1l2-2M9 8q4-4 8-1l1 1"/><path stroke="currentColor" d="m10 7-5 5q-2 2 0 4l4 4"/><path stroke="#999fac" d="M11 14h10"/></g>',
  CodeChef:
    '<g stroke="#844d28" stroke-width="1.65" fill="#fff8ed" stroke-linejoin="round"><path d="M6 13C0 12 1 4 7 5c2-5 9-4 10 0 7-1 7 7 1 8v5H6z"/><path d="M6 15h12M8 18q4 8 8 0M10 10v3m4-3v3"/></g>',
  AtCoder:
    '<path d="M6 21h14l-2-5c3-4-1-13-9-14l.2 3L3 12l2.5 3 5-3c0 5-5 5-4.5 9" fill="currentColor"/><circle cx="11" cy="7.5" r="1" fill="white"/><path d="M6 18h13" stroke="white"/>',
};
const logo = (p) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">${logos[p] || ''}</svg>`;
const platforms = Object.keys(logos);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const pad = (n) => String(n).padStart(2, '0');
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('ct:' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function store(key, data) {
  try {
    localStorage.setItem('ct:' + key, JSON.stringify(data));
  } catch {
    toast('Storage unavailable. Changes will last for this tab only.');
  }
}
let toastTimer;
function toast(msg) {
  clearTimeout(toastTimer);
  $('#toast').textContent = msg;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => ($('#toast').hidden = true), 3500);
}
let zone = read('zone', 'Asia/Kolkata'),
  dark = read('dark', false),
  view = 'list',
  platform = '',
  tab = 'contests';
let saved = {},
  progress = [],
  questions = [],
  month,
  data = read('schedule', { contests: [], sources: {} });
const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
const fmt = (time, opts, locale = 'en-US') =>
  new Intl.DateTimeFormat(locale, { timeZone: zone, ...opts }).format(time);
const dayKey = (t) => fmt(t, { year: 'numeric', month: '2-digit', day: '2-digit' }, 'sv-SE');
const day = (t) => fmt(t, { weekday: 'short', month: 'short', day: 'numeric' });
const hour = (t) => fmt(t, { hour: 'numeric', minute: '2-digit', hour12: true });
const span = (ms) => {
  const m = Math.round(ms / 60000);
  return [m >= 60 ? Math.floor(m / 60) + 'h' : '', m % 60 ? (m % 60) + 'm' : '']
    .filter(Boolean)
    .join(' ');
};
const countdown = (ms) => {
  const m = Math.ceil(ms / 60000);
  return m > 1440
    ? Math.floor(m / 1440) + 'd ' + Math.floor((m % 1440) / 60) + 'h'
    : m < 1
      ? 'Live'
      : span(m * 60000);
};
const currentMonth = () => new Date(dayKey(Date.now()).slice(0, 7) + '-01T00:00Z');
const zoneName = () =>
  ['Asia/Calcutta', 'Asia/Kolkata'].includes(zone)
    ? 'IST'
    : zone === 'UTC'
      ? 'UTC'
      : fmt(Date.now(), { timeZoneName: 'short' }).split(' ').pop();
const ext = 'target="_blank" rel="noopener noreferrer"';
const button = (key, label, id, active = false, action = key) =>
  `<button type="button" class="iconbtn ${active ? 'active' : ''}" data-action="${action}" data-id="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${icon(key)}</button>`;
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
function prefs() {
  document.documentElement.classList.toggle('dark', dark);
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#zoneName').textContent = zoneName();
  $('#zone').title = zone;
}
function modal(title, html) {
  $('#modal').innerHTML =
    `<div class="dialoghead"><h2 id="modalTitle">${esc(title)}</h2>${button('close', 'Close', '')}</div>` +
    html;
  $('#dialog').setAttribute('aria-labelledby', 'modalTitle');
  if (!$('#dialog').open) $('#dialog').showModal();
}
$('#theme').onclick = () => {
  dark = !dark;
  store('dark', dark);
  prefs();
};
$('#zone').onclick = () => {
  const zones = [
    ...new Set(['Asia/Kolkata', local, 'UTC', zone, ...(Intl.supportedValuesOf?.('timeZone') || [])]),
  ];
  modal(
    'Time zone',
    `<p>Show every contest in your preferred time zone.</p><form id="tz"><label>Time zone<select name="tz">${zones.map((z) => `<option ${z === zone ? 'selected' : ''} value="${esc(z)}">${esc(z.replaceAll('_', ' '))}${z === local ? ' (device)' : ''}</option>`).join('')}</select></label><div class="actions"><button class="btn primary">Apply</button></div></form>`,
  );
  $('#tz').onsubmit = (e) => {
    e.preventDefault();
    zone = e.target.tz.value;
    store('zone', zone);
    month = currentMonth();
    prefs();
    render();
    $('#dialog').close();
  };
};
function contests() {
  const now = Date.now(),
    all = data.contests.filter((c) => c.end > now);
  const selection = tab === 'saved' ? Object.values(saved) : all;
  const q = $('#search').value.trim().toLowerCase();
  return selection
    .filter(
      (c) =>
        (!platform || c.platform === platform) && (c.title + ' ' + c.platform).toLowerCase().includes(q),
    )
    .sort((a, b) => (a.end <= now) - (b.end <= now) || a.start - b.start);
}
function hero(c) {
  $('#hero').hidden = !c;
  if (!c) {
    $('#hero').replaceChildren();
    return;
  }
  const live = c.start <= Date.now();
  $('#hero').innerHTML = `<div class="intro">
    <div class="heroTop"><span class="badge">${live ? 'LIVE NOW' : 'UP NEXT'}</span><span class="platform">${logo(c.platform)}${c.platform}</span></div>
    <h2 class="${c.title.length > 29 ? 'long' : ''}">${esc(c.title)}</h2>
    <div class="meta"><span>${icon('calendar')}${day(c.start)}</span><span>${icon('clock')}${hour(c.start)} ${zoneName()}</span><span>${icon('timer')}${span(c.end - c.start)}</span></div>
    <div class="actions"><a class="btn primary" href="${esc(c.url)}" ${ext}>${live ? 'Join contest' : 'View contest'}</a>
    ${live ? '' : `<button class="btn ghost" data-action="bell" data-id="${c.id}">${icon('bell')}Remind me</button>`}</div>
  </div><div class="countdown"><span>${live ? 'Ends in' : 'Starts in'}</span><div class="ticks" data-target="${live ? c.end : c.start}"></div></div>`;
}
function tick() {
  const ticks = $('.ticks'),
    now = Date.now();
  if (ticks) {
    let t = Math.ceil((Number(ticks.dataset.target) - now) / 1000);
    if (t <= 0) {
      render();
      return;
    }
    const parts =
      t >= 86400
        ? [
            [Math.floor(t / 86400), 'Days'],
            [Math.floor(t / 3600) % 24, 'Hours'],
            [Math.floor(t / 60) % 60, 'Mins'],
          ]
        : [
            [Math.floor(t / 3600), 'Hours'],
            [Math.floor(t / 60) % 60, 'Mins'],
            [t % 60, 'Secs'],
          ];
    ticks.innerHTML = parts
      .map(([n, label]) => `<div class="tick"><strong>${pad(n)}</strong><small>${label}</small></div>`)
      .join('');
  }
  document.querySelectorAll('[data-start]').forEach((el) => {
    const d = Number(el.dataset.start) - now;
    if (d > 0) el.textContent = countdown(d);
  });
}
function row(c) {
  const live = c.start <= Date.now(),
    ended = c.end <= Date.now(),
    star = !!saved[c.id];
  return `<div class="row">
    <div class="rowtitle"><span class="logo ${c.platform}">${logo(c.platform)}</span><div><a class="cellTitle" href="${esc(c.url)}" ${ext}>${esc(c.title)}</a><span class="sub">${c.platform}</span></div></div>
    <div class="date">${day(c.start)}<span class="sub">${hour(c.start)} ${zoneName()}</span></div>
    <div class="duration">${icon('timer')}${span(c.end - c.start)}</div>
    <span class="eta ${live && !ended ? 'live' : ''}" data-start="${c.start}">${ended ? 'Ended' : live ? 'Live now' : countdown(c.start - Date.now())}</span>
    <div class="right">${live ? '' : button('bell', 'Reminder for ' + c.title, c.id)}${button('bookmark', (star ? 'Unsave ' : 'Save ') + c.title, c.id, star)}</div>
  </div>`;
}
function calendar(rows) {
  const year = month.getUTCFullYear(),
    m = month.getUTCMonth(),
    today = dayKey(Date.now());
  const first = (month.getUTCDay() + 6) % 7;
  const length = Math.ceil((first + new Date(Date.UTC(year, m + 1, 0)).getUTCDate()) / 7) * 7;
  const items = rows.filter((c) => dayKey(c.start).slice(0, 7) === month.toISOString().slice(0, 7));
  let html = `<div class="calhead"><h2>${month.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2><button class="btn" data-action="today">Today</button>${button('prev', 'Previous month', '')}${button('next', 'Next month', '')}</div>
    <div class="month">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div class="weekday">${d}</div>`).join('')}`;
  for (let i = 0; i < length; i++) {
    const d = new Date(Date.UTC(year, m, 1 + i - first)),
      key = d.toISOString().slice(0, 10);
    html += `<div class="day ${d.getUTCMonth() === m ? '' : 'out'} ${key === today ? 'today' : ''}"><b>${d.getUTCDate()}</b>
      ${items
        .filter((c) => key === dayKey(c.start))
        .map(
          (c) =>
            `<button class="event" data-action="info" data-id="${c.id}" title="${esc(c.title)}">${hour(c.start)} · ${esc(c.title)}</button>`,
        )
        .join('')}</div>`;
  }
  return html + '</div><div class="dayitems">' + items.map(row).join('') + '</div>';
}
function render() {
  const rows = contests(),
    n = Object.keys(saved).length;
  $('#saveCount').textContent = n || '';
  document
    .querySelectorAll('nav a')
    .forEach((a) =>
      a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
    );
  $('#schedule').hidden = ['progress', 'revision'].includes(tab);
  $('#revisionPage').hidden = tab !== 'revision';
  $('#progressPage').hidden = tab !== 'progress';
  hero(tab === 'contests' ? rows[0] : null);
  if (tab === 'revision') {
    renderRevision();
    return;
  }
  if (tab === 'progress') {
    tracker.render();
    return;
  }
  $('#heading').innerHTML =
    (tab === 'saved'
      ? 'Saved contests'
      : rows.some((c) => c.start <= Date.now())
        ? 'Contest schedule'
        : 'Upcoming contests') + `<span class="total">${rows.length}</span>`;
  $('#listView').setAttribute('aria-pressed', view === 'list');
  $('#calendarView').setAttribute('aria-pressed', view === 'calendar');
  $('#filters').innerHTML = ['', ...platforms]
    .map(
      (p) =>
        `<button class="chip" data-platform="${p}" aria-pressed="${platform === p}">${p ? logo(p) : icon('grid')}${p || 'All platforms'}</button>`,
    )
    .join('');
  const filtered = platform || $('#search').value.trim();
  const empty = filtered
    ? 'No matching contests'
    : tab === 'saved'
      ? 'No saved contests yet'
      : 'No scheduled contests';
  const hint = filtered
    ? 'Try another search or show all platforms.'
    : tab === 'saved'
      ? 'Bookmark any contest to find it here.'
      : 'Try refreshing the schedule in a few minutes.';
  $('#results').innerHTML = !rows.length
    ? `<div class="empty">${icon(filtered ? 'search' : 'bookmark')}<h3>${empty}</h3><p>${hint}</p>${filtered ? '<button class="btn" data-action="clear">Clear filters</button>' : tab === 'saved' ? '<a class="btn" href="#contests">Browse contests</a>' : ''}</div>`
    : view === 'calendar'
      ? calendar(rows)
      : '<div class="row thead"><span>Contest</span><span>Date &amp; time</span><span>Duration</span><span>Starts in</span><span>Actions</span></div>' +
        rows.map(row).join('');
  $('#export').disabled = !rows.some((c) => c.end > Date.now());
  tick();
}

// iCalendar uses UTC, CRLF, and lines folded at 75 UTF-8 bytes.
const stamp = (t) => new Date(t).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
function fold(line) {
  const enc = new TextEncoder();
  let bytes = 0,
    result = '';
  for (const char of line) {
    const size = enc.encode(char).length;
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    bytes += size;
    result += char;
  }
  return result;
}
function download(rows, lead) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CodeTrack//Contest calendar//EN',
    'CALSCALE:GREGORIAN',
  ];
  for (const c of rows) {
    const title = c.title.replace(/([\\,;])/g, '\\$1').replace(/\r?\n|\r/g, '\\n');
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + c.id.replace(':', '-') + '@codetrack',
      'DTSTAMP:' + stamp(Date.now()),
      'DTSTART:' + stamp(c.start),
      'DTEND:' + stamp(c.end),
      'SUMMARY:' + c.platform + ' - ' + title,
      'DESCRIPTION:' + c.url,
      'URL:' + c.url,
    );
    if (lead !== null && c.start > Date.now())
      lines.push(
        'BEGIN:VALARM',
        'TRIGGER:-PT' + lead + 'M',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + title,
        'END:VALARM',
      );
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR', '');
  const file = new Blob([lines.map(fold).join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'codetrack.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
function reminders(rows) {
  if (!rows.length) return;
  const c = rows[0];
  modal(
    rows.length === 1 ? 'Contest reminder' : 'Export calendar',
    `<h3>${rows.length === 1 ? esc(c.title) : rows.length + ' contests'}</h3>
    <p>${rows.length === 1 ? day(c.start) + ' · ' + hour(c.start) + ' ' + zoneName() : 'Includes all upcoming and live contests matching your filters.'}</p>
    <form id="alarm"><label>Alert me<select name="lead"><option value="5">5 minutes before</option><option value="15">15 minutes before</option><option value="30" selected>30 minutes before</option><option value="60">1 hour before</option><option value="1440">1 day before</option><option value="none">No alert</option></select></label>
    <p>Import the .ics file into your calendar and check its notification settings. Later schedule changes won’t sync automatically.</p>
    <div class="actions"><button class="btn primary">${icon('download')}Download .ics</button></div></form>`,
  );
  const form = $('#alarm');
  if (rows.length === 1 && !localMode && !pagesDemo) emailControls(c, form);
  const valid = [...form.lead.options].filter(
    (o) => o.value !== 'none' && Number(o.value) * 60000 < c.start - Date.now(),
  );
  if (rows.length === 1) {
    for (const opt of form.lead.options)
      if (!valid.includes(opt) && opt.value !== 'none') opt.disabled = true;
    if (!valid.includes(form.lead.selectedOptions[0])) form.lead.value = valid.at(-1)?.value || 'none';
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = form.lead.value;
    download(rows, v === 'none' ? null : Number(v));
    $('#dialog').close();
    toast('Import codetrack.ics into your calendar to finish.');
  };
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-platform')) {
    platform = b.dataset.platform;
    render();
    $('#filters [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return;
  }
  const { action, id } = b.dataset;
  if (!action) return;
  const c = data.contests.find((row) => row.id === id) || saved[id];
  switch (action) {
    case 'new-question':
      return editQuestion();
    case 'edit-question':
      return editQuestion(questions.find((x) => x.id === id));
    case 'review-question': {
      const item = questions.find((x) => x.id === id);
      if (item && (await persist('questions', { ...item, reviewed: !item.reviewed }))) renderRevision();
      return;
    }
    case 'delete-question': {
      const item = questions.find((x) => x.id === id);
      if (!item) return;
      modal(
        'Delete question?',
        `<p>Remove ${esc(item.title)} and its revision notes?</p>
        <div class="actions"><button class="btn" data-action="close">Cancel</button><button class="btn primary" data-id="${esc(id)}" data-action="confirm-question-delete">Delete</button></div>`,
      );
      return;
    }
    case 'confirm-question-delete':
      if (
        await persist(
          'questions',
          questions.find((x) => x.id === id),
          true,
        )
      ) {
        $('#dialog').close();
        renderRevision();
      }
      return;
    case 'reset-question-filters':
      $('#qSearch').value = '';
      selectedTopic = '';
      $('#qPlatform').value = '';
      $('#qStatus').value = '';
      return renderRevision();
    case 'google-choices':
      return showGoogleLogin();
    case 'google-login':
      b.disabled = true;
      try {
        await googleSync.login();
      } catch (error) {
        feedback(googleFailure(error));
      } finally {
        b.disabled = false;
      }
      return;
    case 'google-logout':
      if (activeWrite) return feedback('Wait for the current save to finish, then sign out.');
      try {
        await googleSync.logout();
      } catch {
        feedback('Could not sign out. Please try again.');
      }
      return;
    case 'profile':
      return profile();
    case 'import':
      return moveGuestData();
    case 'retry-account':
      return refreshAccount(true);
    case 'close':
      $('#dialog').close();
      return;
    case 'clear':
      platform = '';
      $('#search').value = '';
      break;
    case 'bookmark':
      {
        const remove = Boolean(saved[id]);
        if (!(await persist('saved', saved[id] || c, remove))) return;
        toast(
          remove
            ? 'Removed from saved contests'
            : account
              ? 'Contest synced'
              : 'Contest saved on this device',
        );
      }
      $('#dialog').close();
      break;
    case 'bell':
      reminders([c]);
      return;
    case 'info':
      modal(
        c.title,
        `<p>${c.platform} · ${day(c.start)} · ${hour(c.start)} ${zoneName()} · ${span(c.end - c.start)}</p><div class="actions"><a class="btn primary" href="${esc(c.url)}" ${ext}>View contest</a>${c.start > Date.now() ? button('bell', 'Set reminder', id) : ''}${button('bookmark', 'Toggle saved', id, !!saved[id])}</div>`,
      );
      return;
    case 'today':
      month = currentMonth();
      break;
    case 'prev':
    case 'next':
      month.setUTCMonth(month.getUTCMonth() + (action === 'next' ? 1 : -1));
      break;
  }
  render();
});
$('#export').onclick = () => reminders(contests().filter((c) => c.end > Date.now()));
$('#listView').onclick = () => {
  view = 'list';
  render();
};
$('#calendarView').onclick = () => {
  view = 'calendar';
  month = currentMonth();
  render();
};
$('#search').oninput = render;
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !$('#dialog').open &&
    tab !== 'progress' &&
    document.activeElement.tagName !== 'INPUT'
  ) {
    e.preventDefault();
    $(tab === 'revision' ? '#qSearch' : '#search').focus();
  }
});
function route() {
  if (location.hash === '#practice') history.replaceState(null, '', '#progress');
  tab = ['saved', 'progress', 'revision'].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : 'contests';
  platform = '';
  $('#search').value = '';
  view = 'list';
  month = currentMonth();
  accountControls();
  render();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refreshAccount();
});
function status(offline = false) {
  const stale = platforms.filter((p) => !data.sources[p] || data.sources[p].stale);
  const updated = Math.max(0, ...Object.values(data.sources).map((s) => s.updated));
  const label = updated ? day(updated) + ' at ' + hour(updated) : 'never';
  $('#status').textContent = offline
    ? 'Offline · Retry'
    : stale.length === 4
      ? 'Cached schedule · Retry'
      : stale.length
        ? 'Cached: ' + stale.join(', ')
        : 'Updated ' + hour(updated) + ' ' + zoneName();
  $('#sync').title = 'Refresh schedule. Last update: ' + label;
}
async function sync(manual = false) {
  if ($('#sync').disabled) return;
  $('#sync').disabled = true;
  $('#status').textContent = 'Checking sources…';
  try {
    const response = await fetch(pagesDemo ? javaFeedUrl : '/api/contests', {
      cache: 'no-store',
      signal: AbortSignal.timeout(14000),
    });
    if (!response.ok) throw Error();
    const responseData = await response.json();
    const fresh = pagesDemo ? parseSchedule(responseData) : responseData;
    if (!Array.isArray(fresh.contests) || !fresh.sources) throw Error();
    // Keep a newer locally cached provider if an edge instance only has an older snapshot.
    for (const p of platforms)
      if (fresh.sources[p]?.stale && data.sources[p]?.updated > fresh.sources[p].updated) {
        fresh.contests = fresh.contests
          .filter((c) => c.platform !== p)
          .concat(data.contests.filter((c) => c.platform === p));
        fresh.sources[p] = { ...data.sources[p], stale: true };
      }
    data = fresh;
    store('schedule', data);
    status();
    if (manual) toast('Schedule checked');
  } catch {
    if (!data.contests.length) {
      try {
        data = await (await fetch('./schedule.json')).json();
      } catch {}
    }
    status(true);
  } finally {
    updateSavedTimes();
    $('#sync').disabled = false;
    render();
  }
}
$('#sync').onclick = () => sync(true);
// Only guest records go into browser storage. A signed-in session loads the
// current account's rows from the server and sends individual, versioned edits.
let account = null,
  emailReady = false,
  alerts = [],
  activeWrite = false,
  sequence = 0,
  selectedTopic = '',
  accountFailed = false;
let localMode =
  pagesDemo || !signIn || !signOut || ['localhost', '127.0.0.1'].includes(location.hostname);
let checkingAccount = !localMode || pagesDemo;
let googleSync,
  googleFailure,
  googleLoading = false;
function showGoogleLogin() {
  modal(
    'Sign in to CodeTrack',
    `<div class="googleIntro">
    <p>Sync saved contests, progress and revision notes across devices. Your account uses your Google email.</p>
    <button class="googleLogin" type="button" data-action="google-login">
      <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.37 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.35 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59a14.78 14.78 0 0 1 0-9.18l-7.98-6.19A23.95 23.95 0 0 0 0 24c0 3.87.92 7.53 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.91 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>Continue with Google
    </button>
    <p class="sub">You choose whether to move existing entries from this browser. Sign out on shared devices.</p>
    <button class="guestLink" data-action="close">Continue as guest</button>
  </div>`,
  );
}

async function startGoogle() {
  if (googleLoading) return;
  googleLoading = true;
  try {
    const res = await fetch('./firebase-config.json', {
      cache: 'no-cache',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw Error();
    const config = await res.json();
    if (!config.projectId || !config.authDomain || !config.apiKey || !config.appId) {
      checkingAccount = false;
      localMode = true;
      accountFailed = false;
      accountControls();
      render();
      return;
    }
    const { connectGoogle, loginFailure } = await import('./google-sync.js');
    googleFailure = loginFailure;
    googleSync = await connectGoogle(config, receiveGoogle);
    localMode = false;
    accountControls();
  } catch {
    checkingAccount = false;
    accountFailed = true;
    accountControls();
    render();
  } finally {
    googleLoading = false;
  }
}
function receiveGoogle(update) {
  localMode = false;
  if (update.failed) {
    checkingAccount = false;
    accountFailed = true;
  } else {
    applyAccount(update);
    checkingAccount = !!update.loading;
  }
  accountControls();
  render();
}
function guestItems() {
  return {
    saved: Object.values(read('saved', {})),
    progress: read('progress', []),
    questions: read('questions', []),
  };
}
function loadGuest() {
  const local = guestItems();
  saved = Object.fromEntries(local.saved.map((c) => [c.id, c]));
  progress = local.progress;
  questions = local.questions;
  alerts = [];
}
function updateSavedTimes() {
  for (const c of data.contests) if (saved[c.id]) saved[c.id] = { ...saved[c.id], ...c };
  if (!account && Object.keys(saved).length) store('saved', saved);
}
function login(label = 'Sign in') {
  const path = signIn + '?return_to=' + encodeURIComponent('/#' + tab);
  return `<a class="btn signin" title="Sign in to sync across devices" target="_top" href="${esc(path)}">${icon('user')}${esc(label)}</a>`;
}
function accountControls() {
  const bar = $('#accountBar'),
    notice = $('#accessNotice');
  if (account) {
    bar.innerHTML = `<button data-action="profile" class="avatar" title="My account" aria-label="My account">${esc(account.email[0].toUpperCase())}</button>`;
  } else if (googleSync) {
    bar.innerHTML = `<button class="btn signin" data-action="google-choices" title="Sign in with Google">${icon('user')}Sign in</button>`;
  } else {
    bar.innerHTML = localMode
      ? '<span class="localLabel" title="Bookmarks, progress and revision notes stay in this browser">Local only</span>'
      : login();
  }
  const n = account ? Object.values(guestItems()).reduce((a, items) => a + items.length, 0) : 0;
  notice.hidden = !(accountFailed || (n && !checkingAccount));
  if (accountFailed) {
    notice.innerHTML = `<span>${account ? 'Sync paused. Your last synced entries are still visible.' : 'Could not check sign-in. Changes will stay on this device.'}</span><button data-action="retry-account">Retry</button>`;
  } else if (n && !checkingAccount) {
    notice.innerHTML = `<span>${n} guest ${n === 1 ? 'entry is' : 'entries are'} stored on this device.</span><button data-action="profile">Move to account</button>`;
  } else notice.replaceChildren();
}
function applyAccount(result) {
  const changed = (account?.owner || '') !== (result.account?.owner || '');
  if (changed) {
    $('#dialog').close();
    $('#modal').replaceChildren();
    $('#qSearch').value = '';
    selectedTopic = '';
    $('#results').replaceChildren();
    $('#questionList').replaceChildren();
    $('#qSummary').replaceChildren();
    $('#topicList').replaceChildren();
    $('#qStatus').value = '';
    $('#qPlatform').value = '';
  }
  account = result.account;
  emailReady = !!result.emailReady;
  accountFailed = false;
  if (account) {
    const items = (kind) =>
      result.items
        .filter((row) => row.kind === kind)
        .map((row) => row.item)
        .sort((a, b) => b.date - a.date);
    saved = Object.fromEntries(items('saved').map((c) => [c.id, c]));
    progress = items('progress');
    questions = items('questions');
    alerts = result.alerts || [];
    updateSavedTimes();
  } else loadGuest();
  if (changed) tracker.reset();
}
async function refreshAccount(manual = false) {
  if (activeWrite) return;
  if (pagesDemo) {
    if (!googleSync) {
      if (!manual && !checkingAccount) return;
      return startGoogle();
    }
    if (manual || accountFailed) {
      if (manual) $('#dialog').close();
      googleSync.retry();
    }
    return;
  }
  if (localMode) return;
  const ticket = ++sequence;
  try {
    const response = await fetch('/api/account', {
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    if (ticket !== sequence) return;
    if (response.status === 404) {
      localMode = true;
      checkingAccount = false;
      accountControls();
      tracker.render();
      return;
    }
    if (!response.ok) throw Error();
    const result = await response.json();
    if (ticket !== sequence) return;
    applyAccount(result);
    if (manual) {
      $('#dialog').close();
      toast(account ? 'Account synced' : 'Browsing as a guest');
    }
  } catch {
    if (ticket !== sequence) return;
    accountFailed = !localMode;
  }
  checkingAccount = false;
  accountControls();
  render();
}
function profile() {
  if (!account) return;
  const local = guestItems(),
    count = Object.values(local).reduce((n, r) => n + r.length, 0);
  modal(
    'My account',
    `<div class="profile-id">${icon('user')}${esc(account.email)}</div>
    <p>Bookmarks, topic progress, weakness notes and revision questions sync across devices when you sign in with this account.</p>
    ${count ? `<div class="import-box"><b>On this device</b><p>${local.saved.length} saved contests · ${local.progress.length} topic updates · ${local.questions.length} questions</p><p>Move these guest entries into this account and remove their local copies. Only do this on your own device.</p><button class="btn" data-action="import">Move to account</button></div>` : ''}
    ${
      googleSync
        ? ''
        : `<h3 class="account-label">Email reminders</h3>
    <p>${emailReady ? 'Select the bell beside a contest to schedule an email.' : 'Delivery is waiting for a verified sender. Calendar reminders are available now.'}</p>
    ${alerts.map((a) => `<div class="alert-row"><span>${esc(data.contests.find((c) => c.id === a.contest_id)?.title || a.contest_id)}<span class="sub">${day(a.remind_at)} · ${hour(a.remind_at)}</span></span><button class="btn" data-cancel="${esc(a.contest_id)}">Cancel</button></div>`).join('')}`
    }
    <div class="actions"><button class="btn" data-action="retry-account">${icon('refresh')}Sync now</button>${googleSync ? '<button class="btn" data-action="google-logout">Sign out</button>' : `<a target="_top" href="${esc(signOut)}?return_to=%2F" class="btn">Sign out</a>`}</div>`,
  );
  document
    .querySelectorAll('[data-cancel]')
    .forEach((b) => (b.onclick = () => changeAlert(b.dataset.cancel, 'cancel', null, b)));
}
function feedback(msg) {
  if (!$('#dialog').open) return toast(msg);
  let p = $('#formFeedback');
  if (!p) {
    p = document.createElement('p');
    p.id = 'formFeedback';
    p.role = 'alert';
    $('#modal').appendChild(p);
  }
  p.textContent = msg;
  p.scrollIntoView({ block: 'nearest' });
}
async function accountPost(endpoint, payload, owner = account?.owner) {
  if (!owner || account?.owner !== owner)
    throw Object.assign(Error('Account changed. Try again.'), { status: 401 });
  if (pagesDemo) {
    if (endpoint !== 'items' || !googleSync || checkingAccount || accountFailed)
      throw Object.assign(Error('Sync is paused. Reconnect and try again.'), { status: 503 });
    return googleSync.write(owner, payload);
  }
  const r = await fetch('/api/account/' + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CodeTrack': '1' },
    body: JSON.stringify({ ...payload, owner: account.owner }),
    signal: AbortSignal.timeout(18000),
  });
  const result = await r.json();
  if (!r.ok) {
    const err = new Error(result.error || 'Could not sync. Try again.');
    err.status = r.status;
    throw err;
  }
  return result;
}
async function persist(kind, item, remove = false) {
  if (!item || activeWrite) return false;
  if (checkingAccount) {
    feedback('Checking sign-in. Please try again in a moment.');
    return false;
  }
  sequence++;
  activeWrite = true;
  try {
    if (account) {
      const result = await accountPost('items', {
        kind,
        op: remove ? 'delete' : 'put',
        id: item.id,
        version: item.version,
        item: remove ? undefined : item,
      });
      if (!remove) item = result.item;
    }
    if (kind === 'progress' && !account) {
      const next = [item, ...progress.filter((row) => row.id !== item.id)];
      try {
        localStorage.setItem('ct:progress', JSON.stringify(next));
      } catch {
        feedback('Could not save progress. Allow site storage or free up space and try again.');
        return false;
      }
      progress = next;
      return true;
    }
    if (kind === 'saved') {
      if (remove) delete saved[item.id];
      else saved[item.id] = item;
    } else {
      const list = kind === 'progress' ? progress : questions,
        at = list.findIndex((x) => x.id === item.id);
      if (remove) {
        if (at !== -1) list.splice(at, 1);
      } else if (at === -1) list.unshift(item);
      else list[at] = item;
    }
    if (!account) store(kind, kind === 'saved' ? saved : questions);

    return true;
  } catch (err) {
    feedback(
      err.status ? err.message : 'Could not confirm this change. Check your connection and retry.',
    );
    if ([401, 403, 409].includes(err.status)) {
      if (googleSync) googleSync.retry();
      else setTimeout(() => refreshAccount(), 5);
    }
    return false;
  } finally {
    activeWrite = false;
  }
}
async function moveGuestData() {
  if (!account || activeWrite || checkingAccount || accountFailed) return;
  const owner = account.owner;
  const local = guestItems();
  const post = (payload) => accountPost('items', payload, owner);
  activeWrite = true;
  sequence++;
  const btn = $('[data-action=import]');
  btn.disabled = true;
  btn.textContent = 'Moving…';
  try {
    for (const [kind, rows] of Object.entries(local)) {
      if (kind === 'progress') {
        for (const guest of rows) {
          const cloud = progress.find((p) => p.id === guest.id);
          const merged = mergeProgress(cloud, guest);
          if (cloud?.done === merged.done && cloud?.weakness === merged.weakness) continue;
          await post({ kind, op: 'put', item: merged, version: cloud?.version });
        }
        continue;
      }
      const known = new Set((kind === 'saved' ? Object.values(saved) : questions).map((r) => r.id));
      for (const item of rows) {
        if (!known.has(item.id)) await post({ kind, op: 'put', item });
        else if (kind === 'questions') {
          const same = questions.find((q) => q.id === item.id);
          if (!same || ['title', 'notes', 'topic', 'url', 'reviewed'].some((k) => same[k] !== item[k]))
            throw Error('Question changed');
        }
      }
    }
    if (account?.owner !== owner || JSON.stringify(local) !== JSON.stringify(guestItems()))
      throw Error('Entries changed');
    for (const key of Object.keys(local)) localStorage.removeItem('ct:' + key);
    $('#dialog').close();
    toast('Guest entries moved to your account');
  } catch {
    feedback('Some entries could not be moved. Local copies are still here. Sync now and retry.');
  } finally {
    activeWrite = false;
    btn.disabled = false;
    btn.textContent = 'Move to account';
    await refreshAccount();
  }
}
async function changeAlert(id, op, lead, button) {
  if (activeWrite || !account) return;
  activeWrite = true;
  sequence++;
  button.disabled = true;
  try {
    const result = await accountPost('alerts', { id, op, lead });
    alerts = alerts.filter((a) => a.contest_id !== id);
    if (result.alert) alerts.push(result.alert);
    $('#dialog').close();
    toast(result.alert ? 'Email reminder scheduled' : 'Email reminder cancelled');
    render();
  } catch (err) {
    feedback(err.status ? err.message : 'Unable to confirm. Please retry the same request.');
  } finally {
    activeWrite = false;
    button.disabled = false;
  }
}
function emailControls(c, form) {
  const panel = document.createElement('div');
  panel.className = 'email-box';
  form.before(panel);
  const active = alerts.find((a) => a.contest_id === c.id && a.remind_at > Date.now());
  panel.innerHTML = `<h3>${icon('mail')}Email reminder</h3>`;
  if (!emailReady) {
    panel.insertAdjacentHTML(
      'beforeend',
      '<p>Email delivery is waiting for a verified sender. Use the calendar option below.</p>',
    );
  } else if (!account) panel.insertAdjacentHTML('beforeend', login('Sign in for email alerts'));
  else if (active) {
    panel.insertAdjacentHTML(
      'beforeend',
      `<p>Scheduled for ${day(active.remind_at)} at ${hour(active.remind_at)} ${zoneName()}.</p><button class="btn" type="button">Cancel email</button>`,
    );
    panel.querySelector('button').onclick = (e) => changeAlert(c.id, 'cancel', null, e.currentTarget);
  } else {
    panel.insertAdjacentHTML(
      'beforeend',
      `<p>One email to ${esc(account.email)} at the selected time. Scheduled times are fixed.</p>`,
    );
    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'btn primary';
    action.textContent = 'Schedule email';
    form.querySelector('.actions').prepend(action);
    action.onclick = () => changeAlert(c.id, 'schedule', Number(form.lead.value), action);
    form.lead.onchange = () => {
      action.disabled = form.lead.value === 'none';
    };
    queueMicrotask(form.lead.onchange);
  }
}

function editQuestion(old) {
  const opts = revisionTopics
    .map((t) => `<option ${(old?.topic || selectedTopic) === t ? 'selected' : ''}>${esc(t)}</option>`)
    .join('');
  modal(
    old ? 'Edit question' : 'Add question',
    `<form id="questionEditor">
    <label>Question link<input name="url" required inputmode="url" autocomplete="off" placeholder="https://leetcode.com/problems/two-sum/" maxlength="2048" value="${esc(old?.url || '')}"></label>
    <div id="siteHint" class="sub"></div>
    <label>Question title<input name="titleText" required maxlength="180" placeholder="e.g. Two Sum" value="${esc(old?.title || '')}"></label>
    <label>Topic<select name="topic" required><option value="">Choose a topic</option>${opts}</select></label>
    <label>Revision notes<textarea name="notes" rows="5" maxlength="8000" placeholder="What was the key idea? Add an approach, a tricky case or a mistake to avoid.">${esc(old?.notes || '')}</textarea></label>
    <div class="actions"><button type="button" class="btn" data-action="close">Cancel</button><button class="btn primary">${old ? 'Save changes' : 'Save question'}</button></div>
  </form>`,
  );
  const f = $('#questionEditor');
  function site() {
    const link = problemLink(f.url.value);
    $('#siteHint').textContent = link
      ? 'Platform · ' + link.platform
      : 'Paste a problem link from any coding platform.';
    f.url.setCustomValidity(
      link || !f.url.value ? '' : 'Enter a valid web address for a coding problem.',
    );
  }
  site();
  f.url.oninput = site;
  f.url.focus();
  f.onsubmit = async (e) => {
    e.preventDefault();
    const link = problemLink(f.url.value);
    if (!link) return feedback('Enter a valid web address.');
    if (!f.titleText.value.trim()) return feedback('Add a title to identify this question.');
    const item = {
      id: old?.id || crypto.randomUUID(),
      date: old?.date || Date.now(),
      version: old?.version,
      title: f.titleText.value.trim(),
      ...link,
      topic: f.topic.value,
      notes: f.notes.value.trim(),
      reviewed: old?.reviewed || false,
    };
    if (questions.some((q) => q.id !== item.id && q.topic === item.topic && q.url === item.url))
      return feedback('That question is already in this topic. Edit its notes from the notebook.');
    const submit = f.querySelector('.primary');
    submit.disabled = true;
    if (await persist('questions', item)) {
      $('#dialog').close();
      selectedTopic = selectedTopic ? item.topic : '';
      $('#qSearch').value = '';
      $('#qStatus').value = '';
      $('#qPlatform').value = '';
      renderRevision();
      toast(old ? 'Question updated' : 'Question saved');
    }
    submit.disabled = false;
  };
}
function renderRevision() {
  const topics = ['', ...revisionTopics];
  const stats = new Map(revisionTopics.map((t) => [t, 0]));
  for (const q of questions) stats.set(q.topic, (stats.get(q.topic) || 0) + 1);
  $('#topicList').innerHTML = topics
    .map(
      (name, i) =>
        `<button data-topic="${esc(name)}" aria-pressed="${selectedTopic === name}"><span>${i ? `<span class="topicIndex">${pad(i)}</span>` : icon('layers')}${esc(name || 'All questions')}</span><small>${name ? stats.get(name) : questions.length}</small></button>`,
    )
    .join('');
  $('#qTopic').innerHTML = topics
    .map((t) => `<option value="${esc(t)}">${esc(t || 'All topics')}</option>`)
    .join('');
  $('#qTopic').value = selectedTopic;
  const provider = $('#qPlatform').value;
  const providers = [...new Set(questions.map((q) => q.platform))].sort();
  $('#qPlatform').innerHTML =
    '<option value="">All platforms</option>' +
    providers.map((p) => `<option>${esc(p)}</option>`).join('');
  if (providers.includes(provider)) $('#qPlatform').value = provider;
  drawQuestions();
}
function drawQuestions() {
  const term = $('#qSearch').value.trim().toLowerCase(),
    provider = $('#qPlatform').value,
    status = $('#qStatus').value;
  const topicRows = questions.filter((q) => !selectedTopic || q.topic === selectedTopic);
  const rows = topicRows.filter(
    (q) =>
      (!provider || q.platform === provider) &&
      (!status || q.reviewed === (status === 'done')) &&
      [q.title, q.platform, q.notes, q.topic, q.url].join(' ').toLowerCase().includes(term),
  );
  const reviewed = topicRows.filter((q) => q.reviewed).length;
  $('#qSummary').innerHTML =
    `<h2>${esc(selectedTopic || 'All questions')} <span class="total">${rows.length}</span></h2>
    <span class="sub">${topicRows.length ? reviewed + ' of ' + topicRows.length + ' reviewed' : account ? 'Synced to your account' : localMode ? 'Saved on this device' : 'Sign in to sync across devices'}</span>`;
  if (!rows.length) {
    const filtered = term || provider || status;
    $('#questionList').innerHTML = `<div class="panel empty question-empty">
      <div class="book-mark">${icon(filtered ? 'search' : 'notebook')}</div>
      <h3>${filtered ? 'No matching questions' : selectedTopic ? 'No questions in this topic yet' : 'Save a question for revision'}</h3>
      <p>${filtered ? 'Try another search or clear your filters.' : 'Paste a problem link, choose a topic and write down the idea you want to remember.'}</p>
      <button class="btn" data-action="${filtered ? 'reset-question-filters' : 'new-question'}">${filtered ? 'Clear filters' : icon('plus') + 'Add question'}</button>
    </div>`;
    return;
  }
  $('#questionList').innerHTML = rows
    .map((q) => {
      const link = problemLink(q.url);
      return `<article class="panel question-card">
      <div class="q-top"><span class="logo ${platforms.includes(q.platform) ? q.platform : ''}">${platforms.includes(q.platform) ? logo(q.platform) : icon('link')}</span>
        <div class="q-info">${link ? `<a class="cellTitle" href="${esc(link.url)}" ${ext}>${esc(q.title)} ${icon('link')}</a>` : esc(q.title)}
          <span class="sub">${esc(q.platform)} · ${esc(q.topic)}</span></div>
        <div class="q-buttons">${button('edit', 'Edit ' + q.title, q.id, false, 'edit-question')}${button('trash', 'Delete ' + q.title, q.id, false, 'delete-question')}</div>
      </div>
      ${q.notes ? `<div class="note">${esc(q.notes)}</div>` : `<button class="note-add" data-action="edit-question" data-id="${esc(q.id)}">${icon('plus')}Add revision notes</button>`}
      <div class="q-bottom"><span class="sub">Saved ${day(q.date)}</span><button class="review-toggle ${q.reviewed ? 'done' : ''}" aria-pressed="${q.reviewed}" data-id="${esc(q.id)}" data-action="review-question">${icon('check')}${q.reviewed ? 'Reviewed' : 'Mark reviewed'}</button></div>
    </article>`;
    })
    .join('');
}
$('#topicList').onclick = (e) => {
  const b = e.target.closest('[data-topic]');
  if (!b) return;
  selectedTopic = b.dataset.topic;
  renderRevision();
  if ($('#revisionPage').getBoundingClientRect().top < 0) window.scrollTo(0, 0);
};
$('#qTopic').onchange = (e) => {
  selectedTopic = e.target.value;
  renderRevision();
};
$('#qSearch').oninput = drawQuestions;
$('#qPlatform').onchange = drawQuestions;
$('#qStatus').onchange = drawQuestions;

const tracker = createProgress({
  icon,
  esc,
  notify: toast,
  entries: () => progress,
  loading: () => checkingAccount,
  state: () =>
    checkingAccount
      ? 'Checking sign-in…'
      : accountFailed
        ? 'Sync paused'
        : account
          ? 'Synced to your account'
          : localMode
            ? 'Saved on this device'
            : 'Saved on this device. Sign in to sync your progress.',
  save: (item) => persist('progress', item),
  openRevision: (topic) => {
    selectedTopic = topic;
    $('#qSearch').value = '';
    $('#qStatus').value = '';
    $('#qPlatform').value = '';
    location.hash = 'revision';
  },
});
// INITIALIZE
prefs();
loadGuest();
route();
refreshAccount();
setInterval(() => {
  if (!pagesDemo && !document.hidden && !$('#dialog').open && (account || accountFailed))
    refreshAccount();
}, 30000);
if (!data.contests.length) {
  fetch('./schedule.json')
    .then((r) => r.json())
    .then((seed) => {
      if (!Object.keys(data.sources).length) {
        data = seed;
        render();
      }
    })
    .catch(() => {});
}
sync();
setInterval(tick, 1000);
setInterval(() => {
  if (!document.hidden) render();
}, 60000);
setInterval(() => {
  if (!document.hidden) sync();
}, 900000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refreshAccount();
    render();
    sync();
  }
});
