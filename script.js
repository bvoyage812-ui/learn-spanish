const modal = document.querySelector('#lessonModal'), toast = document.querySelector('#toast');
const TOTAL = LESSONS.length;                       // lessons and levels live in lessons.js
let done = loadDone(), step = 0, score = 0, timer, lesson = 0, practiceReplay = false, quiz = [];

// How many lessons are finished, in order. Older versions of the site saved a
// starting value of 4 before anyone had done a lesson, so a saved 4 counts as 0 once.
function loadDone() {
  try {
    const saved = localStorage.getItem('hola:lessons');
    if (saved !== null) return Math.max(0, Math.min(TOTAL, Number(saved) || 0));
    const old = Number(localStorage.getItem('holaCompleted')) || 0;
    return old === 4 ? 0 : Math.max(0, Math.min(TOTAL, old));
  } catch { return 0; }
}
const levelOf = n => Math.floor(n / LESSONS_PER_LEVEL);
const currentLevel = () => Math.min(levelOf(done), LEVELS.length - 1);
const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Pick this round's questions: one at random from each stretch of the lesson, so every topic still comes up.
function pickQuestions(all) {
  const count = Math.min(QUESTIONS_PER_LESSON, all.length), size = all.length / count;
  return Array.from({ length: count }, (_, i) => { const from = Math.floor(i * size), to = Math.floor((i + 1) * size); return all[from + Math.floor(Math.random() * (to - from))]; });
}

function notify(message) { toast.textContent = message; toast.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('show'), 2600); }
function saveDone() {
  try { localStorage.setItem('hola:lessons', done); } catch {}
  renderPath();
}

// Draw everything that depends on progress: level cards, lesson lists, roadmap and the "next up" panel.
function renderPath() {
  const now = currentLevel(), finished = done >= TOTAL, next = LESSONS[Math.min(done, TOTAL - 1)];
  const text = (selector, value) => { document.querySelector(selector).textContent = value; };
  text('#completedCount', done);
  text('#totalLessons', TOTAL);
  text('#levelName', `${LEVELS[now].code} · ${LEVELS[now].rank}`);
  text('#profileLevel', `${LEVELS[now].code} · ${LEVELS[now].rank}`);

  document.querySelectorAll('.level').forEach((card, index) => {
    const first = index * LESSONS_PER_LEVEL, count = Math.max(0, Math.min(LESSONS_PER_LEVEL, done - first));
    const locked = done < first, complete = count === LESSONS_PER_LEVEL;
    card.classList.toggle('locked', locked); card.classList.toggle('done', complete);
    const badge = card.querySelector('.level-badge');
    badge.className = 'level-badge ' + (complete ? 'check' : locked ? 'lock' : 'pill');
    badge.textContent = complete ? '✓' : locked ? '🔒' : count ? 'IN PROGRESS' : 'START HERE';
    card.querySelector('.bar span').style.width = count / LESSONS_PER_LEVEL * 100 + '%';
    card.querySelector('.level-count').textContent = `${count} of ${LESSONS_PER_LEVEL} lessons`;
    card.querySelector('.level-state').textContent = complete ? 'Complete' : locked ? `Finish Level ${index} first` : Math.round(count / LESSONS_PER_LEVEL * 100) + '%';
    const list = card.querySelector('.lesson-list'); list.innerHTML = '';
    LESSONS.slice(first, first + LESSONS_PER_LEVEL).forEach((item, i) => {
      const n = first + i, button = document.createElement('button');
      button.type = 'button'; button.disabled = n > done;
      button.className = n < done ? 'is-done' : n === done ? 'is-next' : '';
      button.textContent = `${n < done ? '✓' : n + 1} ${item.title}`;
      button.setAttribute('aria-label', `Lesson ${n + 1}: ${item.title}${n < done ? ' (done, practice again)' : n > done ? ' (locked)' : ''}`);
      button.onclick = () => openLesson(n);
      list.append(button);
    });
  });

  document.querySelectorAll('.curriculum-card').forEach((card, index) => {
    const complete = done >= (index + 1) * LESSONS_PER_LEVEL, locked = done < index * LESSONS_PER_LEVEL;
    card.querySelector('.course-top b').textContent = complete ? 'Complete' : locked ? 'Up next' : done > index * LESSONS_PER_LEVEL ? 'In progress' : 'Start here';
    card.querySelector('.course-label').textContent = complete ? 'Practice again' : locked ? `Finish Level ${index} to unlock` : done > index * LESSONS_PER_LEVEL ? 'Continue' : 'Start this level';
  });

  text('#nextEyebrow', finished ? 'ALL LESSONS DONE · PRACTICE ANY TIME' : `NEXT UP · LEVEL ${now + 1}`);
  text('#nextTitle', finished ? '¡Lo lograste!' : next.title);
  text('#nextAbout', finished ? 'You finished the whole course. Pick any lesson above to practice it again.' : next.about);
  document.querySelector('#nextTags').innerHTML = [...next.tags, `${Math.min(QUESTIONS_PER_LESSON, next.quiz.length)} questions`].map(tag => `<span>${tag}</span>`).join('');
  text('#lessonNo', finished ? `${TOTAL} of ${TOTAL} lessons done` : `Lesson ${done + 1} of ${TOTAL}`);
  document.querySelector('#miniBar').style.width = done / TOTAL * 100 + '%';
  document.querySelector('#startLabel').textContent = finished ? 'Practice again' : 'Start lesson';
  document.querySelector('#continueLabel').textContent = finished ? 'Practice again' : done ? 'Continue lesson' : 'Start your first lesson';
}

