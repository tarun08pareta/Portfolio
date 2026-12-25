'use strict';

// Each interaction enhances native HTML. Links, the résumé and details work without JS.
const root = document.documentElement;
const menuButton = document.querySelector('.nav-toggle');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.site-header');
const mobile = window.matchMedia('(max-width: 56rem)');
const links = [...nav.querySelectorAll('a'), header.querySelector('a[href="#contact"]')];
const sections = links.map(link => document.querySelector(link.hash));

// The mobile navigation is a disclosure. Escape returns focus to the trigger.
function setMenu(open) {
  if (menuButton.getAttribute('aria-expanded') === String(open)) return;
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

// A tall screen can show both Skills and Contact at the bottom. Respect the
// selected link when its section cannot scroll up to the sticky header.
let active = -1;
function updateLocation() {
  const edge = header.offsetHeight;
  const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
  let current = 0;
  sections.forEach((section, index) => {
    const top = section.getBoundingClientRect().top;
    if (top <= edge + 48) current = index;
  });
  if (atEnd) {
    const target = sections.findIndex(section => '#' + section.id === location.hash);
    current = target >= 0 && sections[target].getBoundingClientRect().top >= edge - 1
      ? target : sections.length - 1;
  }
  if (current === active) return;
  if (active >= 0) links[active].removeAttribute('aria-current');
  links[current].setAttribute('aria-current', 'location');
  active = current;
}
window.addEventListener('scroll', updateLocation, { passive: true });
window.addEventListener('resize', updateLocation);
window.addEventListener('pageshow', updateLocation);
window.addEventListener('hashchange', updateLocation);
updateLocation();

const copyButton = document.querySelector('.copy');
const email = document.querySelector('.address');
const feedback = document.querySelector('.feedback');
let resetFeedback;

function showCopyResult(copied, message) {
  copyButton.querySelector('use').setAttribute('href', copied ? '#check' : '#copy');
  feedback.textContent = message;
}

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  clearTimeout(resetFeedback);
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    showCopyResult(true, 'Email address copied.');
  } catch {
    // An insecure origin or denied permission can prevent clipboard access.
    window.getSelection().selectAllChildren(email);
    showCopyResult(false, 'Address selected. Use your device’s copy command.');
  }
  resetFeedback = setTimeout(() => showCopyResult(false, ''), 3500);
});

document.querySelector('#year').textContent = new Date().getFullYear();
