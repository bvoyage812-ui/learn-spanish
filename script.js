const modal = document.querySelector('#lessonModal'), toast = document.querySelector('#toast');
const TOTAL = LESSONS.length;                       // lessons and levels live in lessons.js
let progress = loadProgress(), level = loadLevel(), step = 0, score = 0, timer, lesson = 0, practiceReplay = false, quiz = [];

// How many lessons are finished in each level. Every level is open; its lessons unlock in order.
// Older versions saved one running total for the whole course, so that is shared out from A1 up.
// (The oldest saved a starting value of 4 before anyone had done a lesson, so that 4 counts as 0.)
function loadProgress() {
  const clean = list => LEVELS.map((_, i) => Math.max(0, Math.min(LESSONS_PER_LEVEL, Number(list[i]) || 0)));
  try {
    const saved = JSON.parse(localStorage.getItem('hola:progress'));
    if (Array.isArray(saved)) return clean(saved);
    const total = localStorage.getItem('hola:lessons'), oldest = Number(localStorage.getItem('holaCompleted')) || 0;
    const count = total !== null ? Number(total) || 0 : oldest === 4 ? 0 : oldest;
    return clean(LEVELS.map((_, i) => Math.min(4, count - i * 4))) /* levels had 4 lessons then */;
  } catch { return LEVELS.map(() => 0); }
}
// The level the learner picked. Without one, the first level that isn't finished.
function loadLevel() {
  try { const saved = localStorage.getItem('hola:level'); if (saved !== null && LEVELS[Number(saved)]) return Number(saved); } catch {}
  return Math.max(0, progress.findIndex(n => n < LESSONS_PER_LEVEL));
}
const levelOf = n => Math.floor(n / LESSONS_PER_LEVEL);
const isDone = n => n % LESSONS_PER_LEVEL < progress[levelOf(n)];
const isOpen = n => n % LESSONS_PER_LEVEL <= progress[levelOf(n)];
const doneCount = () => progress.reduce((sum, n) => sum + n, 0);
// The next lesson in a level, or its first lesson again once the level is finished.
const nextIn = i => i * LESSONS_PER_LEVEL + progress[i] % LESSONS_PER_LEVEL;
const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Pick this round's questions: one at random from each stretch of the lesson, so every topic still comes up.
// Word lessons are made on the spot: 10 different words, asked in either direction.
function pickQuestions({ quiz: all, words }) {
  if (words) return shuffled(words).slice(0, QUESTIONS_PER_LESSON).map(pair => {
    const [es, en] = pair, others = shuffled(words.filter(other => other !== pair)).slice(0, 2);
    return Math.random() < .5 ? [es, `What does “${es}” mean?`, en, ...others.map(o => o[1])] : [en, `How do you say “${en}” in Spanish?`, es, ...others.map(o => o[0])];
  });
  const count = Math.min(QUESTIONS_PER_LESSON, all.length), size = all.length / count;
  return Array.from({ length: count }, (_, i) => { const from = Math.floor(i * size), to = Math.floor((i + 1) * size); return all[from + Math.floor(Math.random() * (to - from))]; });
}

function notify(message) { toast.textContent = message; toast.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('show'), 2600); }
function saveProgress() { writeProgress(); changed(); renderPath(); }
function writeProgress() {
  try { localStorage.setItem('hola:progress', JSON.stringify(progress)); localStorage.setItem('hola:level', level); } catch {}
}
// Tells share.js when this device's progress last changed.
const changed = () => document.dispatchEvent(new Event('hola:changed'));

// The lesson the learner is in the middle of, so that closing the page doesn't lose their place.
let draft = loadDraft();
function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem('hola:draft'));
    const fits = d && LESSONS[d.lesson] && isOpen(d.lesson) && d.practice === isDone(d.lesson) && d.title === LESSONS[d.lesson].title
      && Array.isArray(d.quiz) && d.quiz.length && d.quiz.every(q => Array.isArray(q) && q.length > 3 && q.every(t => typeof t === 'string'))
      && Number.isInteger(d.step) && d.step > 0 && d.step <= d.quiz.length && Number.isInteger(d.score) && d.score >= 0 && d.score <= d.step;
    if (fits && !(Array.isArray(d.marks) && d.marks.length === d.step)) d.marks = Array(d.step).fill(null);
    return fits ? d : null;
  } catch { return null; }
}
function setDraft(value) {
  draft = value;
  try { draft ? localStorage.setItem('hola:draft', JSON.stringify(draft)) : localStorage.removeItem('hola:draft'); } catch {}
  changed();
}
function setLevel(index) { level = index; saveProgress(); }

