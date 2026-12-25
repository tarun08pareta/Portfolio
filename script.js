'use strict';

// Each interaction enhances native HTML. Links, the résumé and details work without JS.
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const menuButton = document.querySelector('.nav-toggle');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.site-header');
const mobile = window.matchMedia('(max-width: 56rem)');
const links = [...nav.querySelectorAll('a'), document.querySelector('.header-actions a')];
const sections = links.map(link => document.querySelector(link.hash));

function syncTheme() {
  const isLight = root.dataset.theme === 'light';
  themeButton.querySelector('use').setAttribute('href', isLight ? '#moon' : '#sun');
  themeButton.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
}
themeButton.hidden = false;
syncTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  syncTheme();
  try {
    localStorage.setItem('theme', root.dataset.theme);
  } catch { /* Keep the selection for this visit if storage is unavailable. */ }
});

// The mobile navigation is a disclosure. Escape returns focus to the trigger.
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
menuButton.hidden = false;
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

// Use the sticky header as the reading edge. Short final sections cannot reach it.
let active = -1;
function updateLocation() {
  const edge = header.offsetHeight + 80;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= edge) current = index;
  });
  if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) current = sections.length - 1;
  if (current === active) return;
  if (active >= 0) links[active].removeAttribute('aria-current');
  links[current].setAttribute('aria-current', 'location');
  active = current;
}
window.addEventListener('scroll', updateLocation, { passive: true });
window.addEventListener('resize', updateLocation);
window.addEventListener('pageshow', updateLocation);
updateLocation();

const copyButton = document.querySelector('.copy');
const email = document.querySelector('a[href^="mailto:"]');
const feedback = document.querySelector('.feedback');
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  let resetFeedback;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      feedback.textContent = 'Email address copied.';
    } catch {
      // The browser may expose the API but deny clipboard access.
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = 'Email selected. Use your device’s copy command.';
    }
    clearTimeout(resetFeedback);
    resetFeedback = setTimeout(() => { feedback.textContent = ''; }, 3500);
  });
}
document.querySelector('#year').textContent = new Date().getFullYear();
