/**
 * Motion layer: opening sequence, staggered entrance, scroll reveals,
 * parallax, reading progress and number counters.
 */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const body = document.body;
  const intro = $('#intro');
  const progress = $('#scroll-progress');
  const heroMedia = $('.hero-media');

  // Tag hero pieces with stagger delays
  [
    ['.eyebrow', 100],
    ['.hero-title', 260],
    ['.hero-lead', 420],
    ['.hero-cta', 580],
    ['.trust-strip', 740]
  ].forEach(([sel, delay]) => {
    const el = $(sel);
    if (!el) return;
    el.dataset.hero = '';
    el.style.setProperty('--hero-delay', delay + 'ms');
  });

  // ---------- Scroll: progress bar + gentle parallax ----------
  let ticking = false;
  const updateScroll = () => {
    ticking = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;

    if (!reduce && heroMedia) {
      const rect = heroMedia.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const shift = Math.max(-40, Math.min(50, -rect.top * 0.12));
        heroMedia.style.setProperty('--parallax', shift.toFixed(1) + 'px');
      }
    }
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScroll);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // ---------- Reveal on scroll ----------
  const revealTargets = [
    '.section-header',
    '.service-card',
    '.pillar-item',
    '.doctor-card',
    '.insurer-pill',
    '.insurer-status',
    '.membership-card',
    '.review-card',
    '.clinic-details-card',
    '.transit-note',
    '.hand-note',
    '.booking-form-card',
    '.faq-item',
    '.footer-brand',
    '.footer-col'
  ];

  const revealAll = () => {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  };

  const initReveal = () => {
    revealTargets.forEach((sel) => {
      $$(sel).forEach((el) => {
        el.dataset.reveal = '';
        const parent = el.parentElement;
        if (!parent) return;
        const peers = Array.from(parent.children).filter((c) => c === el || c.matches(sel));
        const idx = peers.indexOf(el);
        el.style.setProperty('--reveal-delay', Math.min(idx, 5) * 90 + 'ms');
      });
    });

    if (!('IntersectionObserver' in window)) {
      revealAll();
      return;
    }

    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    $$('[data-reveal]').forEach((el) => io.observe(el));
  };

  // ---------- Number counters ----------
  const initCounters = () => {
    const nums = $$('.trust-value, .stat-big').filter((el) => /^\d/.test(el.textContent.trim()));
    if (!nums.length || !('IntersectionObserver' in window)) return;

    const animate = (el) => {
      const raw = el.textContent.trim();
      const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
      if (!match) return;
      const target = parseFloat(match[1]);
      const decimals = match[1].indexOf('.') > -1 ? 1 : 0;
      const suffix = match[2];
      const start = performance.now();
      const duration = 1500;

      const frame = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const value = (target * eased).toFixed(decimals);
        el.textContent = value + suffix;
        if (t < 1) window.requestAnimationFrame(frame);
        else el.textContent = target.toFixed(decimals) + suffix;
      };
      window.requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    nums.forEach((el) => io.observe(el));
  };

  // ---------- Tiny magnetic feel on primary buttons ----------
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.btn-primary').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.12;
        const dy = (e.clientY - r.top - r.height / 2) * 0.16;
        btn.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.translate = '';
      });
    });
  }

  // ---------- Opening sequence ----------
  let finished = false;
  const finishIntro = () => {
    if (finished) return;
    finished = true;
    body.classList.remove('intro-active');
    body.classList.add('is-ready');
    if (intro) {
      intro.classList.add('is-done');
      window.setTimeout(() => intro.remove(), 1200);
    }
    initReveal();
    initCounters();
    updateScroll();
  };

  const start = () => {
    if (reduce) {
      if (intro) intro.remove();
      body.classList.add('is-ready');
      initReveal();
      updateScroll();
      return;
    }
    body.classList.add('intro-active');
    window.setTimeout(finishIntro, 1950);
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);

  // Safety net: never let the curtain trap the page
  window.setTimeout(finishIntro, 4000);
})();