const LIST_SIZE = 4, openLists = new Set(); // which level cards show their whole lesson list
// Draw everything that depends on progress: level cards, lesson lists, roadmap and the "next up" panel.
function renderPath() {
  const done = doneCount(), complete = progress[level] === LESSONS_PER_LEVEL, n = nextIn(level), next = LESSONS[n];
  const text = (selector, value) => { document.querySelector(selector).textContent = value; };
  text('#completedCount', done);
  text('#totalLessons', TOTAL);
  feel.count(document.querySelector('#heroFlags'), progress[level], LESSONS_PER_LEVEL, { sag: 26 });
  text('#heroNote', progress[level] ? `Every lesson hangs a flag. You have ${progress[level]} of ${LESSONS_PER_LEVEL} up in ${LEVELS[level].code}.` : `Every lesson you finish hangs a flag. Fill the string with all ${LESSONS_PER_LEVEL} in ${LEVELS[level].code}.`);
  text('#levelName', `${LEVELS[level].code} · ${LEVELS[level].rank}`);
  text('#profileLevel', `${LEVELS[level].code} · ${LEVELS[level].rank}`);

  document.querySelectorAll('.level').forEach((card, index) => {
    const first = index * LESSONS_PER_LEVEL, count = progress[index], complete = count === LESSONS_PER_LEVEL;
    card.classList.toggle('done', complete); card.classList.toggle('selected', index === level);
    const badge = card.querySelector('.level-badge');
    badge.className = 'level-badge ' + (complete ? 'check' : 'pill');
    badge.textContent = complete ? '✓' : count ? 'IN PROGRESS' : index === level ? 'START HERE' : '';
    badge.hidden = !badge.textContent;
    feel.count(card.querySelector('.level-flags'), count, LESSONS_PER_LEVEL, { sag: 16 });
    card.querySelector('.level-count').textContent = `${count} of ${LESSONS_PER_LEVEL} lessons`;
    card.querySelector('.level-state').textContent = complete ? 'Complete' : Math.round(count / LESSONS_PER_LEVEL * 100) + '%';
    const list = card.querySelector('.lesson-list'); list.innerHTML = '';
    // Show the 4 lessons around the next one; a button opens the whole list.
    const all = openLists.has(index), from = all ? 0 : Math.max(0, Math.min(count - 1, LESSONS_PER_LEVEL - LIST_SIZE));
    LESSONS.slice(first + from, first + (all ? LESSONS_PER_LEVEL : from + LIST_SIZE)).forEach((item, k) => {
      const i = from + k;
      const n = first + i, button = document.createElement('button'), finished = isDone(n), open = isOpen(n);
      button.type = 'button'; button.disabled = !open;
      button.className = finished ? 'is-done' : open ? 'is-next' : '';
      button.textContent = `${finished ? '✓' : i + 1} ${item.title}`;
      button.setAttribute('aria-label', `${LEVELS[index].code} lesson ${i + 1}: ${item.title}${finished ? ' (done, practice again)' : open ? '' : ' (locked)'}`);
      button.onclick = () => openLesson(n);
      list.append(button);
    });
    const more = document.createElement('button');
    more.type = 'button'; more.className = 'list-toggle'; more.setAttribute('aria-expanded', all);
    more.textContent = all ? 'Show fewer' : `See all ${LESSONS_PER_LEVEL} lessons`;
    more.onclick = () => { all ? openLists.delete(index) : openLists.add(index); renderPath(); document.querySelectorAll('.list-toggle')[index].focus({ preventScroll: all ? false : true }); };
    list.append(more);
  });

  document.querySelectorAll('.curriculum-card').forEach((card, index) => {
    const count = progress[index], complete = count === LESSONS_PER_LEVEL;
    card.classList.toggle('selected', index === level);
    card.querySelector('.course-top b').textContent = complete ? 'Complete' : count ? 'In progress' : index === level ? 'Start here' : 'Open';
    card.querySelector('.course-label').textContent = complete ? 'Practice again' : count ? 'Continue' : 'Start this level';
  });
  document.querySelectorAll('.picker-row button').forEach((button, index) => button.setAttribute('aria-pressed', index === level));

  text('#nextEyebrow', `${complete ? 'LEVEL COMPLETE' : 'NEXT UP'} · ${LEVELS[level].code} · ${LEVELS[level].name.toUpperCase()}`);
  text('#nextTitle', done === TOTAL ? '¡Lo lograste!' : complete ? '¡Nivel completo!' : next.title);
  text('#nextAbout', done === TOTAL ? 'You finished the whole course. Pick any lesson in My path to practice it again.' : complete ? 'Practice this level again, or pick another one in My path.' : next.about);
  document.querySelector('#nextTags').innerHTML = [...next.tags, `${QUESTIONS_PER_LESSON} questions`].map(tag => `<span>${tag}</span>`).join('');
  text('#lessonNo', `${LEVELS[level].code}: ${progress[level]} of ${LESSONS_PER_LEVEL} lessons done`);
  document.querySelector('#miniBar').style.width = progress[level] / LESSONS_PER_LEVEL * 100 + '%';
  const resume = draft && draft.lesson === n && draft.step < draft.quiz.length ? `Continue at question ${draft.step + 1}` : '';
  text('#startLabel', resume || (complete ? 'Practice again' : 'Start lesson'));
  text('#continueLabel', resume || (complete ? 'Practice again' : done ? 'Continue lesson' : 'Start your first lesson'));
}

