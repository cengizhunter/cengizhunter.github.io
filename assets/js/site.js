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

  /* entrance */
  $$('.hero-text > *, .portrait, .impact, .page-h > *').forEach(function (el, i) { el.classList.add('ld'); el.style.setProperty('--d', (0.05 + i * 0.08) + 's'); });
  var rv = $$('.sec-h, .card, .facts, .pubs li, .contact-in, .news li');
  rv.forEach(function (el) {
    el.classList.add('rv');
    var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's');
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* counters */
  if (!reduce) $$('.count').forEach(function (el) {
    var to = +el.dataset.to, t0 = performance.now() + 500, dur = 1400; el.textContent = '0';
    (function step(t) { var k = Math.max(0, Math.min(1, (t - t0) / dur)); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(performance.now());
  });

  /* topographic contours + scan line */
  var cv = document.getElementById('contours');
  if (!cv) return;
  var ctx = cv.getContext('2d'), W, H, cell = 14, cols, rows, field;
  var waves = [[0.0058, 0.0029, 0.9], [-0.0031, 0.0067, 0.8], [0.0089, -0.0049, 0.55], [0.0021, 0.0104, 0.45], [-0.0112, -0.0019, 0.35]];
  function size() {
    var dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1; field = new Float32Array(cols * rows);
  }
  var last = 0;
  function draw(t) {
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = i * cell, y = j * cell, v = 0;
      for (var k = 0; k < 5; k++) { var w = waves[k]; v += w[2] * Math.sin(x * w[0] + y * w[1] + t * (0.22 + k * 0.06) + k * 1.7); }
      field[j * cols + i] = v;
    }
    ctx.clearRect(0, 0, W, H);
    var dark = root.dataset.theme === 'dark';
    var scanX = ((t * 110) % (W + 300)) - 150;
    for (var L = 0; L < 14; L++) {
      var lvl = -2.4 + L * (4.8 / 14), major = L % 4 === 0;
      ctx.beginPath();
      ctx.strokeStyle = major ? (dark ? 'rgba(79,209,197,.5)' : 'rgba(15,118,110,.4)') : (dark ? 'rgba(170,185,205,.16)' : 'rgba(27,33,48,.13)');
      ctx.lineWidth = major ? 1.2 : 0.8;
      for (var jj = 0; jj < rows - 1; jj++) for (var ii = 0; ii < cols - 1; ii++) {
        var a = field[jj * cols + ii] - lvl, b = field[jj * cols + ii + 1] - lvl, c = field[(jj + 1) * cols + ii + 1] - lvl, d = field[(jj + 1) * cols + ii] - lvl;
        var X = ii * cell, Y = jj * cell, p = [];
        if ((a > 0) !== (b > 0)) p.push(X + cell * a / (a - b), Y);
        if ((b > 0) !== (c > 0)) p.push(X + cell, Y + cell * b / (b - c));
        if ((c > 0) !== (d > 0)) p.push(X + cell * (1 - c / (c - d)), Y + cell);
        if ((d > 0) !== (a > 0)) p.push(X, Y + cell * (1 - d / (d - a)));
        if (p.length >= 4) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); }
        if (p.length === 8) { ctx.moveTo(p[4], p[5]); ctx.lineTo(p[6], p[7]); }
      }
      ctx.stroke();
    }
  }
  size(); addEventListener('resize', function () { size(); draw(last); });
  redraw = function () { draw(last); };
  var on = true, prev = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; }).observe(cv);
  function loop(ts) { if (on && ts - prev > 50) { prev = ts; last = ts / 1000 * 0.35; draw(last); } requestAnimationFrame(loop); }
  if (reduce) draw(0); else requestAnimationFrame(loop);
})();
