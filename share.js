/* Moves progress between devices with a link the learner emails to themselves.
   The link holds the progress itself (after the #, which browsers never send to the website),
   so there is no account and nothing is stored online. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const KEYS = ['progress', 'level', 'name', 'draft', 'streak', 'daily', 'cards', 'dialect', 'theme', 'dark', 'savedAt'];
const parse = (text, d) => { try { return JSON.parse(text) ?? d; } catch { return d; } };
const num = v => Math.max(0, Number(v) || 0);
const isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);

document.addEventListener('hola:changed', () => { try { localStorage.setItem('hola:savedAt', Date.now()); } catch {} });

/* ---------- reading and writing this browser's copy ---------- */
function readLocal() {
  const state = {};
  for (const k of KEYS) { let v = null; try { v = localStorage.getItem('hola:' + k); } catch {} if (v !== null) state[k] = k === 'name' ? v : parse(v, undefined); }
  return check(state);
}
function writeLocal(state) {
  for (const k of KEYS) state[k] === undefined ? localStorage.removeItem('hola:' + k) : localStorage.setItem('hola:' + k, k === 'name' ? state[k] : JSON.stringify(state[k]));
}
// A link can be edited by anyone, so only values of the expected kind are let through.
function check(s) {
  const out = {}, list = Array.isArray(s.progress) ? s.progress : [];
  out.progress = LEVELS.map((_, i) => Math.min(LESSONS_PER_LEVEL, Math.floor(num(list[i]))));
  if (LEVELS[s.level]) out.level = Number(s.level);
  if (typeof s.name === 'string' && s.name) out.name = s.name.slice(0, 24);
  if (s.draft && typeof s.draft === 'object') out.draft = s.draft; // script.js checks it before using it
  if (s.streak && isDay(s.streak.last)) out.streak = { n: Math.floor(num(s.streak.n)), last: s.streak.last };
  if (s.daily && isDay(s.daily.date)) out.daily = { date: s.daily.date, n: Math.floor(num(s.daily.n)) };
  if (s.cards && typeof s.cards === 'object') {
    out.cards = {};
    for (const [word, c] of Object.entries(s.cards)) if (c && isDay(c.next) && num(c.interval) > 0) out.cards[word] = { ease: Math.max(1.3, num(c.ease)), interval: num(c.interval), reps: num(c.reps), next: c.next };
  }
  if (['es-LA', 'es-ES'].includes(s.dialect)) out.dialect = s.dialect;
  if (typeof s.theme === 'string') out.theme = s.theme.slice(0, 20);
  if (typeof s.dark === 'boolean') out.dark = s.dark;
  out.savedAt = num(s.savedAt);
  return out;
}

// Finished lessons are never lost: each level keeps the higher count. The rest comes from the copy that changed last.
function merge(a, b) {
  const [newer, older] = a.savedAt >= b.savedAt ? [a, b] : [b, a], out = { ...older, ...newer };
  if (!newer.draft) delete out.draft; // the newer copy has finished or left that lesson
  out.progress = a.progress.map((n, i) => Math.max(n, b.progress[i]));
  const later = (k, day) => { const x = newer[k], y = older[k]; if (x && y) out[k] = x[day] === y[day] ? (x.n >= y.n ? x : y) : x[day] > y[day] ? x : y; };
  later('streak', 'last'); later('daily', 'date');
  if (a.cards || b.cards) out.cards = { ...older.cards, ...newer.cards };
  return out;
}

const isBlank = s => !s.draft && !s.progress.some(Boolean) && !Object.keys(s.cards || {}).length;

