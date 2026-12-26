import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountRoute } from './account.js';
import {
  problemLink,
  revisionTopics,
  progressSummary,
  mergeProgress,
} from '../src/main/resources/static/model.js';

const origin = 'https://app.example.org';
const fixture = {
  id: 'Codeforces:777',
  platform: 'Codeforces',
  title: 'Winter round',
  url: 'https://codeforces.com/contest/777',
  start: Date.now() + 86400000,
  end: Date.now() + 90000000,
};
const sample = {
  id: 'q-1',
  topic: 'Number Theory',
  title: 'Pairs',
  url: 'https://codeforces.com/problemset/problem/4/A',
  notes: 'Count each pair once.',
  date: Date.now(),
  reviewed: false,
};
function sandbox(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const filename of readdirSync('drizzle')
    .filter((n) => n.endsWith('.sql'))
    .sort())
    db.exec(readFileSync('drizzle/' + filename, 'utf8'));
  const env = {
    DB: {
      prepare(sql) {
        const st = db.prepare(sql);
        return {
          bind: (...values) => ({
            first: async () => st.get(...values),
            all: () => ({ results: st.all(...values) }),
            run: async () => ({ meta: st.run(...values) }),
          }),
        };
      },
      batch: async (statements) => statements.map((stmt) => stmt.all()),
    },
  };
  async function call(owner, path = '', body, source = origin) {
    const headers = owner
      ? { 'oai-authenticated-user-id': owner, 'oai-authenticated-user-email': owner + '@example.org' }
      : {};
    if (body)
      Object.assign(headers, { 'content-type': 'application/json', 'x-codetrack': '1', origin: source });
    const req = new Request(origin + '/api/account' + path, {
      headers,
      method: body ? 'POST' : 'GET',
      body: body ? JSON.stringify({ owner, ...body }) : undefined,
    });
    const res = await accountRoute(req, env, async () => [fixture]);
    assert.match(res.headers.get('Cache-Control'), /no-store/);
    return { status: res.status, ...(await res.json()) };
  }
  return { call, env };
}
test('catalog has 20 unique topics, recognizes platform domains, and refuses unsafe links', () => {
  assert.equal(new Set(revisionTopics).size, 20);
  assert.equal(problemLink('leetcode.com/problems/two-sum/').platform, 'LeetCode');
  assert.equal(problemLink('https://cses.fi/problemset/task/1094').platform, 'CSES');
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,hi',
    'https://user@site.test/path',
    'invalid',
  ])
    assert.equal(problemLink(url), null);
});
test('guest mode has no access to account writes and rejects cross-origin requests', async (t) => {
  const { call } = sandbox(t);
  assert.equal((await call(null)).account, null);
  const create = { op: 'put', kind: 'questions', item: sample };
  assert.equal((await call(null, '/items', create)).status, 401);
  assert.equal((await call('alex', '/items', create, 'https://wrong.example.org')).status, 403);
  assert.equal((await call('alex', '/items', { ...create, owner: 'different' })).status, 403);
});
test('the same login sees all record types across requests, and other accounts stay separate', async (t) => {
  const { call } = sandbox(t);
  for (const [kind, item] of Object.entries({
    saved: fixture,
    log: { id: 'p1', name: 'Pairs', platform: 'CSES', topic: 'Trees', solved: true, date: Date.now() },
    questions: sample,
  })) {
    const saved = await call('alex', '/items', { kind, op: 'put', item });
    assert.equal(saved.status, 200);
    assert.ok(saved.item.version);
  }
  const otherDevice = await call('alex');
  assert.equal(otherDevice.items.length, 3);
  assert.equal(otherDevice.items.find((x) => x.kind === 'questions').item.notes, sample.notes);
  assert.deepEqual((await call('blair')).items, []);
  const { item } = otherDevice.items.find((x) => x.kind === 'questions');
  const remove = { op: 'delete', kind: 'questions', id: item.id, version: item.version };
  assert.equal((await call('blair', '/items', remove)).status, 409);
  assert.equal((await call('alex', '/items', remove)).status, 200);
  assert.equal((await call('alex')).items.length, 2);
});
test('version checks protect newer notes from stale edits, deletion and resurrection', async (t) => {
  const { call } = sandbox(t);
  const create = { op: 'put', kind: 'questions', item: sample };
  const before = await call('alex', '/items', create);
  const edit = {
    ...create,
    item: { ...sample, notes: 'Revised', reviewed: true },
    version: before.item.version,
  };
  const after = await call('alex', '/items', edit);
  assert.equal(after.status, 200);
  assert.equal((await call('alex', '/items', edit)).status, 409);
  const remove = { op: 'delete', kind: 'questions', id: sample.id, version: before.item.version };
  assert.equal((await call('alex', '/items', remove)).status, 409);
  assert.equal((await call('alex', '/items', { ...remove, version: after.item.version })).status, 200);
  assert.equal((await call('alex', '/items', edit)).status, 409);
});
test('server validates revision fields and reconstructs contest links', async (t) => {
  const { call } = sandbox(t);
  for (const data of [
    { url: 'javascript:alert(1)' },
    { topic: 'invalid' },
    { notes: 'n'.repeat(8001) },
  ]) {
    const response = await call('alex', '/items', {
      op: 'put',
      kind: 'questions',
      item: { ...sample, ...data },
    });
    assert.equal(response.status, 400);
  }
  const bookmark = await call('alex', '/items', {
    op: 'put',
    kind: 'saved',
    item: { ...fixture, url: 'https://wrong.example.org' },
  });
  assert.equal(bookmark.item.url, fixture.url);
});
test('notifications stay disabled until a sender has been configured', async (t) => {
  const { call } = sandbox(t);
  assert.equal((await call('alex')).emailReady, false);
  assert.equal(
    (await call('alex', '/alerts', { id: fixture.id, op: 'schedule', lead: 30 })).status,
    503,
  );
});
test('simulated email uses only the signed-in address and real round, blocks duplicates and allows cancellation', async (t) => {
  const { call, env } = sandbox(t);
  env.RESEND_API_KEY = 'test-placeholder';
  env.REMINDER_FROM = 'demo@example.org';
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    sent.push([url, JSON.parse(options.body)]);
    return Response.json({ id: 'fake-1' });
  });
  const alert = {
    op: 'schedule',
    id: fixture.id,
    lead: 30,
    to: 'different@example.org',
    title: 'Invalid',
  };
  assert.equal((await call('alex', '/alerts', alert)).status, 200);
  assert.equal((await call('alex', '/alerts', alert)).status, 409);
  assert.equal(sent.length, 1);
  const [url, data] = sent[0];
  assert.equal(url, 'https://api.resend.com/emails');
  assert.deepEqual(data.to, ['alex@example.org']);
  assert.ok(data.subject.includes(fixture.title));
  assert.equal(Date.parse(data.scheduled_at), fixture.start - 1800000);
  const cancel = { op: 'cancel', id: fixture.id };
  assert.equal((await call('blair', '/alerts', cancel)).status, 404);
  assert.equal((await call('alex')).alerts.length, 1);
  assert.equal((await call('alex', '/alerts', cancel)).status, 200);
  assert.equal(sent.at(-1)[0], 'https://api.resend.com/emails/fake-1/cancel');
  assert.deepEqual((await call('alex')).alerts, []);
});
test('the checklist follows the requested learning order and scores every topic once', () => {
  assert.deepEqual(revisionTopics, [
    'C++ STL',
    'Searching & Sorting',
    'Prefix Sums & Difference Arrays',
    'Stacks, Queues & Deques',
    'Bit Manipulation',
    'Two Pointers',
    'Sliding Window',
    'Adv. Binary Search',
    'Greedy',
    'Ad-Hoc & Patterns',
    'Number Theory',
    'Combinatorics',
    'Probability & Expectation',
    'Recursion & Backtracking',
    'Trees',
    'Graphs',
    'Dynamic Programming',
    'Tries',
    'Segment Trees',
    'String Hashing',
  ]);
  const items = revisionTopics.map((id) => ({ id, done: true, weakness: '' }));
  for (let n = 0; n <= 20; n++) {
    const summary = progressSummary(items.slice(0, n));
    assert.deepEqual(summary, { total: 20, done: n, remaining: 20 - n, noted: 0, percent: n * 5 });
  }
  assert.equal(progressSummary([items[0], items[0], { id: 'unlisted', done: true }]).percent, 5);
});

