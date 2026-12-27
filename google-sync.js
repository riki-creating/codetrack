import { contest, problemLink, revisionTopics } from './model.js';

// Load the browser SDK only on the Pages deployment with a registered web app.
async function loadSDK() {
  const base = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const [core, identity, store] = await Promise.all([
    import(base + 'firebase-app.js'),
    import(base + 'firebase-auth.js'),
    import(base + 'firebase-firestore.js'),
  ]);
  return { ...core, ...identity, ...store };
}

function error(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function validText(s, max) {
  return typeof s === 'string' && s.length <= max;
}

// Normalize fields on both sides of a sync. Never use a stored contest URL.
export function cleanEntry(kind, item) {
  if (!item || typeof item.id !== 'string') return null;
  const { id } = item;
  switch (kind) {
    case 'saved': {
      const [platform, slug] = id.split(':');
      const row = contest(platform, slug, item.title, item.start, item.end);
      return row?.id === id && validText(row.title, 500) ? row : null;
    }
    case 'progress':
      if (
        !revisionTopics.includes(id) ||
        typeof item.done !== 'boolean' ||
        !validText(item.weakness, 1500)
      )
        return null;
      return { id, done: item.done, weakness: item.weakness };
    case 'questions': {
      const link = problemLink(item.url);
      if (
        !link ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(id) ||
        !revisionTopics.includes(item.topic) ||
        !validText(item.title, 180) ||
        !item.title.trim() ||
        !validText(item.notes, 8000) ||
        !Number.isSafeInteger(item.date) ||
        item.date <= 0 ||
        item.date > 8640000000000000 ||
        typeof item.reviewed !== 'boolean'
      )
        return null;
      return {
        id,
        ...link,
        title: item.title,
        topic: item.topic,
        notes: item.notes,
        date: item.date,
        reviewed: item.reviewed,
      };
    }
    default:
      return null;
  }
}

function decode(snapshot) {
  const { kind, item, version } = snapshot.data();
  const value = cleanEntry(kind, item);
  if (!value || snapshot.id !== kind + '_' + value.id || typeof version !== 'string' || !version)
    throw error('Unable to load one of your entries. No local items were removed.');
  return { kind, item: { ...value, version } };
}

export function loginFailure(e) {
  switch (e.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in cancelled. Your local entries are unchanged.';
    case 'auth/popup-blocked':
      return 'Allow pop-ups for CodeTrack and try again.';
    case 'auth/network-request-failed':
      return 'Check your connection and try signing in again.';
    case 'auth/unauthorized-domain':
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled for this site yet.';
    default:
      return 'Could not sign in. Please try again or continue as a guest.';
  }
}

export async function connectGoogle(config, listen, sdk) {
  sdk ||= await loadSDK();
  const app = sdk.initializeApp(config, 'codetrack-pages');
  const auth = sdk.getAuth(app);
  const db = sdk.getFirestore(app);
  const entries = (uid) => sdk.collection(db, 'codetrackUsers', uid, 'items');
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  let stop,
    generation = 0;

  function verify(uid) {
    if (!uid || auth.currentUser?.uid !== uid) throw error('Your account changed. Sign in again.', 401);
  }
  function subscribe(user, reset = true) {
    const ticket = ++generation;
    stop?.();
    if (!user) {
      listen({ account: null, items: [] });
      return;
    }
    const { uid, email } = user;
    const account = { owner: uid, email: email || 'Google account' };
    const current = () => ticket === generation && auth.currentUser?.uid === uid;
    if (reset) listen({ account, items: [], loading: true });
    let offline;
    const fail = () => {
      clearTimeout(offline);
      if (current()) listen({ account, failed: true });
    };
    const unsubscribe = sdk.onSnapshot(
      entries(uid),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (!current() || snapshot.metadata.hasPendingWrites) return;
        // Never replace a user's data with an unconfirmed (possibly empty) offline snapshot.
        clearTimeout(offline);
        if (snapshot.metadata.fromCache) {
          offline = setTimeout(fail, 5000);
          return;
        }
        try {
          const items = snapshot.docs.map(decode);
          listen({ account, items });
        } catch {
          fail();
        }
      },
      fail,
    );
    stop = () => {
      clearTimeout(offline);
      unsubscribe();
    };
  }
  const observe = sdk.onAuthStateChanged(auth, (user) => subscribe(user));
  return {
    login: () => sdk.signInWithPopup(auth, provider),
    logout: () => sdk.signOut(auth),
    retry: () => subscribe(auth.currentUser, false),
    dispose() {
      generation++;
      stop?.();
      observe();
    },
    async write(uid, { op, kind, id, item, version }) {
      verify(uid);
      const key = item?.id ?? id;
      if (
        !['saved', 'progress', 'questions'].includes(kind) ||
        !key ||
        typeof key !== 'string' ||
        key.includes('/') ||
        !['put', 'delete'].includes(op) ||
        (id && key !== id)
      )
        throw error('Invalid entry.');
      const ref = sdk.doc(entries(uid), kind + '_' + key);
      const value = op === 'put' ? cleanEntry(kind, item) : null;
      if (op === 'put' && !value) throw error('Check this entry and its note length, then try again.');
      const next = crypto.randomUUID();
      const result = await sdk.runTransaction(db, async (tx) => {
        verify(uid);
        const old = await tx.get(ref);
        verify(uid);
        if (
          (old.exists() ? old.data().version !== version : !!version) ||
          (op === 'delete' && !old.exists())
        ) {
          throw error(
            'This entry changed on another device. Review the latest version and try again.',
            409,
          );
        }
        if (op === 'delete') {
          tx.delete(ref);
          return { deleted: true };
        }
        tx.set(ref, { kind, item: value, version: next });
        return { item: { ...value, version: next } };
      });
      verify(uid);
      return result;
    },
  };
}
