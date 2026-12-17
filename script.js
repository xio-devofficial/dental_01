/**
 * Solis Dental Studio - Landing Page Interactions
 * Handles navigation, filtering, insurance selector, booking form, and FAQ.
 */
(() => {
  'use strict';

  // ---------- Utilities ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const pad = (n) => String(n).padStart(2, '0');
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  // ---------- Header / Mobile Nav ----------
  const header = $('.site-header');
  const menuToggle = $('#menu-toggle');
  const mobileDrawer = $('#mobile-drawer');

  const setMenu = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !open;
    document.body.classList.toggle('nav-open', open);
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.classList.contains('is-open');
      setMenu(!isOpen);
    });
  }

  // Close menu when a link inside the drawer is clicked
  if (mobileDrawer) {
    $$('#mobile-drawer a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
  }

  // Close menu on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuToggle && menuToggle.classList.contains('is-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  // Close menu if resized to desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 980) setMenu(false);
    }, 100);
  });

  // Header shadow on scroll
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Smooth in-page focus (accessibility nicety) ----------
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (!target) return;
      // Let native scroll happen, but move focus for keyboard users
      setTimeout(() => {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }, 250);
    });
  });

  // ---------- Service Filter ----------
  const filterButtons = $$('.filter-pill[data-filter]');
  const serviceCards = $$('.service-card[data-category]');

  const applyFilter = (filter) => {
    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });

    serviceCards.forEach((card) => {
      const categories = (card.dataset.category || '').toLowerCase().split(/\s+/).filter(Boolean);
      const match = filter === 'all' || categories.includes(filter);
      card.classList.toggle('is-hidden', !match);
    });
  };

  filterButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'));
    // basic keyboard roving for tabs
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const next = (idx + dir + filterButtons.length) % filterButtons.length;
      filterButtons[next].focus();
      filterButtons[next].click();
    });
  });

  // ---------- Insurance Selector ----------
  const insurerPills = $$('.insurer-pill[data-insurer]');
  const insurerName = $('#insurer-name');
  const insurerNote = $('#insurer-note');

  insurerPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      insurerPills.forEach((p) => p.classList.toggle('is-selected', p === pill));
      if (insurerName) insurerName.textContent = pill.dataset.insurer || '';
      if (insurerNote) insurerNote.textContent = pill.dataset.note || '';
    });
  });
  // ---------- Booking Prefill ----------
  const bookingForm = $('#booking-form');
  const bookingSuccess = $('#booking-success');
  const bookingCard = $('#booking-card');
  const serviceSelect = $('#booking-service');
  const timeSelect = $('#booking-time');
  const dateInput = $('#booking-date');
  const nameInput = $('#booking-name');
  const phoneInput = $('#booking-phone');
  const emailInput = $('#booking-email');
  const notesInput = $('#booking-notes');
  const resetBtn = $('#booking-reset');

  // Set minimum date to today
  if (dateInput) {
    dateInput.min = todayISO();
    if (!dateInput.value) dateInput.value = todayISO();
  }

  const scrollToBooking = () => {
    const target = $('#book');
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showForm = () => {
    if (bookingForm) bookingForm.hidden = false;
    if (bookingSuccess) bookingSuccess.hidden = true;
  };

  const setSelectValue = (select, value) => {
    if (!select || !value) return false;
    const options = Array.from(select.options);
    // Try exact match
    let match = options.find((o) => o.value === value || o.textContent.trim() === value);
    // Try loose contains match
    if (!match) {
      const needle = value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      match = options.find((o) => {
        const hay = (o.value + ' ' + o.textContent).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        return hay.includes(needle) || needle.includes(hay);
      });
    }
    if (match) {
      select.value = match.value;
      return true;
    }
    return false;
  };

  const prefillBooking = ({ service, timeWindow } = {}) => {
    showForm();
    if (service) setSelectValue(serviceSelect, service);
    if (timeWindow) setSelectValue(timeSelect, timeWindow);
    // give a tiny visual nudge
    if (bookingCard) {
      bookingCard.classList.remove('is-prefilled');
      // force reflow
      void bookingCard.offsetWidth;
      bookingCard.classList.add('is-prefilled');
    }
  };

  // Buttons/links with data-prefill-service or data-prefill-time
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-prefill-service], [data-prefill-time]');
    if (!trigger) return;

    // Only handle our booking-related triggers
    const wantsBooking = trigger.matches('[data-book-trigger], .service-link, .hero-float-card, [href="#book"], a[href="#book"]');
    const hasPrefill = trigger.hasAttribute('data-prefill-service') || trigger.hasAttribute('data-prefill-time');
    if (!wantsBooking && !hasPrefill) return;

    const service = trigger.getAttribute('data-prefill-service') || '';
    const timeWindow = trigger.getAttribute('data-prefill-time') || '';

    // If it's a link to #book or a button that should go to booking
    if (trigger.getAttribute('href') === '#book' || trigger.classList.contains('service-link') || trigger.hasAttribute('data-book-trigger')) {
      e.preventDefault();
      prefillBooking({ service, timeWindow });
      scrollToBooking();
      // update hash without jump
      history.pushState(null, '', '#book');
      // focus the form heading for accessibility after scroll
      setTimeout(() => {
        const heading = bookingCard ? bookingCard.querySelector('h3') : null;
        if (heading) {
          if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }, 350);
    }
  });

  // Also handle plain data-book-trigger links without prefill data
  $$('[data-book-trigger]').forEach((el) => {
    if (el.hasAttribute('data-prefill-service') || el.hasAttribute('data-prefill-time')) return;
    // already handled by delegated listener? only if it has prefill attrs; so handle here
    el.addEventListener('click', (e) => {
      // If the delegated handler already handled it, skip
      if (el.hasAttribute('data-prefill-service') || el.hasAttribute('data-prefill-time')) return;
      e.preventDefault();
      showForm();
      scrollToBooking();
      history.pushState(null, '', '#book');
    });
  });
  // ---------- Form Validation & Submit ----------
  const error = (id, msg) => {
    const el = document.getElementById(id);
    if (el) el.textContent = msg || '';
  };

  const fieldWrap = (input) => input ? input.closest('.form-field') : null;

  const clearErrors = () => {
    ['error-date', 'error-name', 'error-phone', 'error-email'].forEach((id) => error(id, ''));
    $$('.form-field.has-error', bookingCard).forEach((f) => f.classList.remove('has-error'));
  };

  const showError = (input, errorId, msg) => {
    error(errorId, msg);
    const wrap = fieldWrap(input);
    if (wrap) wrap.classList.toggle('has-error', !!msg);
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const isPhone = (v) => {
    const digits = v.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  };

  const validate = () => {
    clearErrors();
    let ok = true;
    const nameVal = (nameInput?.value || '').trim();
    const phoneVal = (phoneInput?.value || '').trim();
    const emailVal = (emailInput?.value || '').trim();
    const dateVal = dateInput?.value || '';

    if (!dateVal) {
      showError(dateInput, 'error-date', 'Please select a preferred date.');
      ok = false;
    } else if (dateVal < todayISO()) {
      showError(dateInput, 'error-date', 'Please choose today or a future date.');
      ok = false;
    }

    if (!nameVal) {
      showError(nameInput, 'error-name', 'Please enter your full name.');
      ok = false;
    } else if (nameVal.length < 2) {
      showError(nameInput, 'error-name', 'Please enter a name we can use to confirm your visit.');
      ok = false;
    }

    if (!phoneVal) {
      showError(phoneInput, 'error-phone', 'Please enter a phone number.');
      ok = false;
    } else if (!isPhone(phoneVal)) {
      showError(phoneInput, 'error-phone', 'Please enter a valid phone number.');
      ok = false;
    }

    if (!emailVal) {
      showError(emailInput, 'error-email', 'Please enter an email address.');
      ok = false;
    } else if (!isEmail(emailVal)) {
      showError(emailInput, 'error-email', 'Please enter a valid email address (like name@example.com).');
      ok = false;
    }

    return ok;
  };

  const makeRef = () => {
    const d = new Date();
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return `SOL-${stamp}-${rand}`;
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return iso;
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getPatientType = () => {
    const checked = bookingForm ? bookingForm.querySelector('input[name="patientType"]:checked') : null;
    return checked ? checked.value : 'New Patient';
  };

  const buildSummary = () => {
    const summary = $('#success-summary');
    if (!summary) return;
    const rows = [
      ['Name', (nameInput?.value || '').trim()],
      ['Visit type', getPatientType()],
      ['Treatment', serviceSelect?.value || ''],
      ['Preferred date', formatDate(dateInput?.value || '')],
      ['Preferred window', timeSelect?.value || ''],
      ['Phone', (phoneInput?.value || '').trim()],
      ['Email', (emailInput?.value || '').trim()]
    ];
    const notes = (notesInput?.value || '').trim();
    if (notes) rows.push(['Notes', notes]);

    summary.innerHTML = rows.map(([dt, dd]) => (
      `<div><dt>${escapeHtml(dt)}</dt><dd>${escapeHtml(dd)}</dd></div>`
    )).join('');
  };

  const escapeHtml = (str) => String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) {
        const firstError = $('.form-field.has-error input, .form-field.has-error select, .form-field.has-error textarea', bookingForm);
        if (firstError) firstError.focus();
        return;
      }

      // Populate success
      const ref = makeRef();
      const refEl = $('#success-ref');
      if (refEl) refEl.textContent = `Reference #${ref.replace('SOL-', '')}`;
      const successName = $('#success-name');
      if (successName) {
        const full = (nameInput?.value || '').trim();
        successName.textContent = full.split(/\s+/)[0] || 'Guest';
      }
      buildSummary();

      // Swap views
      bookingForm.hidden = true;
      if (bookingSuccess) {
        bookingSuccess.hidden = false;
        // scroll success into view a bit
        const cardTop = bookingCard ? bookingCard.getBoundingClientRect().top : 0;
        if (cardTop < 120 || cardTop > window.innerHeight - 200) {
          bookingCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });

    // Live-clear errors on input
    const bindClear = (input, errorId) => {
      if (!input) return;
      const handler = () => {
        error(errorId, '');
        const wrap = fieldWrap(input);
        if (wrap) wrap.classList.remove('has-error');
      };
      input.addEventListener('input', handler);
      input.addEventListener('change', handler);
    };
    bindClear(dateInput, 'error-date');
    bindClear(nameInput, 'error-name');
    bindClear(phoneInput, 'error-phone');
    bindClear(emailInput, 'error-email');
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (bookingForm) {
        bookingForm.reset();
        if (dateInput) {
          dateInput.min = todayISO();
          dateInput.value = todayISO();
        }
        clearErrors();
      }
      showForm();
      const heading = bookingCard ? bookingCard.querySelector('.form-header h3') : null;
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    });
  }
  // ---------- FAQ Accordion ----------
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    const trigger = $('.faq-trigger', item);
    const panel = $('.faq-panel', item);
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close others (accordion behavior)
      faqItems.forEach((other) => {
        const t = $('.faq-trigger', other);
        const p = $('.faq-panel', other);
        if (!t || !p) return;
        t.setAttribute('aria-expanded', 'false');
        other.classList.remove('is-open');
        p.hidden = true;
      });

      // Toggle current
      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        item.classList.add('is-open');
        panel.hidden = false;
      }
    });
  });

  // ---------- Footer Year ----------
  const yearEl = $('#current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Open booking from hash on load ----------
  if (window.location.hash === '#book') {
    // nothing special, browser will scroll; but ensure form is visible
    showForm();
  }

})();
