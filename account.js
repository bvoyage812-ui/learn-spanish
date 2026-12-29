/* Saves the learner's progress to their Google account, so it follows them to any device.
   Uses Firebase (free plan). The values in FIREBASE_CONFIG are public by design; firestore.rules
   is what keeps each person's progress private. While FIREBASE_CONFIG is null the sign-in stays hidden. */
(() => {
'use strict';
const FIREBASE_CONFIG = null;
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';

const $ = s => document.querySelector(s);
const bar = $('#saveBar'), note = $('#saveText'), signIn = $('#signInBtn'), signOut = $('#signOutBtn');

/* ---------- what is saved in this browser ---------- */
const KEYS = ['progress', 'level', 'name', 'draft', 'streak', 'daily', 'cards', 'dialect', 'theme', 'dark', 'savedAt', 'resetAt'];
const raw = k => { try { return localStorage.getItem('hola:' + k); } catch { return null; } };
const parse = (text, d) => { try { return JSON.parse(text) ?? d; } catch { return d; } };
function readLocal() {
  const state = {};
  KEYS.forEach(k => { const v = raw(k); if (v !== null) state[k] = v; });
  return state;
}
function writeLocal(state) {
  try { KEYS.forEach(k => state[k] === undefined ? localStorage.removeItem('hola:' + k) : localStorage.setItem('hola:' + k, state[k])); } catch {}
}
const same = (a, b) => KEYS.every(k => a[k] === b[k]);

/* ---------- joining two copies ----------
   Finished lessons are never lost: each level keeps the higher count. Everything else comes from
   the copy that changed last. After a reset, the copy that was reset replaces the older one. */
function merge(a, b) {
  const time = (s, k) => Number(s[k]) || 0;
  if (time(a, 'resetAt') !== time(b, 'resetAt')) return { ...(time(a, 'resetAt') > time(b, 'resetAt') ? a : b) };
  const [newer, older] = time(a, 'savedAt') >= time(b, 'savedAt') ? [a, b] : [b, a];
  const out = { ...older, ...newer };
  if (newer.draft === undefined) delete out.draft; // the newer copy finished that lesson
  const both = (k, d) => [parse(newer[k], d), parse(older[k], d)];
  const [p, q] = both('progress', []);
  if (Array.isArray(p) && Array.isArray(q) && p.length + q.length) out.progress = JSON.stringify(Array.from({ length: Math.max(p.length, q.length) }, (_, i) => Math.max(Number(p[i]) || 0, Number(q[i]) || 0)));
  const latest = (k, day) => {
    const [x, y] = both(k, {}), dx = x[day] || '', dy = y[day] || '';
    if (newer[k] !== undefined || older[k] !== undefined) out[k] = JSON.stringify(dx === dy ? ((Number(x.n) || 0) >= (Number(y.n) || 0) ? x : y) : dx > dy ? x : y);
  };
  latest('streak', 'last'); latest('daily', 'date');
  const [c, d] = both('cards', {});
  if (newer.cards !== undefined || older.cards !== undefined) {
    const cards = {};
    [...new Set([...Object.keys(c), ...Object.keys(d)])].forEach(word => { cards[word] = c[word] && (c[word].interval > 0 || !d[word]) ? c[word] : d[word]; });
    out.cards = JSON.stringify(cards);
  }
  return out;
}

document.addEventListener('hola:changed', () => {
  try { localStorage.setItem('hola:savedAt', Date.now()); } catch {}
  if (user) queueSync();
});

/* ---------- the account ---------- */
let user = null, fb = null, loading, timer, running = false, again = false;

async function load() {
  loading ||= (async () => {
    const [app, auth, store] = await Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(`${SDK}firebase-${n}.js`)));
    const instance = app.initializeApp(FIREBASE_CONFIG);
    fb = { auth, store, session: auth.getAuth(instance), db: store.getFirestore(instance) };
    auth.onAuthStateChanged(fb.session, next => {
      user = next; show(user ? 'Getting your progress…' : '');
      try { localStorage.setItem('hola:account', user ? '1' : '0'); } catch {}
      if (user) sync();
    });
  })().catch(error => { loading = null; throw error; });
  return loading;
}

function show(message) {
  bar.hidden = false;
  signIn.hidden = !!user; signOut.hidden = !user;
  note.textContent = message || (user ? `Progress saved to ${user.email}` : 'Keep your progress on every phone and computer.');
}

function queueSync() { clearTimeout(timer); timer = setTimeout(sync, 800); }

// Read the account's copy, join it with this browser's, and save the result in both places.
async function sync() {
  if (!user || !fb) return;
  if (running) { again = true; return; }
  running = true; clearTimeout(timer);
  const me = user, { store, db } = fb;
  try {
    // Progress left here by a different account is not mixed into this one.
    const owner = raw('owner'), stranger = owner !== null && owner !== me.uid;
    const place = store.doc(db, 'users', me.uid);
    const joined = await store.runTransaction(db, async job => {
      const found = await job.get(place), cloud = found.exists() ? parse(found.data().state, {}) : {};
      const mine = stranger ? { progress: '[]' } : readLocal(), next = merge(mine, cloud);
      if (!found.exists() || !same(next, cloud)) job.set(place, { state: JSON.stringify(next), updatedAt: store.serverTimestamp() });
      return next;
    });
    if (user !== me) return;
    // Something may have been answered here while that was on its way.
    const now = readLocal(), final = stranger ? joined : merge(now, joined);
    try { localStorage.setItem('hola:owner', me.uid); } catch {}
    if (!same(final, now)) { writeLocal(final); document.dispatchEvent(new Event('hola:synced')); }
    if (!same(final, joined)) again = true;
    show();
  } catch (error) {
    console.warn('Could not save to the account', error);
    if (user) show('Saved on this device. It will reach your account when the connection is back.');
  } finally {
    running = false;
    if (again) { again = false; queueSync(); }
  }
}

if (!FIREBASE_CONFIG || location.protocol === 'file:') return; // Google sign-in needs a web address
show();
signIn.onclick = async () => {
  signIn.disabled = true;
  try {
    await load();
    await fb.auth.signInWithPopup(fb.session, new fb.auth.GoogleAuthProvider());
  } catch (error) {
    console.warn('Sign-in failed', error);
    const code = error && error.code;
    show(code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' ? '' :
      code === 'auth/popup-blocked' ? 'Your browser blocked the Google window. Allow pop-ups for this page, then try again.' :
      'Google sign-in didn’t work. Check your connection and try again.');
  }
  signIn.disabled = false;
};
signOut.onclick = async () => { await sync(); try { await fb.auth.signOut(fb.session); } catch { show('Sign-out didn’t work. Please try again.'); } };
addEventListener('online', sync);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); else if (user) sync(); });
// Fetch Google's code ahead of the click: browsers block a sign-in window that opens too late.
if (raw('account') === '1') { show('Checking your account…'); load().catch(() => show('You’re offline. Progress is saved on this device for now.')); }
else ['pointerenter', 'focus', 'touchstart'].forEach(type => signIn.addEventListener(type, () => load().catch(() => {}), { once: true, passive: true }));
})();
