/* ============================================================
   ADT Customs Trans Services — Main JS
   ============================================================ */

(function () {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- PRELOADER ---------- */
  window.addEventListener('load', () => {
    const pre = $('#preloader');
    setTimeout(() => pre && pre.classList.add('is-hidden'), 450);
  });

  /* ---------- LANGUAGE SWITCHING ---------- */
  const SAFE_HTML_KEYS = new Set(['loc.addr1', 'loc.addr2']);
  const STORAGE_KEY = 'adt.lang';
  let currentLang = localStorage.getItem(STORAGE_KEY) || 'ru';

  function applyTranslations(lang) {
    const dict = window.I18N[lang];
    if (!dict) return;

    document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';

    $$('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = dict[key];
      if (val === undefined) return;
      if (el.tagName === 'META') {
        el.setAttribute('content', val);
      } else if (SAFE_HTML_KEYS.has(key)) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    });

    if (dict['meta.title']) document.title = dict['meta.title'];

    // animate language transition
    document.body.style.transition = 'opacity .25s ease';
    document.body.style.opacity = '0.6';
    setTimeout(() => { document.body.style.opacity = '1'; }, 220);

    $$('.lang-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.lang === lang);
    });

    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
  }

  $$('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => applyTranslations(btn.dataset.lang));
  });

  // initial
  applyTranslations(currentLang);

  /* ---------- NAVBAR SCROLL ---------- */
  const navbar = $('#navbar');
  const onScroll = () => {
    if (window.scrollY > 30) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- MOBILE MENU ---------- */
  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');
  navToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#navMenu a').forEach(a => a.addEventListener('click', () => {
    navMenu.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- SMOOTH SCROLL (custom offset for sticky navbar) ---------- */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- SCROLLSPY: active nav state ---------- */
  const spyIds = ['about', 'services', 'why', 'partners', 'locations'];
  const spyTargets = spyIds
    .map(id => ({ id, el: document.getElementById(id) }))
    .filter(t => t.el);
  const navLinks = $$('.nav-menu a');

  function setActiveLink(id) {
    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('is-active', href === '#' + id);
    });
  }

  const spy = new IntersectionObserver((entries) => {
    // Pick the entry closest to the top of the viewport that is intersecting
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible.length) {
      setActiveLink(visible[0].target.id);
    }
  }, {
    // Watch a band in the upper-middle of the viewport
    rootMargin: '-25% 0px -55% 0px',
    threshold: 0,
  });
  spyTargets.forEach(t => spy.observe(t.el));

  // Clear active state when at the top (hero)
  window.addEventListener('scroll', () => {
    if (window.scrollY < 120) setActiveLink(null);
  }, { passive: true });

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealEls = $$('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---------- ANIMATED COUNTERS ---------- */
  const counters = $$('[data-count]');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1800;
      const start = performance.now();
      const startVal = 0;

      function step(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
        el.textContent = Math.floor(startVal + (target - startVal) * eased).toLocaleString('ru-RU');
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString('ru-RU');
      }
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => counterIO.observe(el));

  /* ---------- CONTACT FORM ---------- */
  const form = $('#contactForm');
  const toast = $('#toast');

  function showToast() {
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 5000);
  }

  function validateForm() {
    let ok = true;
    $$('.field input, .field select, .field textarea', form).forEach(input => {
      const field = input.closest('.field');
      if (!field) return;
      if (input.hasAttribute('required') && !input.value.trim()) {
        field.classList.add('has-error');
        ok = false;
      } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        field.classList.add('has-error');
        ok = false;
      } else {
        field.classList.remove('has-error');
      }
    });
    // checkbox
    const agree = $('#f-agree', form);
    if (!agree.checked) ok = false;
    return ok;
  }

  $$('.field input, .field select, .field textarea', form).forEach(input => {
    input.addEventListener('input', () => {
      const field = input.closest('.field');
      if (field) field.classList.remove('has-error');
    });
  });

  // honeypot check
  function isBot() {
    const honey = form.querySelector('input[name="_honey"]');
    return honey && honey.value.length > 0;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isBot()) return;
    if (!validateForm()) {
      const firstError = $('.field.has-error', form);
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>...</span>';

    const formData = new FormData(form);

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' },
      });
      if (res.ok) {
        form.reset();
        showToast();
      } else {
        // graceful fallback: mailto
        const subj = encodeURIComponent('Заявка с сайта ADT Customs Trans Services');
        const body = encodeURIComponent(formatBody(formData));
        window.location.href = `mailto:Guzakbaeva@Mail.ru?subject=${subj}&body=${body}`;
      }
    } catch (err) {
      // offline / blocked — fall back to mailto
      const subj = encodeURIComponent('Заявка с сайта ADT Customs Trans Services');
      const body = encodeURIComponent(formatBody(formData));
      window.location.href = `mailto:Guzakbaeva@Mail.ru?subject=${subj}&body=${body}`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  });

  function formatBody(fd) {
    const order = ['Имя', 'Компания', 'Телефон', 'Email', 'Тип груза', 'Сообщение'];
    return order
      .map(k => `${k}: ${fd.get(k) || '—'}`)
      .join('\n');
  }

  /* ---------- WHATSAPP FROM FORM ---------- */
  const waBtn = $('#sendWhatsApp');
  waBtn.addEventListener('click', () => {
    // soft validation — only name + phone
    const name = $('#f-name').value.trim();
    const phone = $('#f-phone').value.trim();
    if (!name || !phone) {
      const fieldName = $('#f-name').closest('.field');
      const fieldPhone = $('#f-phone').closest('.field');
      if (!name) fieldName.classList.add('has-error');
      if (!phone) fieldPhone.classList.add('has-error');
      ($('#f-name').closest('.field')).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const fd = new FormData(form);
    const lines = [
      'Здравствуйте! Заявка с сайта ADT Customs Trans Services.',
      '',
      `Имя: ${fd.get('Имя') || '—'}`,
      `Компания: ${fd.get('Компания') || '—'}`,
      `Телефон: ${fd.get('Телефон') || '—'}`,
      `Email: ${fd.get('Email') || '—'}`,
      `Тип груза: ${fd.get('Тип груза') || '—'}`,
      `Сообщение: ${fd.get('Сообщение') || '—'}`,
    ];
    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/77022397527?text=${text}`, '_blank', 'noopener');
  });

  /* ---------- PARALLAX HERO ON MOUSE ---------- */
  const heroBgImg = $('.hero__bg-img');
  if (heroBgImg && window.matchMedia('(min-width: 980px)').matches) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 12;
      const y = (e.clientY / window.innerHeight - 0.5) * 12;
      heroBgImg.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
    }, { passive: true });
  }

  /* ---------- CURRENT YEAR (footer fallback if needed) ---------- */
  // already hardcoded as 2025 per spec.

  /* ---------- KEYBOARD: Esc closes mobile menu ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
      navMenu.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

})();
