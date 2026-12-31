(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  var redraw = function () {};

  /* theme: system -> light -> dark */
  function apply(mode) {
    root.dataset.mode = mode;
    root.dataset.theme = mode === 'system' ? (mq && mq.matches ? 'dark' : 'light') : mode;
    var b = $('.theme-btn'); if (b) b.setAttribute('aria-label', 'Theme: ' + mode);
    redraw();
  }
  var tb = $('.theme-btn');
  if (tb) tb.addEventListener('click', function () {
    var order = ['system', 'light', 'dark'], next = order[(order.indexOf(root.dataset.mode || 'system') + 1) % 3];
    try { if (next === 'system') localStorage.removeItem('portfolio-theme'); else localStorage.setItem('portfolio-theme', next); } catch (e) {}
    apply(next);
  });
  if (mq) { var onMq = function () { if ((root.dataset.mode || 'system') === 'system') apply('system'); }; if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
  apply(root.dataset.mode || 'system');

  /* menu */
  var mb = $('.menu-btn'), nav = $('.nav nav');
  if (mb) {
    mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false); } });
  }

  /* nav border + scrollspy */
  var hdr = $('.nav');
  var links = $$('#menu a[href^="#"]'), secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function onScroll() {
    hdr.classList.toggle('scrolled', scrollY > 8);
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

})();
