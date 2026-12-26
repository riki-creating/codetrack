import { revisionTopics, problemLink } from '../src/main/resources/static/model.js';

const privateResponse = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
class RequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
function check(ok, message = 'Invalid entry.', status = 400) {
  if (!ok) throw new RequestError(message, status);
}
function line(value, max = 140) {
  check(typeof value === 'string' && value.trim() && value.length <= max && !/[\x00-\x1f]/.test(value));
  return value.trim();
}
function timestamp(value) {
  check(Number.isSafeInteger(value) && value > 0 && value < 8640000000000000);
  return value;
}
const originBySite = {
  Codeforces: 'https://codeforces.com/contest/',
  CodeChef: 'https://www.codechef.com/',
  LeetCode: 'https://leetcode.com/contest/',
  AtCoder: 'https://atcoder.jp/contests/',
};
function validateItem(kind, raw) {
  check(raw && typeof raw === 'object');
  const id = line(raw.id, 160);
  if (kind === 'saved') {
    const [platform, slug] = id.split(':');
    check(
      Object.hasOwn(originBySite, platform) &&
        /^[\w-]{1,120}$/.test(slug || '') &&
        id === platform + ':' + slug,
    );
    check(timestamp(raw.start) < timestamp(raw.end));
    return {
      id,
      platform,
      title: line(raw.title, 500),
      start: raw.start,
      end: raw.end,
      url: originBySite[platform] + slug,
    };
  }
  check(/^[\w-]{1,80}$/.test(id));
  const date = timestamp(raw.date);
  if (kind === 'log') {
    check(typeof raw.solved === 'boolean');
    return {
      id,
      date,
      name: line(raw.name),
      topic: line(raw.topic, 80),
      platform: line(raw.platform, 80),
      solved: raw.solved,
    };
  }
  const link = problemLink(raw.url);
  check(link && revisionTopics.includes(raw.topic), 'Choose a topic and a valid problem URL.');
  check(typeof raw.notes === 'string' && raw.notes.length <= 8000 && typeof raw.reviewed === 'boolean');
  return {
    id,
    date,
    ...link,
    title: line(raw.title, 180),
    topic: raw.topic,
    notes: raw.notes,
    reviewed: raw.reviewed,
  };
}
async function readAccount(db, owner, email, emailReady) {
  const [items, alerts, progress] = await db.batch([
    db
      .prepare('SELECT kind,payload,version FROM user_items WHERE owner=? ORDER BY updated DESC')
      .bind(owner),
    db
      .prepare(
        'SELECT contest_id, remind_at, start_time FROM contest_alerts WHERE owner=? AND message_id IS NOT NULL AND remind_at>? ORDER BY remind_at',
      )
      .bind(owner, Date.now()),
    db.prepare('SELECT topic, done, weakness, version FROM topic_progress WHERE owner=?').bind(owner),
  ]);
  return privateResponse({
    account: { owner, email },
    emailReady,
    items: [
      ...items.results.map((row) => ({
        kind: row.kind,
        item: { ...JSON.parse(row.payload), version: row.version },
      })),
      ...progress.results.map((row) => ({
        kind: 'progress',
        item: { id: row.topic, done: row.done === 1, weakness: row.weakness, version: row.version },
      })),
    ],
    alerts: alerts.results,
  });
}
async function writeProgress(db, owner, body) {
  const item = body.item;
  check(body.op === 'put' && revisionTopics.includes(item?.id), 'Choose a valid topic.');
  check(
    typeof item.done === 'boolean' && typeof item.weakness === 'string' && item.weakness.length <= 1500,
    'Keep your weakness note within 1,500 characters.',
  );
  const version = crypto.randomUUID();
  const weakness = item.weakness.trim();
  const result = body.version
    ? await db
        .prepare(
          'UPDATE topic_progress SET done=?,weakness=?,version=? WHERE owner=? AND topic=? AND version=?',
        )
        .bind(Number(item.done), weakness, version, owner, item.id, line(body.version, 80))
        .run()
    : await db
        .prepare(
          'INSERT OR IGNORE INTO topic_progress (owner,topic,done,weakness,version) VALUES (?,?,?,?,?)',
        )
        .bind(owner, item.id, Number(item.done), weakness, version)
        .run();
  check(
    result.meta.changes === 1,
    'Another device updated this topic. Check the latest version and try again.',
    409,
  );
  return privateResponse({ item: { id: item.id, done: item.done, weakness, version } });
}
async function writeItem(db, owner, body) {
  if (body.kind === 'progress') return writeProgress(db, owner, body);
  const { kind, op, version } = body;
  check(['questions', 'saved', 'log'].includes(kind) && ['put', 'delete'].includes(op));
  const changesConflict = 'This entry changed on another device. Refresh and try again.';
  if (op === 'delete') {
    const result = await db
      .prepare('DELETE FROM user_items WHERE owner=? AND kind=? AND item_id=? AND version=?')
      .bind(owner, kind, line(body.id, 160), line(version, 80))
      .run();
    check(result.meta.changes === 1, changesConflict, 409);
    return privateResponse({ deleted: true });
  }
  const item = validateItem(kind, body.item);
  const next = crypto.randomUUID(),
    payload = JSON.stringify(item);
  const result = version
    ? await db
        .prepare(
          'UPDATE user_items SET payload=?, version=?, updated=? WHERE owner=? AND kind=? AND item_id=? AND version=?',
        )
        .bind(payload, next, Date.now(), owner, kind, item.id, line(version, 80))
        .run()
    : await db
        .prepare(
          `INSERT OR IGNORE INTO user_items (owner,kind,item_id,payload,version,updated)
        SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM user_items WHERE owner=?)<5000`,
        )
        .bind(owner, kind, item.id, payload, next, Date.now(), owner)
        .run();
  check(
    result.meta.changes === 1,
    version ? changesConflict : 'Entry already saved or account limit reached. Refresh your account.',
    409,
  );
  return privateResponse({ item: { ...item, version: next } });
}
async function sendRequest(env, path, payload, token) {
  const headers = { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' };
  if (token) headers['Idempotency-Key'] = token;
  const response = await fetch('https://api.resend.com/emails' + path, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8500),
  });
  if (!response.ok)
    throw new RequestError('The email provider could not confirm this request. Please try again.', 502);
  return response.json();
}
async function setAlert(env, owner, email, body, getSchedule) {
  const db = env.DB,
    id = line(body.id, 160);
  const prior = await db
    .prepare('SELECT * FROM contest_alerts WHERE owner=? AND contest_id=?')
    .bind(owner, id)
    .first();
  const remove = (key) =>
    db
      .prepare('DELETE FROM contest_alerts WHERE owner=? AND contest_id=? AND request_id=?')
      .bind(owner, id, key)
      .run();
  if (body.op === 'cancel') {
    check(prior?.message_id, 'No scheduled reminder was found.', 404);
    if (prior.remind_at > Date.now())
      await sendRequest(env, '/' + encodeURIComponent(prior.message_id) + '/cancel', {});
    await remove(prior.request_id);
    return privateResponse({ cancelled: true });
  }
  check(body.op === 'schedule' && [5, 15, 30, 60, 1440].includes(body.lead), 'Choose a reminder time.');
  const contest = (await getSchedule()).find((c) => c.id === id);
  check(contest, 'This contest is no longer available.', 404);
  const at = contest.start - body.lead * 60000,
    now = Date.now();
  check(at > now + 10000, 'Choose a reminder time that is still in the future.');
  check(at - now < 30 * 86400000, 'Schedule email reminders within 30 days of delivery.');
  if (prior?.remind_at > now && prior.message_id)
    throw new RequestError('An email is already scheduled for this contest.', 409);
  if (prior && prior.remind_at <= now) await remove(prior.request_id);
  // Keep a stable request key for retries if an upstream response is lost.
  const retry = prior && prior.remind_at > now && !prior.message_id;
  if (retry) check(prior.remind_at === at, 'Retry the original reminder time first.', 409);
  const key = retry ? prior.request_id : crypto.randomUUID();
  if (!retry) {
    const lock = await db
      .prepare(
        `INSERT OR IGNORE INTO contest_alerts
      (owner,contest_id,start_time,remind_at,request_id,created)
      SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM contest_alerts WHERE owner=? AND created>?)<25`,
      )
      .bind(owner, id, contest.start, at, key, now, owner, now - 86400000)
      .run();
    check(
      lock.meta.changes === 1,
      'Check your existing alerts before scheduling another reminder.',
      409,
    );
  }
  let result;
  try {
    result = await sendRequest(
      env,
      '',
      {
        from: env.REMINDER_FROM,
        to: [email],
        subject:
          contest.platform +
          ' · ' +
          contest.title.replace(/[\r\n]+/g, ' ') +
          ' starts in ' +
          body.lead +
          ' min',
        text:
          contest.title +
          ' starts at ' +
          new Date(contest.start).toUTCString() +
          '.\n\nOpen the contest\n' +
          contest.url +
          '\n\nYou requested this one-time reminder on CodeTrack. Check the contest page for schedule changes.',
        scheduled_at: new Date(at).toISOString(),
      },
      'codetrack-' + key,
    );
  } catch (err) {
    if (err instanceof RequestError) await remove(key);
    throw err;
  }
  check(result?.id, 'Email confirmation pending. Retry the same reminder.', 502);
  await db
    .prepare('UPDATE contest_alerts SET message_id=? WHERE owner=? AND contest_id=? AND request_id=?')
    .bind(result.id, owner, id, key)
    .run();
  return privateResponse({ alert: { contest_id: id, remind_at: at, start_time: contest.start } });
}
export async function accountRoute(request, env, getSchedule) {
  try {
    const { pathname, origin } = new URL(request.url);
    // The hosting gateway supplies both headers after successful sign-in.
    const owner = request.headers.get('oai-authenticated-user-id');
    const email = request.headers.get('oai-authenticated-user-email');
    const emailReady = Boolean(env.RESEND_API_KEY && env.REMINDER_FROM);
    if (request.method === 'GET' && pathname === '/api/account') {
      if (!owner || !email) return privateResponse({ account: null, emailReady });
      return await readAccount(env.DB, owner, email, emailReady);
    }
    check(owner && email, 'Sign in to sync your account.', 401);
    check(request.method === 'POST', 'Unsupported method.', 405);
    check(
      request.headers.get('origin') === origin &&
        request.headers.get('x-codetrack') === '1' &&
        request.headers.get('content-type')?.split(';')[0] === 'application/json',
      'Invalid request origin.',
      403,
    );
    check(Number(request.headers.get('content-length')) <= 65536, 'Request too large.', 413);
    const raw = await request.text();
    check(raw.length <= 65536, 'Request too large.', 413);
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      throw new RequestError('Expected a JSON request.');
    }
    check(body?.owner === owner, 'Your account changed. Reload the page.', 403);
    if (pathname === '/api/account/items') return await writeItem(env.DB, owner, body);
    if (pathname === '/api/account/alerts') {
      check(emailReady, 'Email delivery is waiting for a verified sender.', 503);
      return await setAlert(env, owner, email, body, getSchedule);
    }
    return privateResponse({ error: 'Unknown account route.' }, 404);
  } catch (error) {
    if (error instanceof RequestError) return privateResponse({ error: error.message }, error.status);
    return privateResponse(
      { error: 'Unable to confirm your changes. Check your connection and retry.' },
      503,
    );
  }
}
