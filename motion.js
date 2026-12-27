'use strict';

// This layer never controls navigation, focus or access to project content.
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  const seen = new WeakSet();
  const motion = 'screen and (prefers-reduced-motion: no-preference)';
  const desktop = motion + ' and (min-width: 64rem) and (pointer: fine)';

  function revealChapters() {
    // Leave the initial viewport and any restored hash destination undisturbed.
    const fold = window.innerHeight;
    const groups = document.querySelectorAll('.prose, .job .bullets, .engineering ol, .skill-grid, .degree');
    groups.forEach(group => {
      const cards = group.matches('.skill-grid');
      Array.from(group.children).forEach((item, index) => {
        if (seen.has(item)) return;
        if (item.getBoundingClientRect().top < fold) {
          seen.add(item);
          return;
        }
        // Each line has its own threshold so a tall mobile list cannot finish
        // animating offscreen. Short delays separate items that enter together.
        const trigger = group.matches('ol') && index === 0 ? group.previousElementSibling : item;
        gsap.from(item, {
          scrollTrigger: { trigger, start: 'clamp(top 82%)', once: true },
          y: cards ? 32 : 24,
          opacity: 0,
          ease: 'power3.out',
          duration: cards ? 1 : .9,
          delay: index * (cards ? .08 : .1),
          clearProps: 'opacity,transform',
          onStart: () => { seen.add(item); }
        });
      });
    });

    // Expanding a disclosure changes the positions of all subsequent steps.
    let refreshFrame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(document.querySelector('main'));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(refreshFrame);
    };
  }

  function addDepth() {
    gsap.to('.portrait img', {
      y: 32,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .9 }
    });

    if (typeof Lenis === 'undefined') return;
    const wheel = new Lenis({ lerp: .08, smoothWheel: true, wheelMultiplier: .9 });
    wheel.on('scroll', () => ScrollTrigger.update());

    // Run the shared clock only for a wheel gesture and its easing tail.
    function tick(seconds) {
      wheel.raf(seconds * 1000);
      if (!wheel.isSmooth) gsap.ticker.remove(tick);
    }
    wheel.on('virtual-scroll', () => {
      if (wheel.isSmooth) return;
      // Lenis dispatches virtual-scroll before it accepts the gesture. Wait
      // for that decision so the first tick cannot retire before scrolling.
      queueMicrotask(() => {
        if (!wheel.isSmooth) return;
        wheel.time = 0;
        gsap.ticker.add(tick);
      });
    });

    // Let keyboard input and native hash links immediately take over the page.
    function interrupt() {
      if (wheel.isSmooth) {
        wheel.stop();
        wheel.start();
      }
    }
    window.addEventListener('keydown', interrupt);
    window.addEventListener('pointerdown', interrupt);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('keydown', interrupt);
      window.removeEventListener('pointerdown', interrupt);
      wheel.destroy();
    };
  }

  function startMotion() {
    // Native queries let each context revert independently without resetting
    // the reader's position when the last scroll trigger is removed.
    function bind(query, setup) {
      const preference = window.matchMedia(query);
      let context;
      function sync() {
        context?.revert();
        context = preference.matches ? gsap.context(setup) : null;
      }
      sync();
      preference.addEventListener('change', sync);
      window.addEventListener('pagehide', () => {
        preference.removeEventListener('change', sync);
        context?.revert();
      }, { once: true });
    }
    bind(motion, revealChapters);
    bind(desktop, addDepth);
  }
  startMotion();
  window.addEventListener('pageshow', event => {
    if (event.persisted) startMotion();
  });
}
