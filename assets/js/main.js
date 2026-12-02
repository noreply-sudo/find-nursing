/* ==========================================================================
   FIND · site behaviour (no dependencies)
   ========================================================================== */

/* ---------------------------------------------------------------
   CONTACT DETAILS: fill these in when they are ready.
   Leave a value as '' to hide that line. As soon as an email is
   added, the "Ways to get involved" links open a pre-addressed email.
   --------------------------------------------------------------- */
const FIND_CONTACT = {
  email: '',    // e.g. 'trustees@example.org'
  phone: '',    // e.g. '+91 98765 43210'
  address: '',  // e.g. 'Kochi, Kerala'
  website: ''   // e.g. 'https://example.org'
};

(function () {
  'use strict';

  const doc = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Header state + reading progress ---------- */
  const header = $('[data-header]');
  const hero = $('.hero');
  const progress = $('[data-progress]');
  let ticking = false;

  function updateHeader() {
    const y = window.scrollY || doc.scrollTop;
    const pastHero = hero ? hero.getBoundingClientRect().bottom <= header.offsetHeight + 2 : true;
    header.classList.toggle('is-scrolled', y > 8 && !pastHero);
    header.classList.toggle('is-solid', pastHero);
    const max = doc.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateHeader); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateHeader);
  updateHeader();

  /* ---------- Active nav item (scrollspy) ---------- */
  const navLinks = $$('[data-nav]');
  const groups = $$('[data-group]');
  if ('IntersectionObserver' in window && navLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const group = entry.target.getAttribute('data-group');
        navLinks.forEach((a) => {
          const on = a.getAttribute('data-nav') === group;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    groups.forEach((s) => spy.observe(s));
    if (hero) {
      new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) navLinks.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      }, { rootMargin: '-45% 0px -54% 0px' }).observe(hero);
    }
  }

  /* ---------- Smooth jump helper (moves focus for keyboard users) ---------- */
  function goTo(hash) {
    const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!target) return false;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (history.pushState) history.pushState(null, '', hash);
    return true;
  }

  /* ---------- Contents dialog ---------- */
  const dialog = $('#contents');
  const openers = $$('[data-open-contents]');
  if (dialog && typeof dialog.showModal === 'function') {
    openers.forEach((btn) => btn.addEventListener('click', () => {
      dialog.showModal();
      openers.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    }));
    dialog.addEventListener('close', () => openers.forEach((b) => b.setAttribute('aria-expanded', 'false')));
    $('[data-close-contents]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    $$('a[href^="#"]', dialog).forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      dialog.close();
      goTo(a.getAttribute('href'));
    }));
  } else {
    openers.forEach((b) => { b.hidden = true; });
  }

  /* ---------- Chart: grow once in view, tooltip, table view ---------- */
  const chart = $('[data-chart]');
  if (chart) {
    const reveal = () => chart.classList.add('is-visible');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveal();
    } else {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) { reveal(); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(chart);
    }

    const tip = $('.chart-tip', chart);
    const BENCH = 3;
    const describe = (v) => v >= BENCH
      ? (v / BENCH).toFixed(1) + '× the WHO benchmark of 3'
      : Math.round((v / BENCH) * 100) + '% of the WHO benchmark of 3';

    const showTip = (row) => {
      const v = parseFloat(row.dataset.value);
      tip.textContent = '';
      const strong = document.createElement('strong');
      strong.textContent = v.toFixed(2) + ' per 1,000';
      const name = document.createElement('span');
      name.textContent = row.dataset.label;
      const note = document.createElement('span');
      note.textContent = describe(v);
      tip.append(strong, name, note);
      tip.hidden = false;
      const bar = $('.bar', row);
      const cRect = chart.getBoundingClientRect();
      const bRect = bar.getBoundingClientRect();
      const tipW = tip.offsetWidth;
      let left = bRect.right - cRect.left + 14;
      if (left + tipW > cRect.width) left = Math.max(0, bRect.right - cRect.left - tipW - 14);
      tip.style.left = left + 'px';
      tip.style.top = (bRect.top - cRect.top - tip.offsetHeight - 8) + 'px';
    };
    const hideTip = () => { tip.hidden = true; };
    $$('.bar-row', chart).forEach((row) => {
      row.addEventListener('pointerenter', () => showTip(row));
      row.addEventListener('pointerleave', hideTip);
      row.addEventListener('focus', () => showTip(row));
      row.addEventListener('blur', hideTip);
    });

    const toggle = $('[data-table-toggle]');
    const table = toggle ? document.getElementById(toggle.getAttribute('aria-controls')) : null;
    if (toggle && table) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        table.hidden = open;
        toggle.textContent = open ? 'Show as a table' : 'Hide the table';
      });
    }
  }

  /* ---------- Partner matrix: highlight a tier's column ---------- */
  const matrix = $('[data-matrix]');
  if (matrix) {
    let pinned = '';
    const pickButtons = $$('[data-pick]', matrix);
    const setPinned = (tier) => {
      pinned = tier;
      matrix.dataset.hl = tier;
      pickButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === tier)));
    };
    pickButtons.forEach((b) => b.addEventListener('click', () => setPinned(pinned === b.dataset.pick ? '' : b.dataset.pick)));
    matrix.addEventListener('pointerover', (e) => {
      const cell = e.target.closest('[data-col]');
      if (cell) matrix.dataset.hl = cell.dataset.col;
    });
    matrix.addEventListener('pointerleave', () => { matrix.dataset.hl = pinned; });
    $$('.tier-link[data-tier]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      setPinned(a.dataset.tier);
      goTo('#benefits');
    }));
  }

  /* ---------- Health calendar: mark this month ---------- */
  const now = new Date();
  const calCell = $('[data-calendar] [data-month="' + (now.getMonth() + 1) + '"]');
  if (calCell) {
    calCell.classList.add('is-now');
    const tag = document.createElement('span');
    tag.className = 'now-tag';
    tag.textContent = 'This month';
    calCell.prepend(tag);
  }

  /* ---------- Roadmap: mark the current (or next) quarter ---------- */
  const quarters = $$('[data-roadmap] .quarter');
  if (quarters.length) {
    const day = (s) => new Date(s + 'T00:00:00');
    let marked = false;
    quarters.forEach((q) => {
      if (marked) return;
      const start = day(q.dataset.start);
      const end = day(q.dataset.end); end.setHours(23, 59, 59);
      if (now >= start && now <= end) { mark(q, 'Now', 'is-now'); marked = true; }
      else if (now < start) { mark(q, 'Up next', 'is-next'); marked = true; }
    });
  }
  function mark(q, label, cls) {
    q.classList.add(cls);
    const tag = document.createElement('span');
    tag.className = 'q-tag';
    tag.textContent = label;
    $('.q-name', q).append(tag);
  }

  /* ---------- Contact details ---------- */
  const list = $('[data-contact-list]');
  const empty = $('[data-contact-empty]');
  if (list) {
    const c = FIND_CONTACT;
    const rows = [];
    const link = (href, text) => {
      const a = document.createElement('a');
      a.href = href; a.textContent = text;
      if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
      return a;
    };
    if (c.email) rows.push(['Email', link('mailto:' + c.email, c.email)]);
    if (c.phone) rows.push(['Phone', link('tel:' + c.phone.replace(/[^+\d]/g, ''), c.phone)]);
    if (c.address) rows.push(['Address', document.createTextNode(c.address)]);
    if (c.website) rows.push(['Website', link(c.website, c.website.replace(/^https?:\/\//, '').replace(/\/$/, ''))]);
    rows.forEach(([label, node]) => {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = label;
      const dd = document.createElement('dd'); dd.append(node);
      wrap.append(dt, dd); list.append(wrap);
    });
    if (rows.length) { list.hidden = false; if (empty) empty.hidden = true; }
    if (c.email) {
      $$('[data-intent]').forEach((a) => {
        a.href = 'mailto:' + c.email + '?subject=' + encodeURIComponent(a.dataset.intent);
      });
    }
  }
})();
