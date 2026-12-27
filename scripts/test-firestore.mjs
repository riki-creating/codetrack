import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  doc,
  collection,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  runTransaction,
  onSnapshot,
} from 'firebase/firestore';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { connectGoogle } from '../src/main/resources/static/google-sync.js';

if (!process.env.FIRESTORE_EMULATOR_HOST) throw Error('Use a local Firestore emulator.');
const env = await initializeTestEnvironment({
  projectId: 'demo-codetrack',
  firestore: { rules: await readFile('firestore.rules', 'utf8') },
});
const asUser = (uid, provider = 'google.com') =>
  env.authenticatedContext(uid, { firebase: { sign_in_provider: provider } }).firestore();
const a = asUser('a'),
  second = asUser('a'),
  b = asUser('b');
const ref = (db) => doc(db, 'codetrackUsers/a/items/progress_Trees');
const row = {
  kind: 'progress',
  item: { id: 'Trees', done: true, weakness: 'Tree DP' },
  version: crypto.randomUUID(),
};
let session;
try {
  await assertSucceeds(setDoc(ref(a), row));
  assert.deepEqual((await getDoc(ref(second))).data(), row);
  for (const client of [b, env.unauthenticatedContext().firestore(), asUser('a', 'password')]) {
    await assertFails(getDoc(ref(client)));
    await assertFails(getDocs(collection(client, 'codetrackUsers/a/items')));
    await assertFails(setDoc(ref(client), { ...row, version: crypto.randomUUID() }));
    await assertFails(deleteDoc(ref(client)));
  }
  await assertFails(setDoc(ref(a), row));
  await assertFails(
    setDoc(ref(a), {
      ...row,
      item: { ...row.item, weakness: 'x'.repeat(1501) },
      version: crypto.randomUUID(),
    }),
  );
  const user = { uid: 'a', email: 'a@example.org' };
  const auth = { currentUser: user };
  const sdk = {
    initializeApp: () => ({}),
    getAuth: () => auth,
    getFirestore: () => a,
    GoogleAuthProvider: class {
      setCustomParameters() {}
    },
    onAuthStateChanged: (_, fn) => {
      fn(user);
      return () => {};
    },
    collection,
    doc,
    runTransaction,
    onSnapshot,
  };
  let latest;
  session = await connectGoogle(
    {},
    (data) => {
      latest = data;
    },
    sdk,
  );
  const bookmark = { id: 'Codeforces:123', title: 'Example', start: 100, end: 300 };
  const question = {
    id: 'q1',
    title: 'Example',
    date: 100,
    topic: 'Trees',
    url: 'https://example.org/task',
    notes: 'Root the tree',
    reviewed: false,
  };
  for (const [kind, item] of [
    ['saved', bookmark],
    ['questions', question],
    ['progress', { ...row.item, done: false }],
  ]) {
    const put = { op: 'put', kind, item, version: kind === 'progress' ? row.version : undefined };
    await session.write('a', put);
    const key = doc(second, 'codetrackUsers', 'a', 'items', kind + '_' + item.id);
    const snapshot = await getDoc(key);
    assert.equal(snapshot.data().item.id, item.id);
    await assert.rejects(session.write('a', put), { status: 409 });
  }
  const deadline = Date.now() + 8000;
  while (latest?.items?.length !== 3 && Date.now() < deadline)
    await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(latest?.items?.length, 3);
  assert.equal(latest.items.find((r) => r.kind === 'progress').item.weakness, 'Tree DP');
  console.log(
    'Verified all three record types, live updates, isolation, and conflicts on the Firestore emulator.',
  );
} finally {
  session?.dispose();
  await env.cleanup();
}