// Said after a right answer: the phrase and what it means.
const PRAISE = [['¡Eso es!', 'That’s it!'], ['¡Perfecto!', 'Perfect!'], ['¡Muy bien!', 'Very good!'], ['¡Genial!', 'Great!'], ['¡Así se hace!', 'That’s how it’s done!'], ['¡Excelente!', 'Excellent!'], ['¡Qué bien!', 'How nice!']];
// marks holds how each answer went: true, false, or null for one saved by an older version of the site.
let marks = [];
const runNow = () => { let n = 0; while (n < marks.length && marks[marks.length - 1 - n]) n++; return n; };
const bestRun = () => marks.reduce(([best, run], ok) => { run = ok ? run + 1 : 0; return [Math.max(best, run), run]; }, [0, 0])[0];
function drawFlags(options) {
  const states = quiz.map((_, i) => i >= marks.length ? 'todo' : marks[i] === false ? 'miss' : 'hit');
  feel.flags(document.querySelector('#lessonFlags'), states, { label: `${marks.length} of ${quiz.length} questions answered`, ...options });
}
function showView(done) {
  document.querySelector('#quizView').hidden = done; document.querySelector('#doneView').hidden = !done;
  modal.setAttribute('aria-labelledby', done ? 'doneTitle' : 'lessonQuestion');
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.querySelector('.lesson-card').scrollTop = 0;
}
function render() {
  const [symbol, question, correct] = quiz[step], ask = document.querySelector('#ask');
  document.querySelector('#lessonStep').textContent = `${practiceReplay ? 'Practice, question' : 'Question'} ${step + 1} of ${quiz.length}`;
  drawFlags();
  document.querySelector('#lessonSymbol').textContent = symbol;
  document.querySelector('#lessonQuestion').textContent = question;
  document.querySelector('#feedback').textContent = '';
  document.querySelector('#verdict').classList.remove('show');
  document.querySelector('#nextQuestion').hidden = true;
  document.querySelector('#nextLabel').textContent = step + 1 < quiz.length ? 'Next question' : 'Finish lesson';
  const answers = document.querySelector('#answers'); answers.innerHTML = '';
  shuffled(quiz[step].slice(2)).forEach(option => { const button = document.createElement('button'); button.type = 'button'; button.textContent = option; button.onclick = () => answer(button, correct); answers.append(button); });
  ask.classList.remove('fresh'); void ask.offsetWidth; ask.classList.add('fresh'); // slides in again for each question
  document.querySelector('.lesson-card').scrollTop = 0;
}
function answer(button, correct) {
  const buttons = [...document.querySelectorAll('.answers button')], feedback = document.querySelector('#feedback'); buttons.forEach(item => item.disabled = true);
  const right = button.textContent === correct, title = document.createElement('b'); let detail;
  marks.push(right); button.classList.add('picked', right ? 'correct' : 'wrong');
  if (right) {
    score++; const run = runNow(), [spanish, english] = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    title.textContent = spanish; title.lang = 'es'; detail = run > 2 ? `${english} ${run} right in a row.` : english; feel.right(run);
  } else {
    buttons.find(item => item.textContent === correct).classList.add('correct');
    title.textContent = 'Not quite'; detail = `The answer is “${correct}”${/[.!?]$/.test(correct) ? '' : '.'}`; feel.miss();
  }
  feedback.replaceChildren(title, detail); feedback.classList.toggle('missed', !right);
  document.querySelector('#verdict').classList.add('show'); drawFlags({ fresh: step });
  setDraft({ lesson, title: LESSONS[lesson].title, practice: practiceReplay, quiz, step: step + 1, score, marks });
  const next = document.querySelector('#nextQuestion'); next.hidden = false; next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest' });
}