function render() {
  const [symbol, question, correct] = quiz[step];
  document.querySelector('#lessonStep').textContent = `${practiceReplay ? 'PRACTICE · ' : ''}LESSON ${lesson + 1} · QUESTION ${step + 1} OF ${quiz.length}`;
  document.querySelector('#lessonBar').style.width = step / quiz.length * 100 + '%';
  document.querySelector('#lessonSymbol').textContent = symbol;
  document.querySelector('#lessonQuestion').textContent = question;
  document.querySelector('#feedback').textContent = '';
  document.querySelector('#nextQuestion').hidden = true;
  document.querySelector('#nextLabel').textContent = step + 1 < quiz.length ? 'Next question' : 'Finish lesson';
  const answers = document.querySelector('#answers'); answers.innerHTML = '';
  shuffled(quiz[step].slice(2)).forEach(option => { const button = document.createElement('button'); button.textContent = option; button.onclick = () => answer(button, correct); answers.append(button); });
}
function answer(button, correct) {
  const buttons = [...document.querySelectorAll('.answers button')], feedback = document.querySelector('#feedback'); buttons.forEach(item => item.disabled = true);
  const right = button.textContent === correct;
  if (right) { score++; button.classList.add('correct'); feedback.textContent = '¡Perfecto! That’s exactly right.'; }
  else { button.classList.add('wrong'); buttons.find(item => item.textContent === correct).classList.add('correct'); feedback.textContent = 'Not quite. The highlighted answer is correct.'; }
  feedback.classList.toggle('missed', !right);
  const next = document.querySelector('#nextQuestion'); next.hidden = false; next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest' });
}

// Open lesson n. The next unfinished lesson counts toward progress; an earlier one is practice.
let opener = null;
function openLesson(n) {
  if (n > done) { notify('Finish the lessons before this one to unlock it.'); return; }
  lesson = Math.min(n, TOTAL - 1); practiceReplay = lesson < done; quiz = pickQuestions(LESSONS[lesson].quiz); step = 0; score = 0; opener = document.activeElement;
  render(); modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  document.querySelector('.modal-card').scrollTop = 0; document.querySelector('#closeModal').focus();
}
const continueCourse = () => openLesson(done >= TOTAL ? 0 : done);
function openLevel(index) {
  const first = index * LESSONS_PER_LEVEL;
  if (done < first) notify(`Finish “${LEVELS[index - 1].name}” to unlock this level.`);
  else openLesson(done >= first + LESSONS_PER_LEVEL ? first : done);
}
function closeLesson() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); }
function finishLesson() {
  const total = quiz.length, result = `You got ${score} of ${total}.`, before = currentLevel();
  if (!practiceReplay) { done = Math.min(done + 1, TOTAL); saveDone(); }
  closeLesson();
  if (window.touchStreak) touchStreak();
  if (practiceReplay) notify(`Practice complete! ${result}`);
  else if (done === TOTAL) notify(`¡Felicidades! You finished the whole course. ${result}`);
  else if (currentLevel() !== before) {
    document.dispatchEvent(new CustomEvent('hola:level', { detail: currentLevel() }));
    notify(`Level ${before + 1} complete! “${LEVELS[currentLevel()].name}” is unlocked. ${result}`);
  } else notify(`Lesson complete! ¡Excelente trabajo! ${result}`);
}
document.querySelector('#continueBtn').onclick = continueCourse;
document.querySelector('#startLesson').onclick = continueCourse;
document.querySelector('#closeModal').onclick = closeLesson;
modal.onclick = event => { if (event.target === modal) closeLesson(); };
document.querySelector('#nextQuestion').onclick = () => { if (++step < quiz.length) { render(); document.querySelector('#answers button').focus({ preventScroll: true }); } else finishLesson(); };

document.querySelectorAll('.level').forEach((card, index) => { card.onclick = event => { if (!event.target.closest('.lesson-list')) openLevel(index); }; });
document.querySelectorAll('.nav-link').forEach(link => link.onclick = () => { document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active')); link.classList.add('active'); closeMenu(); });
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
  renderName(); setNameModal(false); if (learner) notify(`¡Mucho gusto, ${learner}!`);
};
renderName();

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nameModal.classList.contains('open')) setNameModal(false);
  else if (modal.classList.contains('open')) closeLesson();
  else if (document.body.classList.contains('menu-open')) { closeMenu(); menuButton.focus(); }
});
saveDone();

document.querySelectorAll('.curriculum-card').forEach((card, index) => { card.querySelector('.course-button').onclick = () => openLevel(index); });

// Two presses to reset, so it can't happen by accident.
const resetButton = document.querySelector('#resetProgress'); let resetTimer;
function calmReset() { clearTimeout(resetTimer); resetButton.classList.remove('sure'); resetButton.textContent = 'Reset progress'; }
resetButton.onclick = () => {
  if (!resetButton.classList.contains('sure')) {
    resetButton.classList.add('sure'); resetButton.textContent = 'Erase all progress? Press again';
    resetTimer = setTimeout(calmReset, 5000); return;
  }
  calmReset(); done = 0; saveDone();
  document.dispatchEvent(new Event('hola:reset'));
  document.dispatchEvent(new CustomEvent('hola:level', { detail: 0 }));
  notify('Progress reset. Let’s begin with Level 1!');
};
