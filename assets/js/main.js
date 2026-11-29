(function () {
  'use strict';
  var root = document.documentElement;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Langue ---------- */
  var search = document.getElementById('pub-search');
  function applyLang(l) {
    root.lang = l;
    if (search) search.placeholder = l === 'fr' ? 'Rechercher…' : 'Search…';
    document.title = l === 'fr'
      ? 'Abd Errahmane Kiouche — Docteur en informatique'
      : 'Abd Errahmane Kiouche — PhD in Computer Science';
  }
  applyLang(root.lang === 'en' ? 'en' : 'fr');
  document.getElementById('lang-btn').addEventListener('click', function () {
    var l = root.lang === 'fr' ? 'en' : 'fr';
    applyLang(l); store('lang', l);
  });

  /* ---------- Thème ---------- */
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : mq.matches;
  }
  document.getElementById('theme-btn').addEventListener('click', function () {
    var t = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', t); store('theme', t);
  });

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var links = document.getElementById('nav-links');
  menuBtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- Header + lien actif ---------- */
  var header = document.querySelector('.site-header');
  var navAnchors = Array.prototype.slice.call(links.querySelectorAll('a'));
  var sections = navAnchors.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    var pos = window.scrollY + 120, current = -1;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= pos) current = i; });
    navAnchors.forEach(function (a, i) { a.classList.toggle('active', i === current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Apparition au défilement ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Publications : filtres + recherche ---------- */
  var pubs = Array.prototype.slice.call(document.querySelectorAll('.pub'));
  var years = Array.prototype.slice.call(document.querySelectorAll('.pub-year'));
  var chips = document.querySelectorAll('.chip');
  var empty = document.getElementById('pub-empty');
  var filter = 'all';
  var counts = { all: pubs.length, journal: 0, conf: 0 };
  pubs.forEach(function (p) { counts[p.dataset.type]++; });
  document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = counts[el.dataset.count]; });

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  pubs.forEach(function (p) { p._text = norm(p.textContent); });

  function update() {
    var q = norm(search.value.trim()), shown = 0;
    pubs.forEach(function (p) {
      var ok = (filter === 'all' || p.dataset.type === filter) && (!q || p._text.indexOf(q) !== -1);
      p.classList.toggle('hidden', !ok); if (ok) shown++;
    });
    years.forEach(function (y) {
      var el = y.nextElementSibling, any = false;
      while (el && !el.classList.contains('pub-year')) { if (!el.classList.contains('hidden')) any = true; el = el.nextElementSibling; }
      y.classList.toggle('hidden', !any);
    });
    empty.style.display = shown ? 'none' : 'block';
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('active'); });
      c.classList.add('active'); filter = c.dataset.filter; update();
    });
  });
  search.addEventListener('input', update);

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Fond animé : graphe ---------- */
  var canvas = document.getElementById('graph-canvas');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d'), nodes = [], W = 0, H = 0, dpr = 1, raf = null, visible = true;

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(70, Math.max(24, W * H / 16000)));
    nodes = [];
    for (var i = 0; i < n; i++) {
      nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1.5 + Math.random() * 2.2, c: Math.random() < .5 });
    }
  }
  function colors() {
    var cs = getComputedStyle(root);
    return [cs.getPropertyValue('--accent').trim(), cs.getPropertyValue('--accent-2').trim(), cs.getPropertyValue('--faint').trim()];
  }
  function draw() {
    var col = colors(), D = 140;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      if (!reduce) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
      }
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < D) {
          ctx.globalAlpha = (1 - d / D) * .5;
          ctx.strokeStyle = col[2]; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = .9;
    nodes.forEach(function (n) {
      ctx.fillStyle = n.c ? col[0] : col[1];
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (!reduce && visible) raf = requestAnimationFrame(draw);
  }
  resize(); draw();
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { resize(); if (reduce) draw(); }, 150); });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible && !raf) draw();
      if (!visible) { cancelAnimationFrame(raf); raf = null; }
    }).observe(canvas);
  }
  new MutationObserver(function () { if (reduce) draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