/* ---------- the link ---------- */
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function pack(state) {
  let bytes = new TextEncoder().encode(JSON.stringify(state)), kind = '0';
  if (window.CompressionStream) { bytes = await through(bytes, new CompressionStream('gzip')); kind = '1'; }
  return kind + btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function unpack(code) {
  if (code.length > 20000) throw new Error('too long');
  let bytes = Uint8Array.from(atob(code.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  if (code[0] === '1') bytes = await through(bytes, new DecompressionStream('gzip'));
  const state = JSON.parse(new TextDecoder().decode(bytes));
  if (!state || !Array.isArray(state.progress)) throw new Error('not progress');
  return check(state);
}
const codeIn = text => (text.match(/#p=([\w-]+)/) || [])[1];
async function bringIn(code) {
  try {
    const here = readLocal(); if (isBlank(here)) here.savedAt = 0; // a new device must not count as the newer copy
    writeLocal(merge(here, await unpack(code)));
  }
  catch (error) { console.warn(error); notify('That link didn’t work. Copy the whole link from your email and try again.'); return false; }
  document.dispatchEvent(new Event('hola:synced'));
  notify('Your progress is here! Pick up where you left off.');
  return true;
}
async function openedFromLink() {
  const code = codeIn(location.hash); if (!code) return;
  history.replaceState(null, '', location.pathname + location.search); // so a refresh doesn't bring it in again
  await bringIn(code);
}

/* ---------- the window ---------- */
const box = $('#shareModal'), paste = $('#pasteLink'); let link = '';
function setBox(open) { box.classList.toggle('open', open); box.setAttribute('aria-hidden', !open); if (!open) $('#shareBtn').focus({ preventScroll: true }); }
const makeLink = async () => `${location.protocol === 'file:' ? 'https://bvoyage812-ui.github.io/learn-spanish/' : location.origin + location.pathname}#p=${await pack(readLocal())}`;
$('#shareBtn').onclick = async () => {
  link = await makeLink();
  const subject = encodeURIComponent('My Spanish progress'), body = encodeURIComponent(`Open this link on your other phone or computer to continue there:\n\n${link}\n\nFor the Hola app on your Home Screen: copy the link, then in the app tap “Email my progress to myself” and paste it at the bottom.\n\nPoco a poco!`);
  $('#mailGmail').href = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
  $('#mailOther').href = `mailto:?subject=${subject}&body=${body}`;
  paste.value = ''; setBox(true); $('#mailGmail').focus();
};
$('#copyLink').onclick = async () => {
  try { await navigator.clipboard.writeText(link); notify('Link copied. Paste it into an email to yourself.'); }
  catch { paste.value = link; paste.select(); notify('Copy the link from the box below.'); }
};
$('#pasteForm').onsubmit = async event => {
  event.preventDefault(); const code = codeIn(paste.value);
  if (!code) notify('Paste the whole link from your email.'); else if (await bringIn(code)) setBox(false);
};
$('#closeShare').onclick = () => setBox(false);
box.onclick = event => { if (event.target === box) setBox(false); };
document.addEventListener('keydown', event => { if (event.key === 'Escape' && box.classList.contains('open')) setBox(false); });

/* ---------- the Home Screen app ----------
   An iPhone keeps the app's storage apart from Safari's, and an emailed link opens in Safari.
   So progress goes into the app by copy and paste: copied in Safari, pasted once in the app. */
const inApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(navigator.userAgent);
const appBox = $('#appModal'), welcome = $('#appWelcome'); let appLink = '';
function setAppBox(open) { appBox.classList.toggle('open', open); appBox.setAttribute('aria-hidden', !open); open ? $('#closeApp').focus() : $('#appBtn').focus({ preventScroll: true }); }
$('#appBar').hidden = inApp || !(isIOS || isAndroid);
document.querySelectorAll('[data-ios]').forEach(step => { step.hidden = !isIOS; });
document.querySelectorAll('[data-android]').forEach(step => { step.hidden = isIOS; });
$('#appBtn').onclick = async () => {
  const blank = isBlank(readLocal()); appLink = await makeLink(); // made now, because Safari only allows copying straight after a tap
  $('#stepCopy').hidden = $('#stepPaste').hidden = blank; $('#copyForApp').textContent = 'Copy my progress';
  setAppBox(true);
};
$('#copyForApp').onclick = async () => {
  try { await navigator.clipboard.writeText(appLink); $('#copyForApp').textContent = 'Copied ✓'; }
  catch { notify('Copying didn’t work. Use “Email my progress to myself” instead.'); }
};
$('#closeApp').onclick = () => setAppBox(false);
appBox.onclick = event => { if (event.target === appBox) setAppBox(false); };
document.addEventListener('keydown', event => { if (event.key === 'Escape' && appBox.classList.contains('open')) setAppBox(false); });

const welcomed = () => { welcome.hidden = true; try { localStorage.setItem('hola:welcomed', '1'); } catch {} };
if (inApp) {
  navigator.storage?.persist?.().catch(() => {}); // asks the phone not to clear it when space runs low
  let seen = null; try { seen = localStorage.getItem('hola:welcomed'); } catch {}
  welcome.hidden = !!seen || !isBlank(readLocal());
  document.addEventListener('hola:synced', welcomed);
}
$('#startFresh').onclick = welcomed;
$('#pasteProgress').onclick = async () => {
  let text = ''; try { text = await navigator.clipboard.readText(); } catch {}
  const code = codeIn(text); if (code) { await bringIn(code); return; }
  await $('#shareBtn').onclick(); paste.focus(); // no permission, or something else was copied: paste by hand
  notify('Copy your progress in Safari first, then paste it here.');
};

addEventListener('hashchange', openedFromLink);
openedFromLink();
})();
