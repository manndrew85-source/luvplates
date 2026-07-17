/* LuvPlates Soul & Grill — interactions */
(function () {
  'use strict';

  // Flag JS availability so CSS only hides .reveal elements when they can be revealed
  document.documentElement.classList.add('js');

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Footer year ─────────────────────────────────────────── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── Nav: scrolled state + mobile menu ───────────────────── */
  var nav = document.querySelector('.nav');
  var burger = document.getElementById('navBurger');
  var links = document.getElementById('navLinks');

  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  if (nav) {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (burger && links) {
    burger.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        burger.focus();
      }
    });
  }

  /* ── Scroll reveals ───────────────────────────────────────── */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    // Once revealed, drop the reveal classes and stagger delay so they can't
    // interfere with the element's own hover transitions (.card lift, etc.)
    var finishReveal = function (el, delayMs) {
      var done = false;
      var cleanup = function () {
        if (done) return;
        done = true;
        el.classList.remove('reveal', 'is-visible');
        el.style.transitionDelay = '';
      };
      el.addEventListener('transitionend', function handler(e) {
        if (e.target !== el || e.propertyName !== 'opacity') return;
        el.removeEventListener('transitionend', handler);
        cleanup();
      });
      setTimeout(cleanup, delayMs + 900); // fallback if transitionend never fires
    };

    var revealObserver = new IntersectionObserver(function (entries) {
      // Stagger elements that arrive in the same batch
      entries
        .filter(function (entry) { return entry.isIntersecting; })
        .forEach(function (entry, i) {
          var delay = Math.min(i, 5) * 80;
          entry.target.style.transitionDelay = delay + 'ms';
          entry.target.classList.add('is-visible');
          finishReveal(entry.target, delay);
          revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

})();
