'use strict';

// Each interaction enhances native HTML. Links, the résumé and details work without JS.
const root = document.documentElement;
const menuButton = /** @type {HTMLButtonElement} */ (document.querySelector('.nav-toggle'));
const header = /** @type {HTMLElement} */ (document.querySelector('.site-header'));
const progress = /** @type {HTMLElement} */ (header.querySelector('.reading-progress'));
const mobile = window.matchMedia('(max-width: 56rem)');
const links = header.querySelectorAll('nav a, a[href="#contact"]');
const chapters = Array.from(links, link => link.getAttribute('href'));
const sections = chapters.map(hash => document.querySelector(hash));

const devicon = /** @type {HTMLLinkElement} */ (document.getElementById('devicon'));
if (devicon.sheet) devicon.media = 'all';
else devicon.addEventListener('load', () => { devicon.media = 'all'; }, { once: true });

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
  if (!(event.target instanceof Element)) return;
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
  // Limit smooth behavior to native anchor activations. Internal measurements
  // and browser scroll restoration must always move the viewport instantly.
  if (event.target.closest('a[href^="#"]')) {
    root.classList.add('following-link');
    requestAnimationFrame(() => root.classList.remove('following-link'));
  }
});
document.addEventListener('focusin', event => {
  if (event.target instanceof Node && !header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

// Cache section boundaries on layout changes. Scrolling only reads the scroll
// position and updates the indicator once per frame, even during wheel easing.
function trackChapters() {
  const controller = new AbortController();
  const { signal } = controller;
  let active = Array.from(links).findIndex(link => link.hasAttribute('aria-current'));
  let starts = [];
  let range = 1;
  let frame = 0;

  function paint() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    progress.style.transform = 'scaleX(' + Math.min(1, y / range) + ')';
    let current = 0;
    while (current + 1 < starts.length && starts[current + 1] <= y + 48) current++;
    // The final chapters can share a viewport. Honor the requested anchor.
    if (y >= range - 2) {
      const target = chapters.indexOf(location.hash);
      current = target >= 0 && starts[target] >= y - 1 ? target : starts.length - 1;
    }
    if (current === active) return;
    if (active >= 0) links[active].removeAttribute('aria-current');
    links[current].setAttribute('aria-current', 'location');
    active = current;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function measure() {
    const offset = window.scrollY - header.offsetHeight;
    starts = sections.map(section => section.getBoundingClientRect().top + offset);
    range = Math.max(1, root.scrollHeight - window.innerHeight);
    schedule();
  }

  const observer = new ResizeObserver(measure);
  observer.observe(header);
  observer.observe(document.querySelector('main'));
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('hashchange', schedule, { signal });
  window.addEventListener('resize', measure, { signal });
  window.addEventListener('pagehide', () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  }, { once: true });
  measure();
}
trackChapters();
window.addEventListener('pageshow', event => {
  if (event.persisted) trackChapters();
});

const copyButton = /** @type {HTMLButtonElement} */ (document.querySelector('.copy'));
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

document.querySelector('#year').textContent = String(new Date().getFullYear());