// Open lesson n. The next unfinished lesson counts toward progress; an earlier one is practice.
let opener = null;
function openLesson(n) {
  if (!isOpen(n)) { notify('Finish the lessons before this one to unlock it.'); return; }
  lesson = n; practiceReplay = isDone(n); setLevel(levelOf(n)); if (!modal.classList.contains('open')) opener = document.activeElement;
  const saved = draft && draft.lesson === n && draft.practice === practiceReplay ? draft : null;
  if (saved) { ({ quiz, step, score } = saved); marks = [...saved.marks]; } else { quiz = pickQuestions(LESSONS[lesson]); step = 0; score = 0; marks = []; }
  if (step >= quiz.length) { finishLesson(); return; } // every question was answered before the page was closed
  showView(false); render(); if (saved) document.querySelector('#lessonStep').textContent = `Welcome back! Question ${step + 1} of ${quiz.length}`; document.querySelector('#closeModal').focus({ preventScroll: true });
}
const continueCourse = () => openLesson(nextIn(level));
const openLevel = index => openLesson(nextIn(index));
function closeLesson() { renderPath(); modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); }
function finishLesson() {
  const here = levelOf(lesson), item = LESSONS[lesson], text = (selector, value) => { document.querySelector(selector).textContent = value; };
  setDraft(null);
  if (!practiceReplay) {
    progress[here] = Math.max(progress[here], lesson % LESSONS_PER_LEVEL + 1);
    // Level finished: move on to the next one that isn't.
    if (progress[here] === LESSONS_PER_LEVEL) { const later = progress.findIndex((n, i) => i > here && n < LESSONS_PER_LEVEL); if (later > 0) level = later; }
    saveProgress();
  }
  const levelDone = !practiceReplay && progress[here] === LESSONS_PER_LEVEL, courseDone = doneCount() === TOTAL, best = bestRun();
  text('#lessonStep', `${LEVELS[here].code}, lesson ${lesson % LESSONS_PER_LEVEL + 1}`);
  text('#doneTitle', levelDone ? `¡${LEVELS[here].code} completo!` : score === quiz.length ? '¡Perfecto!' : score >= quiz.length * .7 ? '¡Muy bien!' : '¡Lo hiciste!');
  text('#doneScore', `${score} of ${quiz.length} right${best > 2 && best < quiz.length ? `, with ${best} in a row` : ''}`);
  const note = courseDone && !practiceReplay ? 'You finished the whole course. ¡Felicidades!'
    : levelDone ? `All ${LESSONS_PER_LEVEL} lessons are done.${level !== here ? ` Next up is ${LEVELS[level].code}, “${LEVELS[level].name}”.` : ''}`
    : practiceReplay ? `You practiced “${item.title}” again.`
    : `“${item.title}” is done. That’s ${progress[here]} of ${LESSONS_PER_LEVEL} flags up in ${LEVELS[here].code}.`;
  text('#doneNote', note);
  // What was missed, with the right answers, to read once more before moving on.
  const missed = quiz.filter((_, i) => marks[i] === false), list = document.querySelector('#againList'); list.innerHTML = '';
  missed.forEach(([, question, correct]) => { const row = document.createElement('li'), small = document.createElement('span'); small.textContent = question; row.append(small, correct); list.append(row); });
  document.querySelector('#again').hidden = !missed.length;
  const next = document.querySelector('#doneNext'), more = progress[level] < LESSONS_PER_LEVEL;
  next.textContent = more ? `Next lesson: ${LESSONS[nextIn(level)].title}` : 'Practice this again';
  next.onclick = () => openLesson(more ? nextIn(level) : lesson);
  showView(true); drawFlags({ wave: true }); feel.finish(); feel.confetti(levelDone ? 200 : 90);
  document.querySelector('#doneTitle').focus({ preventScroll: true });
  if (window.touchStreak) window.touchStreak().then(days => { if (days > 1) text('#doneNote', `${note} You’re on a ${days} day streak.`); });
}
document.querySelector('#continueBtn').onclick = continueCourse;
document.querySelector('#startLesson').onclick = continueCourse;
document.querySelector('#closeModal').onclick = document.querySelector('#doneClose').onclick = closeLesson;
modal.onclick = event => { if (event.target === modal) closeLesson(); };
document.querySelector('#nextQuestion').onclick = () => { if (++step < quiz.length) { render(); document.querySelector('#answers button').focus({ preventScroll: true }); } else finishLesson(); };

