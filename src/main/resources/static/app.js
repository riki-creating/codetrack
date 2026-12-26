const $ = (s) => document.querySelector(s);
const paths = {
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
let saved = read('saved', {}),
  log = read('log', []),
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
const button = (key, label, id, active = false) =>
  `<button type="button" class="iconbtn ${active ? 'active' : ''}" data-action="${key}" data-id="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${icon(key)}</button>`;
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
  $('#dialog').showModal();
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
  $('#schedule').hidden = tab === 'practice';
  $('#practice').hidden = tab !== 'practice';
  hero(tab === 'contests' ? rows[0] : null);
  if (tab === 'practice') {
    practice();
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
      ? 'Bookmark a contest to find it here on this device.'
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
const topics = {
  Arrays: 'array',
  Strings: 'string',
  'Binary search': 'binary-search',
  'Two pointers': 'two-pointers',
  Greedy: 'greedy',
  Graphs: 'graph',
  Trees: 'tree',
  'Dynamic programming': 'dynamic-programming',
  Backtracking: 'backtracking',
  Math: 'math',
  Sorting: 'sorting',
  Stacks: 'stack',
  'Bit manipulation': 'bit-manipulation',
  'Hash tables': 'hash-table',
};
function practice() {
  const review = log.filter((e) => !e.solved),
    counts = {};
  review.forEach((e) => (counts[e.topic] = (counts[e.topic] || 0) + 1));
  const focus = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  $('#practice').innerHTML =
    `<div class="headline"><h1>Practice log</h1><button class="btn primary" data-action="add">${icon('plus')}Log problem</button></div>
  <p>Track your attempts and find topics to revisit. Saved on this browser only.</p>
  <div class="stats"><article class="panel"><span class="muted">Solved</span><strong>${log.length - review.length}</strong></article>
  <article class="panel"><span class="muted">To revisit</span><strong>${review.length}</strong></article>
  <article class="panel"><span class="muted">Suggested practice</span>${focus ? `<a href="https://leetcode.com/tag/${topics[focus]}/" ${ext}>${esc(focus)} on LeetCode</a><span class="sub">${counts[focus]} to revisit in this topic</span>` : '<p>Mark a problem for review to get a topic suggestion.</p>'}</article></div>
  <div class="panel"><h3>Problems</h3>${log.length ? log.map((e, i) => `<div class="logrow"><span class="logo ${esc(e.platform)}">${logo(e.platform)}</span><div><b>${esc(e.name)}</b><span class="sub">${esc(e.topic)} · ${day(e.date)}</span></div>${button('trash', 'Delete ' + e.name, i)}<button class="eta ${e.solved ? 'live' : ''}" data-action="solve" data-id="${i}" title="Change status">${e.solved ? 'Solved' : 'Revisit'}</button></div>`).join('') : '<div class="empty"><h3>No problems logged yet</h3><p>Start with a problem you worked on today.</p></div>'}</div>`;
}
function addProblem() {
  const opts = (arr) => arr.map((s) => '<option>' + esc(s) + '</option>').join('');
  modal(
    'Log a problem',
    `<form id="entry"><label>Problem name<input required name="problem" maxlength="140" placeholder="e.g. Two Sum"></label>
  <label>Platform<select name="site">${opts(platforms)}</select></label><label>Topic<select name="topic">${opts(Object.keys(topics))}</select></label>
  <label>Status<select name="result"><option>Solved</option><option>Revisit</option></select></label><div class="actions"><button class="btn primary">Save problem</button></div></form>`,
  );
  $('#entry').onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.problem.value.trim()) {
      f.problem.focus();
      return;
    }
    log.unshift({
      name: f.problem.value.trim(),
      platform: f.site.value,
      topic: f.topic.value,
      solved: f.result.value === 'Solved',
      date: Date.now(),
    });
    store('log', log);
    $('#dialog').close();
    practice();
  };
}
document.addEventListener('click', (e) => {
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
    case 'close':
      $('#dialog').close();
      return;
    case 'add':
      addProblem();
      return;
    case 'trash':
      modal(
        'Delete entry?',
        `<p>Remove ${esc(log[id].name)} from this browser?</p><div class="actions"><button class="btn" data-action="close">Cancel</button><button class="btn primary" data-action="remove" data-id="${id}">Delete</button></div>`,
      );
      return;
    case 'remove':
      log.splice(Number(id), 1);
      store('log', log);
      $('#dialog').close();
      break;
    case 'solve':
      log[id].solved = !log[id].solved;
      store('log', log);
      break;
    case 'clear':
      platform = '';
      $('#search').value = '';
      break;
    case 'bookmark':
      if (saved[id]) {
        delete saved[id];
        toast('Removed from saved contests');
      } else {
        saved[id] = c;
        toast('Contest saved on this device');
      }
      store('saved', saved);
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
    tab !== 'practice' &&
    document.activeElement !== $('#search')
  ) {
    e.preventDefault();
    $('#search').focus();
  }
});
function route() {
  tab = ['saved', 'practice'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'contests';
  platform = '';
  $('#search').value = '';
  view = 'list';
  month = currentMonth();
  render();
}
window.addEventListener('hashchange', route);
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
    const response = await fetch('/api/contests', {
      cache: 'no-store',
      signal: AbortSignal.timeout(14000),
    });
    if (!response.ok) throw Error();
    const fresh = await response.json();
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
        data = await (await fetch('/schedule.json')).json();
      } catch {}
    }
    status(true);
  } finally {
    for (const c of data.contests) if (saved[c.id]) saved[c.id] = c;
    store('saved', saved);
    $('#sync').disabled = false;
    render();
  }
}
$('#sync').onclick = () => sync(true);
prefs();
route();
if (!data.contests.length) {
  fetch('/schedule.json')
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
    render();
    sync();
  }
});
