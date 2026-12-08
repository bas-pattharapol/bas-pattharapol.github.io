(function () {
  'use strict';

  var doc = document.documentElement;
  window.__site = true; // tells the inline watchdog in <head> that this file loaded
  doc.classList.add('js');
  var nav = document.querySelector('.nav');

  /* ---- Header: background on scroll ---- */
  function onScroll() {
    if (nav) nav.classList.toggle('is-stuck', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- Mobile menu ---- */
  var burger = document.querySelector('.nav__burger');
  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    document.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* ---- Active section in the nav ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var hit = byId[e.target.id];
        if (hit) hit.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Lightbox: any element with [data-zoom] ---- */
  var zooms = Array.prototype.slice.call(document.querySelectorAll('[data-zoom]'));
  if (!zooms.length) return;

  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML =
    '<button class="lb__close" aria-label="Close"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3l12 12M15 3L3 15"/></svg></button>' +
    '<button class="lb__prev" aria-label="Previous image"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 3L5 9l6 6"/></svg></button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="lb__next" aria-label="Next image"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3l6 6-6 6"/></svg></button>';
  document.body.appendChild(lb);

  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var group = [];
  var index = 0;
  var lastFocus = null;

  function show(i) {
    index = (i + group.length) % group.length;
    var el = group[index];
    lbImg.src = el.getAttribute('data-zoom');
    var cap = el.getAttribute('data-caption') || '';
    lbImg.alt = cap;
    lbCap.textContent = cap;
  }
  function open(el) {
    var name = el.getAttribute('data-group');
    group = name ? zooms.filter(function (z) { return z.getAttribute('data-group') === name; }) : [el];
    lb.classList.toggle('is-single', group.length < 2);
    lastFocus = document.activeElement;
    show(group.indexOf(el));
    lb.classList.add('is-open');
    doc.style.overflow = 'hidden';
    lb.querySelector('.lb__close').focus();
  }
  function close() {
    lb.classList.remove('is-open');
    doc.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  zooms.forEach(function (el) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(el); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el); }
    });
  });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.tagName === 'FIGURE') close();
  });
  lb.querySelector('.lb__close').addEventListener('click', close);
  lb.querySelector('.lb__prev').addEventListener('click', function () { show(index - 1); });
  lb.querySelector('.lb__next').addEventListener('click', function () { show(index + 1); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && group.length > 1) show(index - 1);
    if (e.key === 'ArrowRight' && group.length > 1) show(index + 1);
  });
})();