document.querySelectorAll('.level').forEach((card, index) => { card.onclick = event => { if (!event.composedPath().some(el => el.classList && el.classList.contains('lesson-list'))) openLevel(index); }; });
document.querySelectorAll('.sidebar nav a, .brand').forEach(link => link.addEventListener('click', closeMenu)); // pages.js marks the current page
document.querySelectorAll('.picker-row button').forEach((button, index) => { button.onclick = () => { setLevel(index); notify(`${LEVELS[index].code} selected. Next up: “${LESSONS[nextIn(index)].title}”.`); }; });
document.querySelector('#helpBtn').onclick = () => notify('Choose an answer, then use Next question to finish a lesson.');

/* ---------- phone menu ---------- */
const menuButton = document.querySelector('#menuButton');
function setMenu(open) { document.body.classList.toggle('menu-open', open); menuButton.setAttribute('aria-expanded', open); menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
function closeMenu() { setMenu(false); }
menuButton.onclick = () => { setMenu(true); document.querySelector('#menuClose').focus(); };
document.querySelector('#menuClose').onclick = () => { closeMenu(); menuButton.focus(); };
document.querySelector('#menuShade').onclick = closeMenu;

/* ---------- the learner's name ---------- */
const nameModal = document.querySelector('#nameModal'), nameInput = document.querySelector('#nameInput');
let learner = '';
try { learner = localStorage.getItem('hola:name') || ''; } catch {}
function renderName() {
  document.querySelector('#greetName').textContent = learner ? `, ${learner}` : '';
  document.querySelector('#nameBtn').hidden = !!learner;
  document.querySelector('#profileName').textContent = learner || 'Add your name';
  document.querySelector('#avatar').textContent = learner ? [...learner][0].toUpperCase() : '☺';
}
function setNameModal(open) { nameModal.classList.toggle('open', open); nameModal.setAttribute('aria-hidden', !open); if (open) { nameInput.value = learner; nameInput.focus(); } }
document.querySelector('#nameBtn').onclick = document.querySelector('#profileBtn').onclick = () => { closeMenu(); setNameModal(true); };
document.querySelector('#closeName').onclick = () => setNameModal(false);
nameModal.onclick = event => { if (event.target === nameModal) setNameModal(false); };
document.querySelector('#nameForm').onsubmit = event => {
  event.preventDefault(); learner = nameInput.value.trim().replace(/\s+/g, ' ');
  try { localStorage.setItem('hola:name', learner); } catch {}
  changed();
  renderName(); setNameModal(false); if (learner) notify(`¡Mucho gusto, ${learner}!`);
};
renderName();

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nameModal.classList.contains('open')) setNameModal(false);
  else if (modal.classList.contains('open')) closeLesson();
  else if (document.body.classList.contains('menu-open')) { closeMenu(); menuButton.focus(); }
});
writeProgress(); renderPath();

document.querySelectorAll('.curriculum-card').forEach((card, index) => { card.querySelector('.course-button').onclick = () => openLevel(index); });

// Two presses to reset, so it can't happen by accident.
const resetButton = document.querySelector('#resetProgress'); let resetTimer;
function calmReset() { clearTimeout(resetTimer); resetButton.classList.remove('sure'); resetButton.textContent = 'Reset progress'; }
resetButton.onclick = () => {
  if (!resetButton.classList.contains('sure')) {
    resetButton.classList.add('sure'); resetButton.textContent = 'Erase all progress? Press again';
    resetTimer = setTimeout(calmReset, 5000); return;
  }
  calmReset(); progress = LEVELS.map(() => 0); setDraft(null); openLists.clear();
  setLevel(0);
  document.dispatchEvent(new Event('hola:reset'));
  notify('Progress reset. Pick your level to begin again!');
};

// share.js has just brought in progress from another device.
document.addEventListener('hola:synced', () => {
  progress = loadProgress(); level = loadLevel(); draft = loadDraft();
  try { learner = localStorage.getItem('hola:name') || ''; } catch {}
  renderName(); renderPath();
});
