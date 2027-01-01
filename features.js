(() => {
'use strict';
const $ = s => document.querySelector(s);

// Saves in this browser. share.js listens for hola:changed to know when.
const store = {
  async get(k, d) { try { const v = localStorage.getItem('hola:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  async set(k, v) { try { localStorage.setItem('hola:' + k, JSON.stringify(v)); } catch {} document.dispatchEvent(new Event('hola:changed')); }
};

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const today = () => addDays(0);
const pick = a => a[Math.floor(Math.random() * a.length)];

// The word list (words.js) is loaded with a script tag only when it is first needed,
// so it also works when index.html is opened straight from a folder.
let wordListPromise;
function loadWordList() {
  if (!wordListPromise) {
    wordListPromise = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = 'words.js?v=1'; tag.charset = 'utf-8'; tag.onload = resolve; tag.onerror = reject;
      document.head.append(tag);
    }).then(() => {
      // Each entry starts with one digit or capital: how many letters it shares with the word before it.
      const unpack = text => {
        const out = []; let word = '';
        for (const [, n, rest] of text.matchAll(/([0-9A-Z])([^0-9A-Z]*)/g)) { word = word.slice(0, parseInt(n, 36)) + rest; out.push(word); }
        return out;
      };
      const accented = new Set(unpack(window.HOLA_WORDS.accented)), plain = new Set(unpack(window.HOLA_WORDS.plain)), byPlain = new Map(), byN = new Map();
      delete window.HOLA_WORDS;
      for (const w of accented) { const p = noAccents(w); if (p !== w) byPlain.set(p, [...(byPlain.get(p) || []), w]); if (p.includes('ñ')) { const n = p.replace(/ñ/g, 'n'); byN.set(n, [...(byN.get(n) || []), w]); } }
      return { accented, plain, byPlain, byN };
    }).catch(() => { wordListPromise = null; return null; });
  }
  return wordListPromise;
}
// Removes á é í ó ú ü but keeps ñ, which is its own letter.
const noAccents = s => s.replace(/[áéíóúü]/g, c => 'aeiouu'['áéíóúü'.indexOf(c)]);
// Returns { ok, also } for a word: also = same letters with different accents.
function lookUp(list, word) {
  const p = noAccents(word), also = (list.byPlain.get(p) || []).filter(w => w !== word);
  if (p !== word && list.accented.has(p)) also.push(p);
  // Words found only in the unaccented list: we know the word, not where its accent goes.
  return { ok: list.accented.has(word) || list.plain.has(p), unsure: !list.accented.has(word) && list.plain.has(p), also };
}
// Nouns carry metadata so quizzes are generated, not hardcoded.
const VOCAB = [
  { es: 'manzana', en: 'apple', g: 'f', pl: 'manzanas' }, { es: 'gato', en: 'cat', g: 'm', pl: 'gatos' },
  { es: 'casa', en: 'house', g: 'f', pl: 'casas' }, { es: 'libro', en: 'book', g: 'm', pl: 'libros' },
  { es: 'amigo', en: 'friend', g: 'm', pl: 'amigos' }, { es: 'canción', en: 'song', g: 'f', pl: 'canciones' },
  { es: 'año', en: 'year', g: 'm', pl: 'años' }, { es: 'mesa', en: 'table', g: 'f', pl: 'mesas' },
  { es: 'lápiz', en: 'pencil', g: 'm', pl: 'lápices' }, { es: 'perro', en: 'dog', g: 'm', pl: 'perros' },
  { es: 'leche', en: 'milk', g: 'f', pl: 'leches' }, { es: 'ciudad', en: 'city', g: 'f', pl: 'ciudades' }
];
const VERBS = {
  hablar: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'],
  comer: ['como', 'comes', 'come', 'comemos', 'coméis', 'comen'],
  vivir: ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven']
};
const PRON = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros', 'ellos / ellas / ustedes'];
// [letter, hint, vowel recording or '', [word, meaning, recording]…]. Recordings are in audio/, one folder per dialect.
const SOUNDS = [
  ['A', '“ah”', 'a', ['casa', 'house'], ['mapa', 'map'], ['cama', 'bed']],
  ['E', '“eh”', 'e', ['mesa', 'table'], ['leche', 'milk'], ['verde', 'green']],
  ['I', '“ee”', 'i', ['sí', 'yes', 'si'], ['isla', 'island'], ['amigo', 'friend']],
  ['O', '“oh”', 'o', ['sol', 'sun'], ['ocho', 'eight'], ['foto', 'photo']],
  ['U', '“oo”', 'u', ['luna', 'moon'], ['uno', 'one'], ['azul', 'blue']],
  ['H', 'always silent', '', ['hola', 'hello'], ['hotel', 'hotel'], ['hijo', 'son']],
  ['Ñ', '“ny” as in canyon', '', ['año', 'year', 'anyo'], ['niña', 'girl', 'ninya'], ['español', 'Spanish', 'espanyol']],
  ['RR', 'rolled r', '', ['perro', 'dog'], ['tierra', 'land'], ['guitarra', 'guitar']],
  ['LL', '“y” as in yes', '', ['llave', 'key'], ['silla', 'chair'], ['caballo', 'horse']]
];
const CZ_WORDS = [['zapato', 'shoe'], ['cinco', 'five'], ['gracias', 'thank you']];

const S = { dialect: 'es-LA', daily: { date: null, n: 0 }, streak: { n: 0, last: null }, cards: {} };
let tab = 'sounds', verb = 'hablar', tq = null, rq = null, tScore = { ok: 0, n: 0 };
const freshCards = () => Object.fromEntries(VOCAB.map(v => [v.es, { ease: 2.5, interval: 0, reps: 0, next: today() }]));

/* ---------- answer validation ---------- */
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const clean = s => s.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
function grade(input, answer) {
  const b = clean(answer); let a = clean(input);
  if (!b.includes(' ') && b !== 'el' && b !== 'la') a = a.replace(/^(el|la|un|una) /, '');
  if (a === b) return { ok: true, msg: '¡Perfecto!' };
  if (strip(a) === strip(b)) return { close: true, msg: `Right word, but check the accent marks or ñ. It’s “${answer}”.` };
  return { msg: `Not quite. The answer is “${answer}”.` };
}

/* ---------- SM-2 spaced repetition ---------- */
function sm2(c, q) {
  if (q < 3) { c.reps = 0; c.interval = 1; }
  else { c.reps++; c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 6 : Math.round(c.interval * c.ease); }
  c.ease = Math.max(1.3, c.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  c.next = addDays(c.interval);
}
const due = () => VOCAB.filter(v => S.cards[v.es].next <= today()).sort((a, b) => S.cards[a.es].next.localeCompare(S.cards[b.es].next));
const learned = () => Object.values(S.cards).filter(c => c.reps > 0).length;

/* ---------- streak, header, progress ---------- */
function renderStreak() {
  $('#streak').textContent = `${S.streak.n} day streak`;
  $('#streakNote').textContent = S.streak.last === today() ? 'Nice, done for today!' : S.streak.n ? 'Practice today to keep it going!' : 'Practice today to start one!';
}
window.touchStreak = async () => {
  const t = today(); if (S.streak.last === t) return S.streak.n;
  S.streak.n = (S.streak.last === addDays(-1) ? S.streak.n : 0) + 1; S.streak.last = t;
  await store.set('streak', S.streak); renderStreak(); return S.streak.n;
};
function header() {
  const h = new Date().getHours();
  $('#greet').textContent = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  $('#today').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
}

/* ---------- lab views ---------- */
function vSounds() {
  const cz = S.dialect === 'es-ES' ? '“th” as in think' : '“s” as in see';
  const card = ([l, h, vowel, ...words]) => `<div class="sound-card"><b>${l}</b><span>${h}</span>${
    vowel ? `<button class="say say-vowel" data-say="vowels/${vowel}" aria-label="Hear the sound of ${l}"><i aria-hidden="true">▶</i>Hear “${l.toLowerCase()}”</button>` : ''}${
    words.map(([w, en, file]) => `<button class="say" data-say="${S.dialect}/${file || w}" aria-label="Hear ${w}, ${en}"><i aria-hidden="true">▶</i><span lang="es">${w}</span><small>${en}</small></button>`).join('')}</div>`;
  return `<p class="note">Press ▶ to hear an AI voice say it. Spanish has five pure vowels, and they never change.</p><div class="sound-grid">${
    [...SOUNDS, ['C / Z', cz, '', ...CZ_WORDS]].map(card).join('')}</div>`;
}
/* One recording at a time. Pressing the same button again starts it over. */
let voice = null;
function stopVoice() {
  if (voice) { voice.pause(); voice = null; }
  document.querySelectorAll('.say.playing').forEach(b => b.classList.remove('playing'));
}
function say(button) {
  stopVoice();
  const a = voice = new Audio(`audio/${button.dataset.say}.mp3?v=2`), end = () => { if (voice === a) stopVoice(); };
  button.classList.add('playing'); a.onended = end;
  a.play().catch(() => { if (voice !== a) return; end(); notify('The sound didn’t play. Check your connection and try again.'); });
}
function vVerbs() {
  const es = S.dialect === 'es-ES', f = VERBS[verb];
  const rows = PRON.map((p, i) => i === 4 && !es ? '' : `<tr><td>${i === 5 && es ? 'ellos / ellas' : p}</td><td>${f[i]}</td></tr>`).join('');
  return `<div class="lab-tabs">${Object.keys(VERBS).map(k => `<button data-verb="${k}" class="${k === verb ? 'on' : ''}">${k}</button>`).join('')}</div>
  <table class="vtable"><tbody>${rows}</tbody></table>
  <p class="note">${es ? 'Spain uses <em>vosotros</em> for informal “you all”.' : 'Latin America uses <em>ustedes</em> (the “ellos” form) for “you all”, and no <em>vosotros</em>.'}</p>`;
}
function form(eyebrow, prompt, q, extra) {
  return `<div class="quiz-box"><p class="eyebrow">${eyebrow}</p><h3>${prompt}</h3>
  <div class="ans-row"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe aquí…" ${q.done ? 'disabled' : ''}><button class="primary" data-check>Check</button></div>
  <div class="chars">${[...'áéíóúñü¿¡'].map(c => `<button data-ch="${c}">${c}</button>`).join('')}</div>
  <p class="fb ${q.cls || ''}">${q.msg || extra}</p>${q.done ? '<button class="primary" data-next>Next word</button>' : ''}</div>`;
}
function newTyped() {
  const v = pick(VOCAB), k = pick(['translate', 'plural', 'article']);
  tq = k === 'translate' ? { p: `Type the Spanish word for “${v.en}”.`, a: v.es }
    : k === 'plural' ? { p: `Write the plural of “${v.es}”.`, a: v.pl }
    : { p: `Which article fits? ___ ${v.es} (el or la)`, a: v.g === 'm' ? 'el' : 'la' };
}
const vTyped = () => { if (!tq) newTyped(); return form(`TYPED QUIZ · ${tScore.ok} OF ${tScore.n} CORRECT`, tq.p, tq, 'Tip: use the buttons to type accents and ñ.'); };
function vReview() {
  if (!rq) { const v = due()[0]; if (v) rq = { v, a: v.es }; }
  if (!rq) return `<div class="quiz-box"><h3>All caught up! 🎉</h3><p class="fb good">No cards due. Next review: ${Object.values(S.cards).map(c => c.next).sort()[0]}.</p></div>`;
  const v = rq.v;
  return form(`REVIEW · ${due().length} DUE`, `What’s the Spanish for “${v.en}”? <small>(${v.g === 'm' ? 'masculine' : 'feminine'} noun)</small>`, rq, 'Cards come back sooner when you miss them.');
}

let typedRun = 0; // right answers in a row, for the sound
function renderLab(focus) {
  document.querySelectorAll('.dialect button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.dialect));
  $('#dueCount').textContent = due().length;
  renderGoals();
  $('#wordsLearned').textContent = learned();
  $('#labBody').innerHTML = { sounds: vSounds, verbs: vVerbs, typed: vTyped, review: vReview }[tab]();
  if (focus) { const i = $('#ans'); if (i && !i.disabled) i.focus(); }
}
async function check() {
  const q = tab === 'typed' ? tq : rq, inp = $('#ans');
  if (!q || q.done || !inp || !inp.value.trim()) return;
  const answer = inp.value;
  const g = grade(answer, q.a);
  if (!g.ok && !g.close && tab === 'typed') {
    const list = await loadWordList();
    // Ignore a stale response if the user changed tabs while the file loaded.
    if (tab !== 'typed' || inp.value !== answer) return;
    if (list && lookUp(list, clean(answer)).ok) {
      g.msg = `“${answer}” is a Spanish word, but the answer here is “${q.a}”.`;
    }
  }
  q.done = true; q.cls = g.ok ? 'good' : g.close ? 'near' : 'bad'; q.msg = g.msg;
  if (tab === 'typed') { tScore.n++; if (g.ok) tScore.ok++; }
  else {
    const c = S.cards[q.v.es]; sm2(c, g.ok ? 5 : g.close ? 3 : 1);
    q.msg += ` You’ll see it again in ${c.interval} day${c.interval > 1 ? 's' : ''}.`; store.set('cards', S.cards);
  }
  bumpDaily(); window.touchStreak(); renderLab(); renderGoals(true);
  typedRun = g.ok ? typedRun + 1 : 0;
  if (S.daily.n === 10) { feel.finish(); feel.confetti(); notify('¡Meta cumplida! You reached today’s goal of 10 answers.'); }
  else if (g.ok) feel.right(typedRun); else if (g.close) feel.right(1); else feel.miss();
  const next = $('[data-next]'); if (next) next.focus({ preventScroll: true }); // so Enter moves on
}

/* ---------- daily goal ---------- */
function bumpDaily() { if (S.daily.date !== today()) S.daily = { date: today(), n: 0 }; S.daily.n++; store.set('daily', S.daily); }
function renderGoals(fresh) {
  const goal = 10, d = due().length;
  $('#goalText').textContent = `${S.daily.n} of ${goal} answers`;
  feel.count($('#goalFlags'), Math.min(goal, S.daily.n), goal, { fresh: fresh && S.daily.n <= goal ? S.daily.n - 1 : -1 });
  $('#goalDue').textContent = `${d} card${d === 1 ? '' : 's'}`;
  $('#goalScore').textContent = tScore.n ? `${tScore.ok} of ${tScore.n} correct` : 'No quiz yet';
}

/* ---------- word bank ---------- */
// [spanish, english, type, category (n/v/p/o), example, example translation]
const EXTRA_WORDS = [
  // Family and people
  ['madre','mother','n','La madre está en casa.','The mother is at home.'],
  ['padre','father','n','Mi padre trabaja mucho.','My father works a lot.'],
  ['hermano','brother','n','Mi hermano estudia español.','My brother studies Spanish.'],
  ['hermana','sister','n','Mi hermana es amable.','My sister is kind.'],
  ['hijo','son','n','Su hijo juega afuera.','Her son plays outside.'],
  ['hija','daughter','n','Mi hija lee un libro.','My daughter reads a book.'],
  ['abuelo','grandfather','n','Mi abuelo cuenta historias.','My grandfather tells stories.'],
  ['abuela','grandmother','n','Mi abuela cocina bien.','My grandmother cooks well.'],
  ['tío','uncle','n','Mi tío vive aquí.','My uncle lives here.'],
  ['tía','aunt','n','Mi tía tiene un perro.','My aunt has a dog.'],
  ['primo','cousin','n','Mi primo es estudiante.','My cousin is a student.'],
  ['prima','female cousin','n','Mi prima canta muy bien.','My cousin sings very well.'],
  ['bebé','baby','n','El bebé está durmiendo.','The baby is sleeping.'],
  ['niño','boy / child','n','El niño corre rápido.','The boy runs fast.'],
  ['niña','girl / child','n','La niña dibuja flores.','The girl draws flowers.'],
  ['hombre','man','n','El hombre lee el periódico.','The man reads the newspaper.'],
  ['mujer','woman','n','La mujer compra pan.','The woman buys bread.'],
  ['persona','person','n','Esa persona es amable.','That person is kind.'],
  ['amiga','female friend','n','Mi amiga vive cerca.','My friend lives nearby.'],
  ['vecino','neighbor','n','Mi vecino tiene un gato.','My neighbor has a cat.'],

  // Home and household
  ['puerta','door','n','La puerta está abierta.','The door is open.'],
  ['ventana','window','n','La ventana es grande.','The window is big.'],
  ['pared','wall','n','La pared es blanca.','The wall is white.'],
  ['suelo','floor','n','El suelo está limpio.','The floor is clean.'],
  ['techo','ceiling / roof','n','El techo es alto.','The ceiling is high.'],
  ['habitación','room','n','Mi habitación está limpia.','My room is clean.'],
  ['dormitorio','bedroom','n','El dormitorio es pequeño.','The bedroom is small.'],
  ['baño','bathroom','n','El baño está ocupado.','The bathroom is occupied.'],
  ['cocina','kitchen','n','La cocina está limpia.','The kitchen is clean.'],
  ['jardín','garden','n','El jardín tiene flores.','The garden has flowers.'],
  ['cama','bed','n','La cama es cómoda.','The bed is comfortable.'],
  ['silla','chair','n','La silla es nueva.','The chair is new.'],
  ['sofá','sofa','n','El sofá es cómodo.','The sofa is comfortable.'],
  ['puente','bridge','n','El puente es largo.','The bridge is long.'],
  ['espejo','mirror','n','El espejo está limpio.','The mirror is clean.'],
  ['reloj','clock / watch','n','El reloj marca las ocho.','The clock shows eight.'],
  ['llave','key','n','Tengo la llave.','I have the key.'],
  ['teléfono','telephone','n','Mi teléfono está aquí.','My phone is here.'],
  ['computadora','computer','n','La computadora funciona bien.','The computer works well.'],
  ['lámpara','lamp','n','La lámpara está encendida.','The lamp is on.'],

  // Food and drinks
  ['pan','bread','n','Como pan por la mañana.','I eat bread in the morning.'],
  ['arroz','rice','n','El arroz está caliente.','The rice is hot.'],
  ['leche','milk','n','Bebo leche cada día.','I drink milk every day.'],
  ['agua','water','n','Necesito un vaso de agua.','I need a glass of water.'],
  ['café','coffee','n','Tomo café por la mañana.','I drink coffee in the morning.'],
  ['té','tea','n','Quiero una taza de té.','I want a cup of tea.'],
  ['queso','cheese','n','El queso está delicioso.','The cheese is delicious.'],
  ['huevo','egg','n','Como un huevo en el desayuno.','I eat an egg for breakfast.'],
  ['pollo','chicken','n','El pollo está rico.','The chicken is tasty.'],
  ['pescado','fish','n','Me gusta el pescado.','I like fish.'],
  ['carne','meat','n','La carne está caliente.','The meat is hot.'],
  ['sopa','soup','n','La sopa está lista.','The soup is ready.'],
  ['ensalada','salad','n','Quiero una ensalada fresca.','I want a fresh salad.'],
  ['plátano','banana','n','Como un plátano.','I eat a banana.'],
  ['naranja','orange','n','La naranja es dulce.','The orange is sweet.'],
  ['uva','grape','n','La uva es pequeña.','The grape is small.'],
  ['fresa','strawberry','n','La fresa es roja.','The strawberry is red.'],
  ['limón','lemon','n','El limón es amarillo.','The lemon is yellow.'],
  ['patata','potato','n','La patata está cocida.','The potato is cooked.'],
  ['tomate','tomato','n','El tomate está fresco.','The tomato is fresh.'],
  ['cebolla','onion','n','La cebolla está en la mesa.','The onion is on the table.'],
  ['azúcar','sugar','n','El café tiene azúcar.','The coffee has sugar.'],
  ['sal','salt','n','La sopa necesita sal.','The soup needs salt.'],
  ['desayuno','breakfast','n','El desayuno está listo.','Breakfast is ready.'],
  ['almuerzo','lunch','n','El almuerzo es a las doce.','Lunch is at twelve.'],
  ['cena','dinner','n','La cena está deliciosa.','Dinner is delicious.'],

  // School and learning
  ['escuela','school','n','La escuela está cerca.','The school is nearby.'],
  ['estudiante','student','n','El estudiante estudia español.','The student studies Spanish.'],
  ['profesor','teacher','n','El profesor explica la lección.','The teacher explains the lesson.'],
  ['profesora','female teacher','n','La profesora es amable.','The teacher is kind.'],
  ['clase','class','n','La clase empieza temprano.','The class starts early.'],
  ['lección','lesson','n','La lección es interesante.','The lesson is interesting.'],
  ['tarea','homework / task','n','Termino mi tarea hoy.','I finish my homework today.'],
  ['examen','exam','n','El examen es mañana.','The exam is tomorrow.'],
  ['pregunta','question','n','Tengo una pregunta.','I have a question.'],
  ['respuesta','answer','n','La respuesta es correcta.','The answer is correct.'],
  ['papel','paper','n','Necesito una hoja de papel.','I need a sheet of paper.'],
  ['lápiz','pencil','n','Escribo con un lápiz.','I write with a pencil.'],
  ['bolígrafo','pen','n','Mi bolígrafo es azul.','My pen is blue.'],
  ['mochila','backpack','n','Mi mochila es pesada.','My backpack is heavy.'],
  ['pizarra','board','n','La pizarra está limpia.','The board is clean.'],
  ['biblioteca','library','n','Leo en la biblioteca.','I read in the library.'],
  ['universidad','university','n','Estudio en la universidad.','I study at the university.'],
  ['asignatura','subject','n','Mi asignatura favorita es informática.','My favorite subject is computer science.'],
  ['idioma','language','n','El español es un idioma.','Spanish is a language.'],
  ['palabra','word','n','Esta palabra es nueva.','This word is new.'],

  // Places and travel
  ['país','country','n','España es un país europeo.','Spain is a European country.'],
  ['pueblo','town / village','n','Mi pueblo es tranquilo.','My village is peaceful.'],
  ['calle','street','n','La calle está vacía.','The street is empty.'],
  ['avenida','avenue','n','La avenida es larga.','The avenue is long.'],
  ['mercado','market','n','Voy al mercado.','I go to the market.'],
  ['tienda','shop / store','n','La tienda está abierta.','The store is open.'],
  ['hospital','hospital','n','El hospital está cerca.','The hospital is nearby.'],
  ['farmacia','pharmacy','n','Necesito ir a la farmacia.','I need to go to the pharmacy.'],
  ['restaurante','restaurant','n','El restaurante está lleno.','The restaurant is full.'],
  ['hotel','hotel','n','El hotel es cómodo.','The hotel is comfortable.'],
  ['parque','park','n','Caminamos por el parque.','We walk through the park.'],
  ['playa','beach','n','La playa es hermosa.','The beach is beautiful.'],
  ['montaña','mountain','n','La montaña es alta.','The mountain is tall.'],
  ['río','river','n','El río es largo.','The river is long.'],
  ['mar','sea','n','El mar está tranquilo.','The sea is calm.'],
  ['aeropuerto','airport','n','Llegamos al aeropuerto.','We arrive at the airport.'],
  ['estación','station','n','La estación está llena.','The station is crowded.'],
  ['autobús','bus','n','Espero el autobús.','I wait for the bus.'],
  ['tren','train','n','El tren llega pronto.','The train arrives soon.'],
  ['avión','airplane','n','El avión vuela alto.','The airplane flies high.'],
  ['bicicleta','bicycle','n','Mi bicicleta es nueva.','My bicycle is new.'],
  ['coche','car','n','El coche es rápido.','The car is fast.'],
  ['camino','path / road','n','Este camino es corto.','This path is short.'],
  ['viaje','trip','n','El viaje fue divertido.','The trip was fun.'],
  ['maleta','suitcase','n','Mi maleta está llena.','My suitcase is full.'],

  // Body and health
  ['cabeza','head','n','Me duele la cabeza.','My head hurts.'],
  ['cara','face','n','Me lavo la cara.','I wash my face.'],
  ['ojo','eye','n','Tengo los ojos marrones.','I have brown eyes.'],
  ['oreja','ear','n','Me duele la oreja.','My ear hurts.'],
  ['nariz','nose','n','Tengo la nariz fría.','My nose is cold.'],
  ['boca','mouth','n','Abre la boca, por favor.','Open your mouth, please.'],
  ['diente','tooth','n','Me duele un diente.','One of my teeth hurts.'],
  ['cuello','neck','n','Me duele el cuello.','My neck hurts.'],
  ['hombro','shoulder','n','Me duele el hombro.','My shoulder hurts.'],
  ['brazo','arm','n','Levanta el brazo.','Raise your arm.'],
  ['mano','hand','n','Lávate las manos.','Wash your hands.'],
  ['dedo','finger / toe','n','Me corté un dedo.','I cut a finger.'],
  ['pierna','leg','n','Mi pierna está cansada.','My leg is tired.'],
  ['rodilla','knee','n','Me duele la rodilla.','My knee hurts.'],
  ['pie','foot','n','Tengo frío en los pies.','My feet are cold.'],
  ['corazón','heart','n','El corazón late rápido.','The heart beats quickly.'],
  ['estómago','stomach','n','Me duele el estómago.','My stomach hurts.'],
  ['espalda','back','n','Me duele la espalda.','My back hurts.'],
  ['sangre','blood','n','La sangre es roja.','Blood is red.'],
  ['salud','health','n','La salud es importante.','Health is important.'],

  // Nature and weather
  ['sol','sun','n','El sol brilla hoy.','The sun shines today.'],
  ['luna','moon','n','La luna está brillante.','The moon is bright.'],
  ['estrella','star','n','Veo una estrella.','I see a star.'],
  ['cielo','sky','n','El cielo está azul.','The sky is blue.'],
  ['nube','cloud','n','Una nube cubre el sol.','A cloud covers the sun.'],
  ['lluvia','rain','n','La lluvia empieza ahora.','The rain starts now.'],
  ['viento','wind','n','El viento es fuerte.','The wind is strong.'],
  ['nieve','snow','n','La nieve es blanca.','The snow is white.'],
  ['tormenta','storm','n','La tormenta es fuerte.','The storm is strong.'],
  ['árbol','tree','n','El árbol es alto.','The tree is tall.'],
  ['flor','flower','n','La flor es bonita.','The flower is pretty.'],
  ['hoja','leaf / sheet','n','La hoja es verde.','The leaf is green.'],
  ['bosque','forest','n','El bosque es grande.','The forest is large.'],
  ['tierra','earth / soil','n','La tierra está húmeda.','The soil is wet.'],
  ['fuego','fire','n','El fuego está caliente.','The fire is hot.'],
  ['animal','animal','n','El animal está tranquilo.','The animal is calm.'],
  ['pájaro','bird','n','El pájaro canta.','The bird sings.'],
  ['caballo','horse','n','El caballo corre.','The horse runs.'],
  ['vaca','cow','n','La vaca come hierba.','The cow eats grass.'],
  ['pez','fish','n','El pez nada.','The fish swims.'],

  // Common verbs
  ['ser','to be','v','Quiero ser médico.','I want to be a doctor.'],
  ['estar','to be','v','Quiero estar aquí.','I want to be here.'],
  ['hacer','to do / make','v','Voy a hacer la tarea.','I am going to do the homework.'],
  ['decir','to say / tell','v','Quiero decir algo.','I want to say something.'],
  ['ver','to see','v','Puedo ver el mar.','I can see the sea.'],
  ['mirar','to look at','v','Me gusta mirar las estrellas.','I like looking at the stars.'],
  ['escuchar','to listen','v','Me gusta escuchar música.','I like listening to music.'],
  ['oír','to hear','v','Puedo oír la lluvia.','I can hear the rain.'],
  ['leer','to read','v','Quiero leer este libro.','I want to read this book.'],
  ['escribir','to write','v','Voy a escribir una carta.','I am going to write a letter.'],
  ['aprender','to learn','v','Quiero aprender español.','I want to learn Spanish.'],
  ['enseñar','to teach','v','Me gusta enseñar idiomas.','I like teaching languages.'],
  ['estudiar','to study','v','Necesito estudiar hoy.','I need to study today.'],
  ['trabajar','to work','v','Tengo que trabajar mañana.','I have to work tomorrow.'],
  ['jugar','to play','v','Quiero jugar contigo.','I want to play with you.'],
  ['correr','to run','v','Me gusta correr por la mañana.','I like running in the morning.'],
  ['caminar','to walk','v','Vamos a caminar juntos.','We are going to walk together.'],
  ['nadar','to swim','v','Quiero nadar en el mar.','I want to swim in the sea.'],
  ['bailar','to dance','v','Me gusta bailar.','I like dancing.'],
  ['cantar','to sing','v','Ella sabe cantar.','She knows how to sing.'],
  ['cocinar','to cook','v','Voy a cocinar la cena.','I am going to cook dinner.'],
  ['comprar','to buy','v','Necesito comprar pan.','I need to buy bread.'],
  ['vender','to sell','v','Quieren vender su casa.','They want to sell their house.'],
  ['pagar','to pay','v','Voy a pagar la cuenta.','I am going to pay the bill.'],
  ['abrir','to open','v','Puedes abrir la ventana.','You can open the window.'],
  ['cerrar','to close','v','Necesito cerrar la puerta.','I need to close the door.'],
  ['entrar','to enter','v','Puedes entrar ahora.','You can enter now.'],
  ['salir','to leave / go out','v','Vamos a salir temprano.','We are going to leave early.'],
  ['llegar','to arrive','v','Quiero llegar temprano.','I want to arrive early.'],
  ['volver','to return','v','Voy a volver mañana.','I am going to return tomorrow.'],
  ['esperar','to wait / hope','v','Voy a esperar aquí.','I am going to wait here.'],
  ['buscar','to look for','v','Necesito buscar mis llaves.','I need to look for my keys.'],
  ['encontrar','to find','v','Quiero encontrar mi libro.','I want to find my book.'],
  ['usar','to use','v','Voy a usar la computadora.','I am going to use the computer.'],
  ['necesitar','to need','v','Necesito descansar.','I need to rest.'],
  ['ayudar','to help','v','Quiero ayudar a mi familia.','I want to help my family.'],
  ['llamar','to call','v','Voy a llamar a mi madre.','I am going to call my mother.'],
  ['vivir','to live','v','Quiero vivir cerca del mar.','I want to live near the sea.'],
  ['dormir','to sleep','v','Necesito dormir temprano.','I need to sleep early.'],
  ['despertar','to wake up','v','Quiero despertar temprano.','I want to wake up early.'],
  ['sentir','to feel','v','Puedo sentir el viento.','I can feel the wind.'],
  ['pensar','to think','v','Necesito pensar primero.','I need to think first.'],
  ['creer','to believe','v','Quiero creer en ti.','I want to believe in you.'],
  ['recordar','to remember','v','Quiero recordar este día.','I want to remember this day.'],
  ['olvidar','to forget','v','No quiero olvidar.','I do not want to forget.'],
  ['elegir','to choose','v','Puedes elegir uno.','You can choose one.'],
  ['cambiar','to change','v','Quiero cambiar mi plan.','I want to change my plan.'],
  ['seguir','to follow / continue','v','Voy a seguir estudiando.','I am going to keep studying.'],
  ['ganar','to win / earn','v','Quiero ganar el partido.','I want to win the match.'],
  ['perder','to lose','v','No quiero perder.','I do not want to lose.'],
  ['llevar','to carry / wear','v','Voy a llevar una chaqueta.','I am going to wear a jacket.'],
  ['traer','to bring','v','Voy a traer agua.','I am going to bring water.'],
  ['mandar','to send / order','v','Voy a mandar un mensaje.','I am going to send a message.'],
  ['recibir','to receive','v','Espero recibir una carta.','I hope to receive a letter.'],
  ['preguntar','to ask','v','Quiero preguntar algo.','I want to ask something.'],
  ['responder','to answer','v','Necesito responder ahora.','I need to answer now.'],
  ['explicar','to explain','v','Voy a explicar la respuesta.','I am going to explain the answer.'],
  ['mostrar','to show','v','Quiero mostrarte mi casa.','I want to show you my house.'],
  ['crear','to create','v','Me gusta crear cosas.','I like creating things.'],
  ['construir','to build','v','Quieren construir una escuela.','They want to build a school.'],
  ['romper','to break','v','No quiero romper el vaso.','I do not want to break the glass.'],
  ['limpiar','to clean','v','Voy a limpiar mi habitación.','I am going to clean my room.'],
  ['lavar','to wash','v','Necesito lavar la ropa.','I need to wash the clothes.'],
  ['cortar','to cut','v','Voy a cortar el pan.','I am going to cut the bread.'],
  ['preparar','to prepare','v','Voy a preparar la comida.','I am going to prepare the food.'],
  ['terminar','to finish','v','Quiero terminar mi tarea.','I want to finish my homework.'],
  ['empezar','to begin','v','La clase va a empezar.','The class is going to begin.'],
  ['continuar','to continue','v','Vamos a continuar mañana.','We are going to continue tomorrow.'],
  ['descansar','to rest','v','Necesito descansar un poco.','I need to rest a little.'],
  ['viajar','to travel','v','Quiero viajar por España.','I want to travel around Spain.'],
  ['conducir','to drive','v','Aprendo a conducir.','I am learning to drive.'],
  ['volar','to fly','v','Me gusta volar en avión.','I like flying by plane.'],
  ['subir','to go up / upload','v','Vamos a subir las escaleras.','We are going to go up the stairs.'],
  ['bajar','to go down / lower','v','Voy a bajar del autobús.','I am going to get off the bus.'],
  ['caer','to fall','v','Las hojas van a caer.','The leaves are going to fall.'],
  ['reír','to laugh','v','Me gusta reír contigo.','I like laughing with you.'],
  ['llorar','to cry','v','El bebé empieza a llorar.','The baby starts to cry.'],
  ['sonreír','to smile','v','Me gusta sonreír.','I like to smile.'],
  ['amar','to love','v','Te quiero mucho.','I love you very much.'],
  ['odiar','to hate','v','No quiero odiar a nadie.','I do not want to hate anyone.'],
  ['preferir','to prefer','v','Prefiero el té.','I prefer tea.'],
  ['probar','to try / taste','v','Quiero probar esta comida.','I want to try this food.'],
  ['servir','to serve','v','Voy a servir la cena.','I am going to serve dinner.'],
  ['beber','to drink','v','Necesito beber agua.','I need to drink water.'],
  ['desear','to wish / desire','v','Te deseo mucha suerte.','I wish you good luck.'],
  ['permitir','to allow','v','No permiten entrar aquí.','They do not allow entry here.'],
  ['decidir','to decide','v','Necesito decidir hoy.','I need to decide today.'],
  ['intentar','to try / attempt','v','Voy a intentarlo otra vez.','I am going to try again.'],
  ['practicar','to practice','v','Quiero practicar español.','I want to practice Spanish.'],

  // Descriptions and colors
  ['pequeño','small','o','El perro es pequeño.','The dog is small.'],
  ['alto','tall / high','o','El edificio es alto.','The building is tall.'],
  ['bajo','short / low','o','La mesa es baja.','The table is low.'],
  ['largo','long','o','El camino es largo.','The road is long.'],
  ['corto','short','o','El libro es corto.','The book is short.'],
  ['nuevo','new','o','Tengo un teléfono nuevo.','I have a new phone.'],
  ['viejo','old','o','El edificio es viejo.','The building is old.'],
  ['joven','young','o','Mi vecino es joven.','My neighbor is young.'],
  ['bonito','pretty','o','El jardín es bonito.','The garden is pretty.'],
  ['hermoso','beautiful','o','El paisaje es hermoso.','The scenery is beautiful.'],
  ['feo','ugly','o','El dibujo es feo.','The drawing is ugly.'],
  ['bueno','good','o','Es un buen libro.','It is a good book.'],
  ['malo','bad','o','El tiempo es malo.','The weather is bad.'],
  ['fácil','easy','o','La pregunta es fácil.','The question is easy.'],
  ['difícil','difficult','o','El examen es difícil.','The exam is difficult.'],
  ['rápido','fast','o','El tren es rápido.','The train is fast.'],
  ['lento','slow','o','El autobús es lento.','The bus is slow.'],
  ['fuerte','strong','o','El viento es fuerte.','The wind is strong.'],
  ['débil','weak','o','Me siento débil.','I feel weak.'],
  ['caliente','hot','o','El café está caliente.','The coffee is hot.'],
  ['frío','cold','o','El agua está fría.','The water is cold.'],
  ['limpio','clean','o','El cuarto está limpio.','The room is clean.'],
  ['sucio','dirty','o','El suelo está sucio.','The floor is dirty.'],
  ['lleno','full','o','El vaso está lleno.','The glass is full.'],
  ['vacío','empty','o','El vaso está vacío.','The glass is empty.'],
  ['abierto','open','o','El museo está abierto.','The museum is open.'],
  ['cerrado','closed','o','El mercado está cerrado.','The market is closed.'],
  ['feliz','happy','o','Estoy feliz hoy.','I am happy today.'],
  ['triste','sad','o','Estoy un poco triste.','I am a little sad.'],
  ['enojado','angry','o','Estoy enojado ahora.','I am angry now.'],
  ['cansado','tired','o','Estoy cansado después del trabajo.','I am tired after work.'],
  ['enfermo','sick','o','Mi hermano está enfermo.','My brother is sick.'],
  ['sano','healthy','o','Quiero estar sano.','I want to be healthy.'],
  ['amable','kind','o','La profesora es amable.','The teacher is kind.'],
  ['inteligente','intelligent','o','Ella es inteligente.','She is intelligent.'],
  ['interesante','interesting','o','El libro es interesante.','The book is interesting.'],
  ['importante','important','o','La familia es importante.','Family is important.'],
  ['posible','possible','o','Todo es posible.','Everything is possible.'],
  ['diferente','different','o','Tenemos ideas diferentes.','We have different ideas.'],
  ['igual','same / equal','o','Tenemos el mismo libro.','We have the same book.'],
  ['rojo','red','o','El coche es rojo.','The car is red.'],
  ['azul','blue','o','El cielo es azul.','The sky is blue.'],
  ['verde','green','o','La hierba es verde.','The grass is green.'],
  ['amarillo','yellow','o','El sol parece amarillo.','The sun looks yellow.'],
  ['negro','black','o','Mi gato es negro.','My cat is black.'],
  ['blanco','white','o','El papel es blanco.','The paper is white.'],
  ['gris','gray','o','El cielo está gris.','The sky is gray.'],
  ['marrón','brown','o','La mesa es marrón.','The table is brown.'],
  ['rosa','pink','o','La flor es rosa.','The flower is pink.'],
  ['morado','purple','o','El vestido es morado.','The dress is purple.'],

  // Time and frequency
  ['hoy','today','o','Hoy tengo clase.','I have class today.'],
  ['ayer','yesterday','o','Ayer fui al mercado.','Yesterday I went to the market.'],
  ['ahora','now','o','Ahora estoy en casa.','I am at home now.'],
  ['después','after / later','o','Hablamos después.','We will talk later.'],
  ['antes','before','o','Llega antes de las ocho.','Arrive before eight.'],
  ['pronto','soon','o','Volveré pronto.','I will return soon.'],
  ['tarde','late / afternoon','o','Llegué tarde.','I arrived late.'],
  ['temprano','early','o','Me levanto temprano.','I wake up early.'],
  ['siempre','always','o','Siempre estudio por la noche.','I always study at night.'],
  ['nunca','never','o','Nunca llego tarde.','I am never late.'],
  ['a veces','sometimes','o','A veces camino a casa.','Sometimes I walk home.'],
  ['frecuentemente','frequently','o','Frecuentemente leo libros.','I frequently read books.'],
  ['diario','daily','o','Hago ejercicio diario.','I exercise daily.'],
  ['semana','week','n','La semana tiene siete días.','The week has seven days.'],
  ['mes','month','n','Este mes es especial.','This month is special.'],
  ['año','year','n','El año empieza en enero.','The year begins in January.'],
  ['día','day','n','Hoy es un buen día.','Today is a good day.'],
  ['noche','night','n','La noche está tranquila.','The night is peaceful.'],
  ['mañana','morning','n','La mañana está fresca.','The morning is cool.'],
  ['tarde','afternoon','n','La tarde está soleada.','The afternoon is sunny.'],
  ['hora','hour / time','n','Tengo una hora libre.','I have one free hour.'],
  ['minuto','minute','n','Espera un minuto.','Wait one minute.'],
  ['segundo','second','n','Solo necesito un segundo.','I only need one second.'],
  ['lunes','Monday','n','El lunes tengo clase.','I have class on Monday.'],
  ['martes','Tuesday','n','El martes voy al mercado.','On Tuesday I go to the market.'],
  ['miércoles','Wednesday','n','El miércoles estudio.','I study on Wednesday.'],
  ['jueves','Thursday','n','El jueves trabajo.','I work on Thursday.'],
  ['viernes','Friday','n','El viernes salimos.','We go out on Friday.'],
  ['sábado','Saturday','n','El sábado descanso.','I rest on Saturday.'],
  ['domingo','Sunday','n','El domingo visito a mi familia.','On Sunday I visit my family.'],

  // Useful expressions
  ['hola','hello','p','Hola, ¿cómo estás?','Hello, how are you?'],
  ['adiós','goodbye','p','Adiós, hasta mañana.','Goodbye, see you tomorrow.'],
  ['buenos días','good morning','p','Buenos días, profesora.','Good morning, teacher.'],
  ['buenas tardes','good afternoon','p','Buenas tardes, señor.','Good afternoon, sir.'],
  ['buenas noches','good evening / good night','p','Buenas noches, mamá.','Good night, Mom.'],
  ['¿cómo estás?','how are you?','p','Hola, ¿cómo estás?','Hello, how are you?'],
  ['estoy bien','I am fine','p','Estoy bien, gracias.','I am fine, thank you.'],
  ['muchas gracias','thank you very much','p','Muchas gracias por venir.','Thank you very much for coming.'],
  ['lo siento','I am sorry','p','Lo siento mucho.','I am very sorry.'],
  ['perdón','excuse me / sorry','p','Perdón, ¿dónde está el baño?','Excuse me, where is the bathroom?'],
  ['con permiso','excuse me','p','Con permiso, necesito pasar.','Excuse me, I need to pass.'],
  ['no entiendo','I do not understand','p','Lo siento, no entiendo.','Sorry, I do not understand.'],
  ['entiendo','I understand','p','Sí, entiendo la pregunta.','Yes, I understand the question.'],
  ['¿qué pasa?','what is happening?','p','¿Qué pasa aquí?','What is happening here?'],
  ['¿qué tal?','how is it going?','p','Hola, ¿qué tal?','Hello, how is it going?'],
  ['¿cuánto cuesta?','how much does it cost?','p','¿Cuánto cuesta este libro?','How much does this book cost?'],
  ['¿dónde está?','where is it?','p','¿Dónde está la estación?','Where is the station?'],
  ['¿qué hora es?','what time is it?','p','Disculpe, ¿qué hora es?','Excuse me, what time is it?'],
  ['no hay problema','no problem','p','No hay problema, te ayudo.','No problem, I will help you.'],
  ['por supuesto','of course','p','Por supuesto, puedo ayudarte.','Of course, I can help you.'],
  ['tal vez','maybe','p','Tal vez vaya mañana.','Maybe I will go tomorrow.'],
  ['está bien','that is fine / okay','p','Está bien, nos vemos mañana.','That is fine, see you tomorrow.'],
  ['buena suerte','good luck','p','Buena suerte en el examen.','Good luck on the exam.'],
  ['feliz cumpleaños','happy birthday','p','¡Feliz cumpleaños, Ana!','Happy birthday, Ana!'],
  ['bienvenido','welcome','p','Bienvenido a nuestra casa.','Welcome to our house.'],
  ['hasta mañana','see you tomorrow','p','Hasta mañana, amigos.','See you tomorrow, friends.'],
  ['hasta pronto','see you soon','p','Hasta pronto, nos vemos.','See you soon, see you later.'],
  ['te quiero','I love you / care about you','p','Te quiero mucho.','I love you very much.'],
  ['tengo hambre','I am hungry','p','Tengo hambre, vamos a comer.','I am hungry, let us eat.'],
  ['tengo sed','I am thirsty','p','Tengo sed, quiero agua.','I am thirsty, I want water.'],
  ['tengo sueño','I am sleepy','p','Tengo sueño, voy a dormir.','I am sleepy, I am going to sleep.'],
  ['no sé','I do not know','p','No sé la respuesta.','I do not know the answer.'],
  ['claro que sí','of course / certainly','p','Claro que sí, te ayudo.','Of course, I will help you.'],
  ['¿puedes ayudarme?','can you help me?','p','¿Puedes ayudarme, por favor?','Can you help me, please?'],
  ['me gusta','I like it','p','Me gusta la música.','I like music.'],
  ['no me gusta','I do not like it','p','No me gusta el café.','I do not like coffee.'],
  ['mucho mejor','much better','p','Hoy me siento mucho mejor.','I feel much better today.'],
  ['de acuerdo','agreed / okay','p','De acuerdo, nos vamos.','Agreed, we are leaving.'],
  ['qué bonito','how beautiful','p','¡Qué bonito es el jardín!','How beautiful the garden is!'],

  // Technology and everyday objects
  ['internet','internet','n','Uso internet para estudiar.','I use the internet to study.'],
  ['pantalla','screen','n','La pantalla es grande.','The screen is large.'],
  ['teclado','keyboard','n','El teclado está limpio.','The keyboard is clean.'],
  ['ratón','mouse','n','Necesito un ratón nuevo.','I need a new mouse.'],
  ['archivo','file','n','Guardo el archivo aquí.','I save the file here.'],
  ['carpeta','folder','n','El archivo está en la carpeta.','The file is in the folder.'],
  ['programa','program','n','El programa funciona bien.','The program works well.'],
  ['sistema','system','n','El sistema está actualizado.','The system is updated.'],
  ['red','network','n','La red está funcionando.','The network is working.'],
  ['contraseña','password','n','Cambio mi contraseña.','I change my password.'],
  ['correo','mail / email','n','Reviso mi correo.','I check my email.'],
  ['mensaje','message','n','Te mando un mensaje.','I send you a message.'],
  ['foto','photo','n','Tomo una foto.','I take a photo.'],
  ['imagen','image','n','La imagen es clara.','The image is clear.'],
  ['video','video','n','Veo un video educativo.','I watch an educational video.'],
  ['música','music','n','Escucho música todos los días.','I listen to music every day.'],
  ['canción','song','n','Esta canción es bonita.','This song is pretty.'],
  ['película','movie','n','Vemos una película esta noche.','We watch a movie tonight.'],
  ['juego','game','n','Este juego es divertido.','This game is fun.'],
  ['dinero','money','n','Necesito ahorrar dinero.','I need to save money.'],
  ['precio','price','n','El precio es justo.','The price is fair.'],
  ['cuenta','bill / account','n','Quiero pagar la cuenta.','I want to pay the bill.'],
  ['tarjeta','card','n','Tengo una tarjeta bancaria.','I have a bank card.'],
  ['regalo','gift','n','Este regalo es para ti.','This gift is for you.'],
  ['ropa','clothes','n','La ropa está limpia.','The clothes are clean.'],
  ['camisa','shirt','n','Mi camisa es blanca.','My shirt is white.'],
  ['pantalón','pants / trousers','n','El pantalón es negro.','The pants are black.'],
  ['vestido','dress','n','El vestido es bonito.','The dress is pretty.'],
  ['zapato','shoe','n','Este zapato es cómodo.','This shoe is comfortable.'],
  ['chaqueta','jacket','n','Necesito una chaqueta.','I need a jacket.'],
  ['bolso','handbag / bag','n','Mi bolso está aquí.','My bag is here.'],

  // Numbers and quantities
  ['cero','zero','o','Tengo cero errores.','I have zero mistakes.'],
  ['uno','one','o','Tengo un libro.','I have one book.'],
  ['dos','two','o','Tengo dos hermanos.','I have two siblings.'],
  ['tres','three','o','Hay tres sillas.','There are three chairs.'],
  ['cuatro','four','o','Veo cuatro perros.','I see four dogs.'],
  ['cinco','five','o','Tengo cinco minutos.','I have five minutes.'],
  ['seis','six','o','Hay seis estudiantes.','There are six students.'],
  ['siete','seven','o','La semana tiene siete días.','The week has seven days.'],
  ['ocho','eight','o','Son las ocho.','It is eight o’clock.'],
  ['nueve','nine','o','Tengo nueve lápices.','I have nine pencils.'],
  ['diez','ten','o','La clase empieza a las diez.','Class starts at ten.'],
  ['once','eleven','o','Son las once.','It is eleven o’clock.'],
  ['doce','twelve','o','Hay doce meses en un año.','There are twelve months in a year.'],
  ['trece','thirteen','o','Tengo trece monedas.','I have thirteen coins.'],
  ['catorce','fourteen','o','Hay catorce páginas.','There are fourteen pages.'],
  ['quince','fifteen','o','Espera quince minutos.','Wait fifteen minutes.'],
  ['veinte','twenty','o','Tengo veinte pesos.','I have twenty pesos.'],
  ['treinta','thirty','o','La clase dura treinta minutos.','The class lasts thirty minutes.'],
  ['cien','one hundred','o','Hay cien personas.','There are one hundred people.'],
  ['primero','first','o','Soy el primero en llegar.','I am the first to arrive.'],
  ['segundo','second','o','Vivo en el segundo piso.','I live on the second floor.'],
  ['tercero','third','o','Es el tercer día.','It is the third day.'],
  ['muchos','many','o','Hay muchos libros.','There are many books.'],
  ['pocos','few','o','Tengo pocos amigos aquí.','I have few friends here.'],
  ['todo','everything / all','o','Todo está bien.','Everything is fine.'],
  ['nada','nothing','o','No quiero nada.','I do not want anything.'],
  ['algo','something','o','Quiero decir algo.','I want to say something.'],
  ['cada','each / every','o','Leo cada día.','I read every day.'],
  ['otro','other / another','o','Quiero otro café.','I want another coffee.'],
  ['suficiente','enough','o','Tenemos suficiente tiempo.','We have enough time.'],

  // More everyday verbs
  ['borrar','to erase / delete','v','Voy a borrar el archivo.','I am going to delete the file.'],
  ['guardar','to save / keep','v','Voy a guardar mi trabajo.','I am going to save my work.'],
  ['descargar','to download','v','Necesito descargar el archivo.','I need to download the file.'],
  ['subir','to upload','v','Voy a subir la foto.','I am going to upload the photo.'],
  ['conectar','to connect','v','Necesito conectar el teléfono.','I need to connect the phone.'],
  ['encender','to turn on','v','Voy a encender la computadora.','I am going to turn on the computer.'],
  ['apagar','to turn off','v','Debes apagar la luz.','You should turn off the light.'],
  ['imprimir','to print','v','Voy a imprimir el documento.','I am going to print the document.'],
  ['clicar','to click','v','Debes clicar el botón.','You should click the button.'],
  ['compartir','to share','v','Quiero compartir la foto.','I want to share the photo.'],
  ['organizar','to organize','v','Voy a organizar mis notas.','I am going to organize my notes.'],
  ['planear','to plan','v','Necesito planear el viaje.','I need to plan the trip.'],
  ['desarrollar','to develop','v','Quiero desarrollar una aplicación.','I want to develop an application.'],
  ['diseñar','to design','v','Voy a diseñar una página web.','I am going to design a website.'],
  ['programar','to program','v','Me gusta programar.','I like programming.'],
  ['resolver','to solve','v','Quiero resolver el problema.','I want to solve the problem.'],
  ['analizar','to analyze','v','Vamos a analizar los datos.','We are going to analyze the data.'],
  ['revisar','to check / review','v','Necesito revisar el documento.','I need to review the document.'],
  ['comprobar','to verify / check','v','Voy a comprobar la respuesta.','I am going to check the answer.'],
  ['proteger','to protect','v','Debemos proteger los datos.','We must protect the data.'],
  ['compartir','to share','v','Puedes compartir el enlace.','You can share the link.'],
  ['apoyar','to support','v','Quiero apoyar a mis amigos.','I want to support my friends.'],
  ['participar','to participate','v','Quiero participar en la actividad.','I want to participate in the activity.'],
  ['asistir','to attend','v','Voy a asistir a la clase.','I am going to attend class.'],
  ['faltar','to be absent / lack','v','No quiero faltar a clase.','I do not want to miss class.'],
  ['aprobar','to pass / approve','v','Espero aprobar el examen.','I hope to pass the exam.'],
  ['suspender','to fail / suspend','v','No quiero suspender la asignatura.','I do not want to fail the subject.'],
  ['prender','to turn on / light','v','Voy a prender la lámpara.','I am going to turn on the lamp.'],
  ['apagar','to extinguish / turn off','v','Voy a apagar el fuego.','I am going to put out the fire.'],
  ['repetir','to repeat','v','¿Puedes repetir la pregunta?','Can you repeat the question?'],
  ['traducir','to translate','v','Necesito traducir esta palabra.','I need to translate this word.'],
  ['pronunciar','to pronounce','v','Quiero pronunciarlo bien.','I want to pronounce it correctly.'],
  ['significar','to mean','v','¿Qué significa esta palabra?','What does this word mean?'],
  ['deletrear','to spell','v','¿Puedes deletrear tu nombre?','Can you spell your name?'],
  ['contar','to count / tell','v','Voy a contar hasta diez.','I am going to count to ten.'],
  ['sumar','to add','v','Vamos a sumar los números.','We are going to add the numbers.'],
  ['restar','to subtract','v','Aprendo a restar.','I am learning to subtract.'],
  ['multiplicar','to multiply','v','Voy a multiplicar estos números.','I am going to multiply these numbers.'],
  ['dividir','to divide','v','Necesito dividir la cantidad.','I need to divide the amount.'],

  // More useful adjectives and adverbs
  ['cerca','near','o','La escuela está cerca.','The school is nearby.'],
  ['lejos','far','o','El mercado está lejos.','The market is far away.'],
  ['arriba','up / above','o','El libro está arriba.','The book is upstairs.'],
  ['abajo','down / below','o','El gato está abajo.','The cat is downstairs.'],
  ['dentro','inside','o','Estoy dentro de la casa.','I am inside the house.'],
  ['fuera','outside','o','Los niños juegan fuera.','The children play outside.'],
  ['delante','in front','o','Estoy delante de la puerta.','I am in front of the door.'],
  ['detrás','behind','o','El jardín está detrás de la casa.','The garden is behind the house.'],
  ['izquierda','left','o','Gira a la izquierda.','Turn left.'],
  ['derecha','right','o','Gira a la derecha.','Turn right.'],
  ['juntos','together','o','Estudiamos juntos.','We study together.'],
  ['solamente','only','o','Tengo solamente cinco minutos.','I only have five minutes.'],
  ['también','also','o','También quiero aprender.','I also want to learn.'],
  ['tampoco','neither / not either','o','Yo tampoco lo sé.','I do not know either.'],
  ['quizás','perhaps','o','Quizás llueva mañana.','Perhaps it will rain tomorrow.'],
  ['realmente','really','o','Realmente me gusta.','I really like it.'],
  ['especialmente','especially','o','Me gusta especialmente este libro.','I especially like this book.'],
  ['rápidamente','quickly','o','Corre rápidamente.','He runs quickly.'],
  ['lentamente','slowly','o','Habla lentamente, por favor.','Speak slowly, please.'],
  ['fácilmente','easily','o','Puedes aprender fácilmente.','You can learn easily.'],
  ['correctamente','correctly','o','Escribe correctamente.','Write correctly.'],
  ['probablemente','probably','o','Probablemente llegue mañana.','I will probably arrive tomorrow.'],
  ['exactamente','exactly','o','Eso es exactamente lo que quiero.','That is exactly what I want.'],
  ['aquí','here','o','Estoy aquí.','I am here.'],
  ['allí','there','o','El libro está allí.','The book is there.'],
  ['afuera','outside','o','Esperamos afuera.','We wait outside.'],
  ['adentro','inside','o','Pasa adentro.','Come inside.'],
  ['enseguida','right away','o','Voy enseguida.','I am coming right away.'],
  ['mientras','while','o','Escucho música mientras estudio.','I listen to music while studying.'],
  ['además','besides / furthermore','o','Además, necesito un lápiz.','Besides, I need a pencil.'],

  // Additional social phrases
  ['¿cómo te llamas?','what is your name?','p','Hola, ¿cómo te llamas?','Hello, what is your name?'],
  ['me llamo','my name is','p','Me llamo Carlos.','My name is Carlos.'],
  ['¿de dónde eres?','where are you from?','p','¿De dónde eres, Ana?','Where are you from, Ana?'],
  ['soy de','I am from','p','Soy de Filipinas.','I am from the Philippines.'],
  ['¿cuántos años tienes?','how old are you?','p','¿Cuántos años tienes?','How old are you?'],
  ['tengo veinte años','I am twenty years old','p','Tengo veinte años.','I am twenty years old.'],
  ['hablo un poco de español','I speak a little Spanish','p','Hablo un poco de español.','I speak a little Spanish.'],
  ['¿hablas inglés?','do you speak English?','p','¿Hablas inglés?','Do you speak English?'],
  ['más despacio, por favor','more slowly, please','p','Más despacio, por favor.','More slowly, please.'],
  ['¿puede repetirlo?','can you repeat it?','p','¿Puede repetirlo, por favor?','Can you repeat it, please?'],
  ['no comprendo','I do not understand','p','No comprendo esta frase.','I do not understand this sentence.'],
  ['¿qué significa?','what does it mean?','p','¿Qué significa esta palabra?','What does this word mean?'],
  ['¿puedo pasar?','may I come in?','p','¿Puedo pasar, profesora?','May I come in, teacher?'],
  ['necesito ayuda','I need help','p','Necesito ayuda con la tarea.','I need help with the homework.'],
  ['estoy perdido','I am lost','p','Estoy perdido, ¿dónde está la estación?','I am lost, where is the station?'],
  ['¿dónde puedo comer?','where can I eat?','p','¿Dónde puedo comer cerca?','Where can I eat nearby?'],
  ['la cuenta, por favor','the bill, please','p','La cuenta, por favor.','The bill, please.'],
  ['sin azúcar','without sugar','p','Quiero café sin azúcar.','I want coffee without sugar.'],
  ['con leche','with milk','p','Quiero té con leche.','I want tea with milk.'],
  ['para llevar','to go / takeaway','p','Un café para llevar, por favor.','A coffee to go, please.'],
  ['¿cuánto tiempo?','how long?','p','¿Cuánto tiempo tenemos?','How much time do we have?'],
  ['¿a qué hora?','at what time?','p','¿A qué hora empieza la clase?','At what time does class start?'],
  ['nos vemos pronto','see you soon','p','Nos vemos pronto, amigo.','See you soon, friend.'],
  ['que tengas un buen día','have a good day','p','Que tengas un buen día.','Have a good day.'],
  ['cuídate mucho','take good care of yourself','p','Cuídate mucho, hasta mañana.','Take good care of yourself, see you tomorrow.'],
  ['estoy de acuerdo','I agree','p','Estoy de acuerdo contigo.','I agree with you.'],
  ['no estoy de acuerdo','I disagree','p','No estoy de acuerdo con eso.','I disagree with that.'],
  ['no te preocupes','do not worry','p','No te preocupes, todo está bien.','Do not worry, everything is fine.'],
  ['qué pena','what a shame','p','¡Qué pena que no puedas venir!','What a shame you cannot come!'],
  ['me alegro','I am glad','p','Me alegro de verte.','I am glad to see you.']
];

// Start the bank before adding the expanded vocabulary entries below.
const WB = [];

// Convert each entry into the same six-field format used by WB.
const EXTRA_WB_FORMATTED = EXTRA_WORDS.map(
  ([spanish, english, type, exampleES, exampleEN]) => [
    spanish,
    english,
    type === 'n'
      ? `noun`
      : type === 'v'
      ? 'verb · regular/irregular'
      : type === 'p'
      ? 'phrase'
      : 'adjective / adverb',
    type,
    exampleES,
    exampleEN
  ]
);

WB.push(...EXTRA_WB_FORMATTED);
console.log('Total vocabulary words:', WB.length);

const CATS = [['all', 'All'], ['n', 'Nouns'], ['v', 'Verbs'], ['p', 'Phrases'], ['o', 'Other']];
const WB_PAGE = 12; // cards shown at a time, so the page stays short
let wbCat = 'all', wbShown = WB_PAGE, wbIdx = Math.floor(Date.now() / 864e5) % WB.length;
function showWord(i) {
  const [es, en, type, , ex, exEn] = WB[i];
  $('#spanishWord').textContent = es; $('#wordType').textContent = type; $('#englishWord').textContent = en;
  $('#exampleText').innerHTML = `${ex} <em>— ${exEn}</em>`;
}
function renderBank() {
  $('#wbChips').innerHTML = CATS.map(([k, l]) => `<button data-cat="${k}" class="${k === wbCat ? 'on' : ''}">${l}</button>`).join('');
  const list = WB.map((w, i) => [w, i]).filter(([w]) => wbCat === 'all' || w[3] === wbCat);
  $('#wbGrid').innerHTML = list.slice(0, wbShown).map(([w, i]) => `<button class="wb-card" data-wi="${i}"><strong>${w[0]}</strong><span>${w[1]}</span><small>${w[2]}</small></button>`).join('');
  const shown = Math.min(wbShown, list.length);
  $('#wbCount').textContent = `SHOWING ${shown} OF ${list.length} WORDS`;
  $('#wbMore').hidden = shown >= list.length; $('#wbLess').hidden = wbShown <= WB_PAGE;
}
async function checkDict() {
  const w = clean($('#dictInput').value), out = $('#dictOut'); if (!w) return;
  out.className = 'dict-out'; out.textContent = 'Checking…';
  const list = await loadWordList();
  if (clean($('#dictInput').value) !== w) return;
  const show = (kind, message) => { out.className = 'dict-out ' + kind; out.textContent = message; };
  if (!list) return show('bad', 'Could not load the word list. Check your connection and try again.');
  if (/\s/.test(w)) return show('', 'Check one word at a time.');
  const { ok, unsure, also } = lookUp(list, w), others = also.map(x => `“${x}”`).join(' or ');
  if (ok && unsure) show('good', `✓ “${w}” is in the word list. We can’t confirm its accent marks.`);
  else if (ok) show('good', `✓ “${w}” is a Spanish word.${others ? ` With different accents, ${others} is also a word.` : ''}`);
  else if (others) show('near', `Almost! Check the accents: ${others}.`);
  else if (list.byN.has(noAccents(w))) show('near', `Almost! It needs an ñ: ${list.byN.get(noAccents(w)).map(x => `“${x}”`).join(' or ')}.`);
  else show('bad', `“${w}” wasn’t found. Check the spelling.`);
}
$('#wbChips').addEventListener('click', e => { const t = e.target.closest('[data-cat]'); if (t) { wbCat = t.dataset.cat; wbShown = WB_PAGE; renderBank(); } });
$('#wbMore').onclick = () => { wbShown += WB_PAGE * 2; renderBank(); };
$('#wbLess').onclick = () => { wbShown = WB_PAGE; renderBank(); $('#wbChips').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
$('#wbGrid').addEventListener('click', e => { const t = e.target.closest('[data-wi]'); if (t) { wbIdx = +t.dataset.wi; showWord(wbIdx); $('.wotd').scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
$('#newWord').onclick = () => { let n; do { n = Math.floor(Math.random() * WB.length); } while (n === wbIdx); wbIdx = n; showWord(n); };
$('#dictBtn').onclick = checkDict;
$('#dictInput').addEventListener('keydown', e => { if (e.key === 'Enter') checkDict(); });

/* ---------- wiring ---------- */
$('#labBody').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.say) say(t);
  else if (t.dataset.verb) { verb = t.dataset.verb; renderLab(); }
  else if (t.dataset.ch) { const i = $('#ans'); if (i && !i.disabled) { i.value += t.dataset.ch; i.focus(); } }
  else if ('check' in t.dataset) check();
  else if ('next' in t.dataset) { if (tab === 'typed') newTyped(); else rq = null; renderLab(true); }
});
$('#labBody').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ans') { e.preventDefault(); check(); } });
// Each practice tool is its own page. pages.js says when one opens.
document.addEventListener('hola:page', e => {
  stopVoice();
  const next = { sounds: 'sounds', verbs: 'verbs', quiz: 'typed', review: 'review' }[e.detail.page]; if (!next) return;
  tab = next; renderLab(e.detail.moved && matchMedia('(hover: hover)').matches); // on a phone, don't pop up the keyboard
});
document.querySelectorAll('.dialect button').forEach(b => b.onclick = async () => {
  stopVoice(); S.dialect = b.dataset.d; await store.set('dialect', S.dialect); renderLab();
  notify(S.dialect === 'es-ES' ? 'Spanish from Spain: vosotros and “th” sounds.' : 'Latin American Spanish: ustedes and “s” sounds.');
});
document.addEventListener('hola:reset', async () => {
  S.cards = freshCards(); S.daily = { date: null, n: 0 }; S.streak = { n: 0, last: null }; tScore = { ok: 0, n: 0 }; rq = null; tq = null;
  await store.set('cards', S.cards); await store.set('streak', S.streak); await store.set('daily', S.daily); renderStreak(); renderLab();
});

async function loadState() {
  S.dialect = await store.get('dialect', 'es-LA');
  S.streak = await store.get('streak', { n: 0, last: null });
  S.daily = await store.get('daily', { date: null, n: 0 }); if (S.daily.date !== today()) S.daily = { date: today(), n: 0 };
  S.cards = freshCards(); const kept = await store.get('cards', {}); for (const w in S.cards) if (kept[w]) S.cards[w] = kept[w];
  if (S.streak.last && S.streak.last !== today() && S.streak.last !== addDays(-1)) S.streak.n = 0;
  header(); renderStreak(); renderLab();
}
loadState().then(() => { showWord(wbIdx); renderBank(); });

/* ---------- dark mode + color themes ---------- */
const LIGHT = [['wheat', 'Wheat field'], ['classic', 'Classic'], ['ocean', 'Ocean'], ['lavender', 'Lavender']];
let light = 'wheat', dark = false;
function applyTheme() {
  const v = dark ? 'dark' : light;
  v === 'classic' ? document.documentElement.removeAttribute('data-theme') : document.documentElement.setAttribute('data-theme', v);
  $('#themeBtn').setAttribute('aria-pressed', dark); $('#themeBtn').textContent = dark ? '☀' : '☾'; $('#themeBtn').title = dark ? 'Light mode' : 'Starry night';
  $('meta[name=theme-color]').content = { dark: '#0e1538', wheat: '#bcd8cc', ocean: '#f1f7f9', lavender: '#f6f3fb' }[v] || '#fbf8f1';
}
$('#themeBtn').onclick = async () => { dark = !dark; applyTheme(); await store.set('dark', dark); notify(dark ? 'Starry night on' : `Light mode on: ${LIGHT.find(x => x[0] === light)[1]}`); };
$('#paletteBtn').onclick = async () => {
  const n = LIGHT[(LIGHT.findIndex(x => x[0] === light) + 1) % LIGHT.length];
  light = n[0]; dark = false; applyTheme(); await store.set('theme', light); await store.set('dark', false); notify(`Theme: ${n[1]}`);
};
async function loadTheme() { const t = await store.get('theme', 'wheat'); light = LIGHT.some(x => x[0] === t) ? t : 'wheat'; dark = await store.get('dark', true); applyTheme(); }
loadTheme();
// Progress has arrived from another device.
document.addEventListener('hola:synced', () => { loadState(); loadTheme(); });
})();
