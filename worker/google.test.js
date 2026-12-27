import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanEntry, connectGoogle, loginFailure } from '../src/main/resources/static/google-sync.js';

const question = {
  id: 'a1',
  url: 'https://leetcode.com/problems/two-sum/',
  date: 100,
  title: 'Two Sum',
  topic: 'C++ STL',
  notes: 'Map values to indices',
  reviewed: false,
};
test('items sync only known fields and reconstruct official contest and revision links', () => {
  const bookmark = {
    id: 'Codeforces:123',
    title: 'Contest',
    start: 100,
    end: 200,
    url: 'https://invalid.example',
  };
  assert.equal(cleanEntry('saved', bookmark).url, 'https://codeforces.com/contest/123');
  assert.equal(cleanEntry('saved', { ...bookmark, id: 'Other:123' }), null);
  assert.deepEqual(cleanEntry('questions', { ...question, email: 'discard', version: 'old' }), {
    ...question,
    platform: 'LeetCode',
  });
  assert.equal(cleanEntry('questions', { ...question, url: 'javascript:void(0)' }), null);
  assert.equal(cleanEntry('progress', { id: 'Trees', done: true, weakness: 'x'.repeat(1501) }), null);
  assert.equal(cleanEntry('progress', { id: 'unlisted', done: false, weakness: '' }), null);
  assert.match(loginFailure({ code: 'auth/popup-blocked' }), /pop-ups/);
});

function fakeSdk() {
  const records = new Map(),
    callbacks = [];
  let changed;
  const auth = { currentUser: null };
  const sdk = {
    initializeApp: () => ({}),
    getAuth: () => auth,
    getFirestore: () => ({}),
    GoogleAuthProvider: class {
      setCustomParameters() {}
    },
    collection: (_, ...parts) => parts.join('/'),
    doc: (collection, id) => collection + '/' + id,
    signInWithPopup: () => change('alice'),
    signOut: () => change(null),
    onAuthStateChanged: (_, fn) => {
      changed = fn;
      fn(null);
      return () => {};
    },
    onSnapshot: (path, opts, emit) => {
      callbacks.push({ path, emit });
      return () => {};
    },
    runTransaction: (_, task) =>
      task({
        get: async (key) => ({ exists: () => records.has(key), data: () => records.get(key) }),
        set: (key, value) => records.set(key, value),
        delete: (key) => records.delete(key),
      }),
  };
  function change(uid) {
    auth.currentUser = uid ? { uid, email: uid + '@example.org' } : null;
    changed(auth.currentUser);
  }
  return { sdk, records, change, callbacks };
}

test('Google accounts see only their own items, reject stale writes, and ignore delayed updates after sign-out', async () => {
  const { sdk, records, change, callbacks } = fakeSdk();
  let current;
  const session = await connectGoogle(
    {},
    (s) => {
      current = s;
    },
    sdk,
  );
  assert.equal(current.account, null);
  await session.login();
  const [alice] = callbacks;
  assert.equal(alice.path, 'codetrackUsers/alice/items');
  const put = { op: 'put', kind: 'questions', item: question };
  const created = await session.write('alice', put);
  const emit = () =>
    alice.emit({
      metadata: {},
      docs: [{ id: 'questions_a1', data: () => records.get(alice.path + '/questions_a1') }],
    });
  emit();
  assert.equal(current.items[0].item.notes, question.notes);
  await assert.rejects(session.write('alice', put), { status: 409 });
  const edited = await session.write('alice', {
    ...put,
    item: { ...question, notes: 'New' },
    version: created.item.version,
  });
  await assert.rejects(
    session.write('alice', { op: 'delete', kind: 'questions', id: 'a1', version: created.item.version }),
    { status: 409 },
  );
  change('bob');
  emit();
  assert.equal(current.account.owner, 'bob');
  assert.equal(current.items.length, 0);
  await assert.rejects(session.write('alice', put), { status: 401 });
  await session.logout();
  emit();
  assert.equal(current.account, null);
  change('alice');
  await session.write('alice', {
    op: 'delete',
    kind: 'questions',
    id: 'a1',
    version: edited.item.version,
  });
  assert.equal(records.size, 0);
  session.dispose();
});