test('checking or unchecking a topic preserves its weakness and works across devices', async (t) => {
  const { call } = sandbox(t);
  const item = {
    id: 'Prefix Sums & Difference Arrays',
    done: false,
    weakness: 'Review inclusive endpoints.',
  };
  const save = (entry) =>
    call('alex', '/items', { op: 'put', kind: 'progress', item: entry, version: entry.version });
  const created = await save(item);
  assert.equal(created.status, 200);
  const otherDevice = (await call('alex')).items[0];
  assert.equal(otherDevice.kind, 'progress');
  const checked = await save({ ...otherDevice.item, done: true });
  assert.equal(checked.item.weakness, item.weakness);
  assert.equal(progressSummary([checked.item]).percent, 5);
  assert.equal((await save({ ...otherDevice.item, weakness: 'stale' })).status, 409);
  assert.equal((await call('other')).items.length, 0);
  const undone = await save({ ...checked.item, done: false });
  assert.equal(undone.item.weakness, item.weakness);
  assert.equal(progressSummary([undone.item]).noted, 1);
  const cleared = await save({ ...undone.item, weakness: '' });
  assert.equal(progressSummary([cleared.item]).noted, 0);
});

test('progress rejects unknown topics and invalid notes', async (t) => {
  const { call } = sandbox(t);
  for (const bad of [{ id: 'Other' }, { done: 1 }, { weakness: 'z'.repeat(1501) }, { weakness: null }]) {
    const item = { id: 'Trees', done: false, weakness: '', ...bad };
    assert.equal((await call('alex', '/items', { op: 'put', kind: 'progress', item })).status, 400);
  }
});
test('moving guest progress retains both sets of notes and completed topics', () => {
  const guest = { id: 'Tries', weakness: 'prefix counts', done: true };
  const cloud = { id: 'Tries', weakness: 'deletion', done: false, version: 'v1' };
  const merged = mergeProgress(cloud, guest);
  assert.equal(merged.done, true);
  assert.equal(merged.weakness, 'deletion\n\nprefix counts');
  assert.deepEqual(mergeProgress(merged, guest), merged);
  assert.equal(mergeProgress(cloud, { ...guest, weakness: 'tion' }).weakness, 'deletion\n\ntion');
});
