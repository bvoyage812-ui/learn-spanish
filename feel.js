/* What makes the lessons pleasant to do: strings of papel picado flags that show progress,
   plucked-string sounds, and falling paper when something is finished. Used by script.js and features.js. */
const feel = (() => {
'use strict';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const COLORS = ['#e0457b', '#f2a72e', '#2a9d74', '#f46a3c', '#2f8fc4', '#7b62c9'];

/* ---------- papel picado ----------
   Draws a string of flags inside el. Each state is 'hit' (colored), 'miss' (plain) or 'todo' (faint).
   options.fresh: number of the flag that was just hung, so it swings. options.wave: all of them swing. */
const CUTS = [
  'M0 7l3.4 4.6L0 16.2l-3.4-4.6zM-7.6 5.2a1.5 1.5 0 1 0 .01 0zM7.6 5.2a1.5 1.5 0 1 0 .01 0zM-7.6 14.6a1.5 1.5 0 1 0 .01 0zM7.6 14.6a1.5 1.5 0 1 0 .01 0z',
  'M0 5.4a2 2 0 1 0 .01 0zM-4.6 9.8a2 2 0 1 0 .01 0zM4.6 9.8a2 2 0 1 0 .01 0zM0 14.2a2 2 0 1 0 .01 0zM-8.4 4l1.6 2.4-1.6 2.4L-10 6.400zM8.400 4l1.600 2.400-1.600 2.400L6.800 6.400z'
];
const EDGE = 'M-12 0H12V21l-4 5-4-5-4 5-4-5-4 5-4-5z';
function flags(el, states, { fresh = -1, wave = false, sag = 9, label = '' } = {}) {
  const n = states.length, pitch = 29, width = n * pitch + 6, top = 2;
  const body = states.map((state, i) => {
    const t = (i + .5) / n, y = top + 4 * sag * t * (1 - t), tilt = Math.atan(4 * sag * (1 - 2 * t) / width) * 180 / Math.PI;
    const moving = i === fresh ? ' hang' : wave && state !== 'todo' ? ' wave' : '';
    return `<g transform="translate(${(3 + (i + .5) * pitch).toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})"><path class="flag ${state}${moving}" style="--c:${COLORS[i % COLORS.length]};--i:${i}" fill-rule="evenodd" d="${EDGE}${state === 'hit' ? CUTS[i % 2] : ''}"/></g>`;
  }).join('');
  el.classList.add('flags');
  el.innerHTML = `<svg viewBox="0 0 ${width} ${top + sag + 30}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path class="string" d="M0 ${top}Q${width / 2} ${top + 2 * sag} ${width} ${top}"/>${body}</svg>`;
}
// A string of `total` flags with the first `done` hung.
const count = (el, done, total, options) => flags(el, Array.from({ length: total }, (_, i) => i < done ? 'hit' : 'todo'), options);

/* ---------- sounds ----------
   Made in the browser, so there is nothing to download. Kept on this device only. */
let on = true, audio = null;
try { on = localStorage.getItem('hola:sound') !== 'off'; } catch {}
function pluck(hz, after = 0, loud = .2, ring = .7) {
  const at = audio.currentTime + after + .01, out = audio.createGain(), soft = audio.createBiquadFilter();
  soft.type = 'lowpass'; soft.frequency.setValueAtTime(hz * 7, at); soft.frequency.exponentialRampToValueAtTime(hz * 1.5, at + ring * .6);
  out.gain.setValueAtTime(.0001, at); out.gain.exponentialRampToValueAtTime(loud, at + .006); out.gain.exponentialRampToValueAtTime(.0001, at + ring);
  soft.connect(out).connect(audio.destination);
  for (const [type, times] of [['triangle', 1], ['sawtooth', 1.002]]) {
    const string = audio.createOscillator(), level = audio.createGain();
    string.type = type; string.frequency.value = hz * times; level.gain.value = type === 'triangle' ? 1 : .22;
    string.connect(level).connect(soft); string.start(at); string.stop(at + ring + .05);
  }
}
function play(notes) {
  if (!on) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== 'running') audio.resume();
    notes.forEach(note => pluck(...note));
  } catch {} // no sound here; everything else still works
}
const buzz = pattern => { try { if (on && navigator.vibrate) navigator.vibrate(pattern); } catch {} };
// Right answers in a row climb this scale.
const SCALE = [392, 440, 493.9, 587.3, 659.3, 784, 880, 987.8, 1174.7, 1318.5];
function right(run = 1) { const i = Math.min(run, SCALE.length - 1); play([[SCALE[i - 1] || SCALE[0], 0, .16, .4], [SCALE[i], .085, .2, .8]]); buzz(12); if (run > 2) shoot(); }
function miss() { play([[196, 0, .16, .45]]); buzz([10, 50, 10]); }
function finish() { play([196, 293.7, 392, 493.9, 587.3, 784].map((hz, i) => [hz, i * .055, .15, 1.7])); buzz([15, 60, 30]); shoot(4); }

const soundButtons = () => document.querySelectorAll('[data-sound]').forEach(button => { button.setAttribute('aria-pressed', on); button.title = on ? 'Turn sounds off' : 'Turn sounds on'; });
document.addEventListener('click', event => {
  if (!event.target.closest('[data-sound]')) return;
  on = !on; try { localStorage.setItem('hola:sound', on ? 'on' : 'off'); } catch {}
  soundButtons(); if (on) right(3);
});
soundButtons();

/* ---------- falling cut paper ---------- */
function confetti(pieces = 90) {
  if (calm.matches) return;
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), scale = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  canvas.className = 'confetti'; canvas.width = w * scale; canvas.height = h * scale; document.body.append(canvas); pen.scale(scale, scale);
  const paper = Array.from({ length: pieces }, (_, i) => ({ x: Math.random() * w, y: -20 - Math.random() * h * .45, size: 7 + Math.random() * 8, fall: h * (.38 + Math.random() * .25), sway: 14 + Math.random() * 26, turn: Math.random() * 6.3, speed: 2 + Math.random() * 4, color: COLORS[i % COLORS.length] }));
  const began = performance.now(), LENGTH = 3.2;
  requestAnimationFrame(function draw(now) {
    const t = Math.max(0, (now - began) / 1000); pen.clearRect(0, 0, w, h);
    if (t > LENGTH) { canvas.remove(); return; }
    pen.globalAlpha = Math.min(1, (LENGTH - t) / .7);
    for (const p of paper) {
      pen.save(); pen.translate(p.x + Math.sin(t * p.speed + p.turn) * p.sway, p.y + p.fall * t); pen.rotate(p.turn + t * p.speed * .6); pen.scale(1, Math.cos(t * p.speed + p.turn));
      pen.fillStyle = p.color; pen.beginPath(); pen.rect(-p.size / 2, -p.size * .6, p.size, p.size * 1.2); pen.arc(0, 0, p.size * .2, 0, 7); pen.fill('evenodd'); pen.restore();
    }
    requestAnimationFrame(draw);
  });
}
/* ---------- shooting stars, in the starry night look only ---------- */
function shoot(stars = 1) {
  if (calm.matches || document.documentElement.dataset.theme !== 'dark') return;
  for (let i = 0; i < stars; i++) {
    const star = document.createElement('i'); star.className = 'shooting';
    star.style.cssText = `top:${4 + Math.random() * 30}%;left:${35 + Math.random() * 60}%;animation-delay:${i * .28}s`;
    star.onanimationend = () => star.remove(); document.body.append(star);
  }
}
document.addEventListener('touchstart', () => {}, { passive: true }); // lets buttons look pressed on an iPhone
return { flags, count, right, miss, finish, confetti };
})();
