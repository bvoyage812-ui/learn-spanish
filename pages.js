/* Shows one page at a time. Each page has its own address, such as #practice or #words,
   so the browser's Back button, bookmarks and refresh all work. index.html marks what belongs
   to each page with data-on, and features.css hides the rest.
   To add a page: add it here, in the small script at the top of index.html, and in features.css. */
(() => {
'use strict';
// address: [title, menu item to highlight]
const PAGES = {
  home: ['Home', 'home'], levels: ['My path', 'levels'], roadmap: ['Roadmap', 'roadmap'],
  practice: ['Practice', 'practice'], sounds: ['Sounds', 'practice'], verbs: ['Verbs', 'practice'],
  quiz: ['Typed quiz', 'practice'], review: ['Review', 'practice'], words: ['Word bank', 'words']
};
const root = document.documentElement, title = document.querySelector('#pageTitle');
function show(moved) {
  const hash = location.hash.slice(1), page = Object.hasOwn(PAGES, hash) ? hash : 'home', [name, menu] = PAGES[page];
  if (moved && page === root.dataset.page) return;
  root.dataset.page = page; title.textContent = name;
  document.title = page === 'home' ? 'Hola | Learn Spanish' : `${name} | Hola`;
  document.querySelectorAll('.nav-link').forEach(link => {
    const here = link.getAttribute('href') === '#' + menu;
    link.classList.toggle('active', here); here ? link.setAttribute('aria-current', 'page') : link.removeAttribute('aria-current');
  });
  if (moved) {
    closeMenu(); document.querySelectorAll('.modal.open .close').forEach(button => button.click()); // Back also leaves an open lesson; its place is saved
    scrollTo({ top: 0, behavior: 'instant' });
    if (page !== 'home') title.focus({ preventScroll: true });
  }
  document.dispatchEvent(new CustomEvent('hola:page', { detail: { page, moved } }));
}
addEventListener('hashchange', () => show(true));
show(false);
})();
