/* Mohamed Elrefaey — portfolio interactions
   theme + language, scroll reveals, sticky stack, progress */

(function () {
  'use strict';

  var root = document.documentElement;
  /* the reader decides: with reduced motion asked for, nothing moves at all */
  var reduce = reduceMotion();
  function reduceMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = 'mh-theme';
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-set]'));
  var mq = window.matchMedia('(prefers-color-scheme: dark)');

  function resolveTheme(mode) {
    return mode === 'system' ? (mq.matches ? 'dark' : 'light') : mode;
  }

  function applyTheme(mode, save) {
    root.setAttribute('data-theme', resolveTheme(mode));
    themeButtons.forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-theme-set') === mode);
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolveTheme(mode) === 'dark' ? '#0a0b09' : '#f1ece1');
    if (save) { try { localStorage.setItem(THEME_KEY, mode); } catch (e) {} }
  }

  var savedTheme = 'system';
  try { savedTheme = localStorage.getItem(THEME_KEY) || 'system'; } catch (e) {}
  applyTheme(savedTheme, false);

  themeButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      applyTheme(b.getAttribute('data-theme-set'), true);
    });
  });

  if (mq.addEventListener) {
    mq.addEventListener('change', function () {
      var current = 'system';
      try { current = localStorage.getItem(THEME_KEY) || 'system'; } catch (e) {}
      if (current === 'system') applyTheme('system', false);
    });
  }

  /* ---------------- language ---------------- */
  var LANG_KEY = 'mh-lang';
  var langBtn = document.getElementById('langBtn');
  var lang = 'en';
  try { lang = localStorage.getItem(LANG_KEY) || 'en'; } catch (e) {}

  // capture the Arabic source once
  var i18nNodes = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));
  i18nNodes.forEach(function (el) {
    if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.innerHTML);
  });

  function splitWords(el) {
    if (!el || el.hasAttribute('data-split-done')) return;
    var text = el.textContent.trim();
    if (!text) return;
    el.textContent = '';
    text.split(/\s+/).forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      if (i === text.split(/\s+/).length - 1) s.classList.add('accent');
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });
    el.setAttribute('data-split-done', '1');
    splitTargets.push(el);
    lightWords();
  }

  function applyLang(next, save) {
    lang = next;
    var isAr = next === 'ar';
    root.setAttribute('lang', isAr ? 'ar' : 'en');
    root.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    i18nNodes.forEach(function (el) {
      var value = isAr ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (value != null) el.innerHTML = value;
    });
    // re-split the word-reveal headlines after their text changed
    document.querySelectorAll('[data-split-ar]').forEach(function (el) {
      el.removeAttribute('data-split-done');
      el.removeAttribute('data-lit');
      el.innerHTML = el.textContent;
      splitWords(el);
    });
    if (langBtn) {
      langBtn.children[0].classList.toggle('on', isAr);
      langBtn.children[1].classList.toggle('on', !isAr);
    }
    document.title = isAr ? 'محمد الرفاعي — مطوّر Flutter' : 'Mohamed Elrefaey — Flutter Developer';
    if (save) { try { localStorage.setItem(LANG_KEY, next); } catch (e) {} }
  }

  /* ---------------- reveal on scroll ---------------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var siblings = Array.prototype.slice.call(el.parentElement ? el.parentElement.children : []);
      var idx = siblings.indexOf(el);
      var delay = Math.min(idx, 6) * 70;
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('in');
      revealObserver.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  var splitTargets = [];

  function lightWords() {
    /* words do not light up while a cursor has a box open: nothing may appear
       inside an open box */
    if (document.documentElement.getAttribute('data-drawing') === '1') return;
    splitTargets.forEach(function (el) {
      if (el.getAttribute('data-lit') === '1') return;
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.9 || r.bottom < 0) return;
      el.setAttribute('data-lit', '1');
      var words = Array.prototype.slice.call(el.querySelectorAll('.w'));
      words.forEach(function (w, i) {
        setTimeout(function () { w.classList.add('in'); }, reduce ? 0 : i * 45);
      });
    });
  }

  document.querySelectorAll('.reveal, .reveal-img').forEach(function (el) {
    revealObserver.observe(el);
  });

  document.querySelectorAll('[data-split-ar]').forEach(splitWords);

  /* hero name words animate immediately */
  var heroWords = Array.prototype.slice.call(document.querySelectorAll('.name .word'));
  heroWords.forEach(function (w, i) {
    setTimeout(function () { w.classList.add('in'); }, reduce ? 0 : 220 + i * 140);
  });

  /* ---------------- progress bar ---------------- */
  var progressBar = document.querySelector('#progress span');
  var stackCards = Array.prototype.slice.call(document.querySelectorAll('.proj'));
  var barHeight = 74;

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var y = window.pageYOffset || doc.scrollTop;
    lightWords();
    if (progressBar) progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* ---------------- mobile nav ---------------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      document.body.classList.toggle('is-locked', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        document.body.classList.remove('is-locked');
      });
    });
  }

  /* ---------------- misc ---------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(lang === 'ar' ? 'en' : 'ar', true);
    });
  }
  applyLang(lang, false);
})();

/* portrait sits in the real gap between the two name words */
(function(){
  function placePortrait(){
    const stage=document.querySelector('.hero-stage');
    const words=document.querySelectorAll('.name .word');
    if(!stage||words.length<2) return;
    const img=document.querySelector('.portrait img');
    const r1=words[0].getBoundingClientRect(), r2=words[1].getBoundingClientRect();
    const base=(img&&img.offsetParent?img.offsetParent.getBoundingClientRect():stage.getBoundingClientRect());
    const innerRight=Math.min(r1.right,r2.right), innerLeft=Math.max(r1.left,r2.left);
    const center=(innerRight+innerLeft)/2 - base.left;
    stage.style.setProperty('--px', center+'px');
    document.documentElement.style.setProperty('--px', center+'px');
  }
  window.addEventListener('load',placePortrait);
  window.addEventListener('resize',placePortrait);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(placePortrait);
  document.addEventListener('click',()=>setTimeout(placePortrait,120));
  setTimeout(placePortrait,300);
})();

/* ---------------- v4: intro, smooth scroll, name fit, nav pill, parallax ---------------- */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = reduceMotion();
  function reduceMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* hero name: fit to width in both languages, never clip */
  var nameEl = document.querySelector('.hero-name');
  function fitName() {
    if (!nameEl) return;
    var words = nameEl.querySelectorAll('.hero-word');
    if (words.length < 2) return;
    nameEl.style.fontSize = '';
    var cs = getComputedStyle(nameEl);
    var avail = nameEl.clientWidth;
    var gap = parseFloat(cs.columnGap || cs.gap) || 0;
    var cur = parseFloat(cs.fontSize);
    if (!cur || !avail) return;
    var w = 0, i;
    for (i = 0; i < words.length; i++) w += words[i].getBoundingClientRect().width;
    if (!w) return;
    var k = (w + gap) / cur;                       /* total width per 1px of font-size */
    var cap = window.innerWidth > 960
      ? Math.min(window.innerWidth * 0.122, window.innerHeight * 0.28)
      : Math.min(window.innerWidth * 0.17, 64);
    var next = Math.max(12, Math.min(avail / k, cap));
    /* only touch the size when it actually changes: a no-op write still counts
       as a layout shift */
    if (Math.abs(next - cur) > 0.5) nameEl.style.fontSize = next + 'px';
  }
  window.addEventListener('resize', fitName);
  window.addEventListener('orientationchange', fitName);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  if (window.MutationObserver) new MutationObserver(fitName).observe(root, { attributes: true, attributeFilter: ['lang', 'dir'] });
  setTimeout(fitName, 50); setTimeout(fitName, 350);

  /* ---------- the eight cursors write the signature on the curtain ---------- */
  var PEN_X0 = -0.2095, PEN_X1 = 6.5946;
  var PEN_Y = [0.062, -0.008, -0.106, -0.222, -0.201, -0.263, -0.363, -0.343, -0.254, -0.317, -0.353, -0.123, -0.168, -0.18, -0.296, -0.245, -0.165, -0.152, -0.21, -0.121, -0.167, -0.154, -0.142, -0.147, -0.193, -0.106, -0.163, -0.209, -0.08, -0.168, -0.147, -0.186, -0.32, -0.442, -0.621, -0.145, -0.259, -0.297, -0.33, -0.347, -0.288, -0.302, -0.354, -0.369, -0.298, -0.166, -0.202, -0.109, 0.062, -0.013, 0.014, -0.163, -0.188, -0.295, -0.286, -0.216, -0.105, 0.015, 0.0, 0.043, -0.081, -0.15, -0.244, 0.017];
  var CUR_SVG = '<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M2.3 1.7 L2.3 21.1 L7.4 16.3 L10.6 23.5 L13.8 22.1 L10.7 15.1 L17.5 14.7 Z"/></svg>';
  var N_CUR = 8;

  function penY(u) {
    var t = (u - PEN_X0) / (PEN_X1 - PEN_X0);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var p = t * (PEN_Y.length - 1), i = Math.floor(p);
    var a = PEN_Y[i], b = PEN_Y[Math.min(PEN_Y.length - 1, i + 1)];
    return a + (b - a) * (p - i);
  }

  function tf(x, y) { return 'translate3d(' + x + 'px,' + y + 'px,0)'; }

  /* the cursors come in on a curved path, the way the ones that drew the page did */
  function curveFrames(from, to) {
    var dx = to.x - from.x, dy = to.y - from.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bend = Math.min(150, len * 0.24) * (from.y < to.y ? -1 : 1);
    var cx = (from.x + to.x) / 2 + (-dy / len) * bend;
    var cy = (from.y + to.y) / 2 + (dx / len) * bend;
    var fr = [], i, t, u;
    for (i = 0; i <= 16; i++) {
      t = i / 16; u = 1 - t;
      fr.push({ transform: tf(
        (u * u * from.x + 2 * u * t * cx + t * t * to.x).toFixed(1),
        (u * u * from.y + 2 * u * t * cy + t * t * to.y).toFixed(1)
      ) });
    }
    return fr;
  }

  function writeSignature(onDone) {
    var el = document.querySelector('.intro');
    if (!el || !el.querySelector) return false;
    var svg = el.querySelector('.intro__sign');
    var layer = el.querySelector('.intro__cursors');
    var rects = [].slice.call(el.querySelectorAll('.intro__ink'));
    if (!svg || !layer || rects.length !== N_CUR || !layer.animate || !svg.viewBox) return false;

    var vb = svg.viewBox.baseVal, box = svg.getBoundingClientRect();
    if (!box.width || !vb.width) return false;
    var s = Math.min(box.width / vb.width, box.height / vb.height);
    var ox = box.left + (box.width - vb.width * s) / 2 - vb.x * s;
    var oy = box.top + (box.height - vb.height * s) / 2 - vb.y * s;
    function X(u) { return ox + u * s; }
    function Y(v) { return oy + v * s; }

    var W = window.innerWidth, H = window.innerHeight;
    var span = (PEN_X1 - PEN_X0) / N_CUR;
    var cursors = [], starts = [], durs = [], i, t0 = -1;

    for (i = 0; i < N_CUR; i++) {
      var c = document.createElement('div');
      c.className = 'intro__cur';
      c.innerHTML = CUR_SVG;
      layer.appendChild(c);
      cursors.push(c);
      starts.push(60 + i * 40);
      durs.push(300 + (i % 3) * 25);
    }

    /* each cursor flies in to the start of its stretch of the name */
    cursors.forEach(function (c, i) {
      var u0 = PEN_X0 + i * span;
      var to = { x: X(u0) - 2, y: Y(penY(u0)) - 2 };
      var a0 = (i / N_CUR) * Math.PI * 2 + 0.4;
      var r = Math.min(W, H) * (0.3 + (i % 4) * 0.05);
      var from = {
        x: Math.max(16, Math.min(W - 30, W / 2 + Math.cos(a0) * r * 1.15)),
        y: Math.max(56, Math.min(H - 52, H / 2 + Math.sin(a0) * r))
      };
      c.style.transform = tf(from.x, from.y);
      c.classList.add('on');
      var a = c.animate(curveFrames(from, to), {
        duration: 320 + (i % 4) * 40, delay: i * 26,
        easing: 'cubic-bezier(.4,0,.22,1)', fill: 'backwards'
      });
      if (a.finished) a.finished.then(function () { try { a.cancel(); } catch (e) {} });
    });

    function park() {
      var rtl = root.getAttribute('dir') === 'rtl';
      cursors.forEach(function (c, i) {
        var col = i % 4, row = Math.floor(i / 4), dx = col * 17 + row * 9;
        var to = { x: rtl ? W - 44 - dx : 44 + dx, y: H - 58 - row * 17 - col * 3 };
        c.animate([{ transform: c.style.transform }, { transform: tf(to.x, to.y) }],
          { duration: 180, easing: 'cubic-bezier(.4,0,.22,1)', fill: 'forwards' });
      });
    }

    var clicked = [];
    function ripple(cur, x, y) {
      var rp = document.createElement('div');
      rp.className = 'intro__ripple';
      rp.style.left = x + 'px';
      rp.style.top = y + 'px';
      layer.appendChild(rp);
      if (!rp.animate) return;
      var a = rp.animate([{ transform: 'scale(.25)', opacity: .9 }, { transform: 'scale(1.6)', opacity: 0 }],
        { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' });
      if (a.finished) a.finished.then(function () { if (rp.parentNode) rp.parentNode.removeChild(rp); });
    }

    function frame(now) {
      /* the clock starts on the first frame that really runs, so a slow first
         frame on iOS cannot swallow the whole writing */
      if (t0 < 0) t0 = now;
      var done = true;
      /* the writing never holds the page longer than this, whatever the frames do */
      var hard = (now - t0) > 620;
      for (var i = 0; i < N_CUR; i++) {
        var t = hard ? 1 : (now - t0 - starts[i]) / durs[i];
        if (t <= 0) { done = false; continue; }
        if (t > 1) t = 1;
        var e = t * t * (3 - 2 * t);
        var u = PEN_X0 + i * span + span * e;
        rects[i].setAttribute('width', (span * e).toFixed(4));
        cursors[i].style.transform = tf(X(u) - 2, Y(penY(u)) - 2);
        if (t < 1) { done = false; }
        else if (!clicked[i]) { clicked[i] = 1; ripple(cursors[i], X(u) - 2, Y(penY(u)) - 2); }
      }
      if (done) { park(); onDone(); }
      else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return true;
  }

  /* intro curtain */
  var introEl = document.querySelector('.intro');
  function openCurtain() {
    root.setAttribute('data-intro', 'open');
    var m = introEl && introEl.querySelector('.intro__mark');
    if (m) m.classList.add('intro__mark--out');
    setTimeout(function () {
      root.setAttribute('data-intro', 'done');
      if (introEl && introEl.parentNode) introEl.parentNode.removeChild(introEl);
    }, 340);
  }
  if (reduce) {
    root.setAttribute('data-intro', 'none');
  } else {
    root.setAttribute('data-intro', 'play');
    if (!writeSignature(openCurtain)) setTimeout(openCurtain, 700);
  }

  /* smooth scroll */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({
      duration: 1.1,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    (function raf(t) { lenis.raf(t); window.requestAnimationFrame(raf); })(0);
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        var t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        /* stop at the heading, not at the section's top padding, so the title
           sits right under the fixed bar instead of halfway down the screen */
        var head = t.querySelector('.sec-head') || t;
        var bar = document.querySelector('.topbar');
        var off = (bar ? bar.getBoundingClientRect().height : 74) + 14;
        var top = Math.round(head.getBoundingClientRect().top + window.pageYOffset - off);
        lenis.scrollTo(top, { duration: 1 });
        /* the smooth scroll can be cut short by anything else moving the page:
           put it exactly where it belongs once it has had time to land */
        [900, 1500, 2100].forEach(function (ms) {
          setTimeout(function () {
            var d = head.getBoundingClientRect().top - off;
            if (Math.abs(d) > 8) window.scrollBy(0, d);
          }, ms);
        });
      });
    });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        var t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        var head = t.querySelector('.sec-head') || t;
        var bar = document.querySelector('.topbar');
        var off = (bar ? bar.getBoundingClientRect().height : 74) + 14;
        window.scrollTo({ top: head.getBoundingClientRect().top + window.pageYOffset - off, behavior: 'smooth' });
      });
    });
  }

  /* nav pill + portrait parallax */
  var person = document.querySelector('.hero-person');
  var compact = null;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var c = y > 40;
    if (c !== compact) { compact = c; if (c) root.setAttribute('data-compact', ''); else root.removeAttribute('data-compact'); }
    if (person && !reduce) {
      var desk = window.innerWidth > 960;
      var ty = Math.min(y * (desk ? 0.12 : 0.05), desk ? 108 : 42);
      person.style.transform = 'translateY(' + ty + 'px) scale(' + (1 + ty / 1800) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (lenis) lenis.on('scroll', onScroll);
  onScroll();

  /* ---------------- certificate lightbox ---------------- */
  var certShots = Array.prototype.slice.call(document.querySelectorAll('[data-cert-open]'));
  if (certShots.length) {
    var lb = document.createElement('div');
    lb.className = 'cert-lb';
    lb.innerHTML = '<button type="button" class="cert-lb-close" aria-label="إغلاق">✕</button><img alt="">';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img');
    function openLb(e) {
      e.preventDefault();
      var shot = e.currentTarget;
      lbImg.src = shot.getAttribute('href');
      lbImg.alt = shot.querySelector('img').alt;
      lb.classList.add('on');
      document.documentElement.style.overflow = 'hidden';
      if (lenis) lenis.stop();
    }
    function closeLb() {
      lb.classList.remove('on');
      lbImg.removeAttribute('src');
      document.documentElement.style.overflow = '';
      if (lenis) lenis.start();
    }
    certShots.forEach(function (el) { el.addEventListener('click', openLb); });
    lb.addEventListener('click', function (e) { if (e.target !== lbImg) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) closeLb(); });
  }
})();

/* ---------------- WhatsApp button + form ---------------- */
(function () {
  var PHONE = '201100508108';
  var form = document.getElementById('waForm');
  var fab = document.getElementById('waFab');
  if (!form && !fab) return;

  function isAr() { return document.documentElement.lang !== 'en'; }

  var T = {
    ar: {
      errName: 'اكتب اسمك',
      errNameShort: 'الاسم لازم يبقى حرفين على الأقل',
      errEmail: 'الإيميل مش مظبوط — ناقص @ أو الدومين',
      errMsg: 'اكتب رسالتك',
      errMsgShort: 'اكتب تفاصيل أكتر شوية (10 حروف على الأقل)',
      hello: 'مرحبًا محمد، أنا ',
      mail: 'الإيميل: ',
      ready: 'الرسالة جاهزة تحت. راجعها، وبعدين افتح واتساب وابعت.',
      fab: 'أهلاً محمد، شفت البورتفوليو وحابب أتكلم عن شغل.'
    },
    en: {
      errName: 'Please write your name',
      errNameShort: 'Name needs at least 2 characters',
      errEmail: "That email doesn't look right",
      errMsg: 'Please write your message',
      errMsgShort: 'A bit more detail please (10 characters minimum)',
      hello: 'Hi Mohamed, my name is ',
      mail: 'Email: ',
      ready: 'Your message is ready below. Check it, then open WhatsApp and send.',
      fab: 'Hi Mohamed, I saw your portfolio and would like to talk about a project.'
    }
  };
  function t() { return isAr() ? T.ar : T.en; }

  /* ---- floating button ---- */
  var contact = document.getElementById('contact');
  function setFabHref() {
    if (!fab) return;
    fab.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t().fab);
    var label = isAr() ? fab.getAttribute('aria-label') : fab.getAttribute('data-en-aria');
    if (label) fab.setAttribute('aria-label', label);
  }
  function updateFab() {
    if (!fab) return;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var show = y > vh * 0.6;
    if (show && contact) {
      var r = contact.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) show = false;      /* never over the contact block */
    }
    var doc = document.documentElement;
    if (show && y + vh > doc.scrollHeight - 150) show = false; /* never over the footer */
    fab.classList.toggle('on', show);
  }
  if (fab) {
    setFabHref();
    window.addEventListener('scroll', updateFab, { passive: true });
    window.addEventListener('resize', updateFab);
    updateFab();
  }

  /* ---- form ---- */
  if (form) {
    var nameEl = document.getElementById('waName');
    var mailEl = document.getElementById('waEmail');
    var msgEl = document.getElementById('waMsg');
    var nameF = document.getElementById('waNameField');
    var mailF = document.getElementById('waEmailField');
    var msgF = document.getElementById('waMsgField');
    var nameE = document.getElementById('waNameErr');
    var mailE = document.getElementById('waEmailErr');
    var msgE = document.getElementById('waMsgErr');
    var confirm = document.getElementById('waConfirm');
    var preview = document.getElementById('waPreview');
    var go = document.getElementById('waGo');
    var back = document.getElementById('waBack');
    var live = document.getElementById('waLive');
    var submitBtn = document.getElementById('waSubmit');

    function fail(field, errEl, text) {
      field.classList.add('bad');
      errEl.textContent = text;
      field.querySelector('input,textarea').setAttribute('aria-invalid', 'true');
    }
    function clear(field, errEl) {
      field.classList.remove('bad');
      errEl.textContent = '';
      field.querySelector('input,textarea').removeAttribute('aria-invalid');
    }
    [nameEl, mailEl, msgEl].forEach(function (el, i) {
      var f = [nameF, mailF, msgF][i], e = [nameE, mailE, msgE][i];
      el.addEventListener('input', function () { if (f.classList.contains('bad')) clear(f, e); });
    });

    function build(name, mail, msg) {
      var s = t().hello + name + '.\n\n' + msg;
      if (mail) s += '\n\n' + t().mail + mail;
      return s;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (nameEl.value || '').trim().replace(/\s+/g, ' ');
      var mail = (mailEl.value || '').trim();
      var msg = (msgEl.value || '').trim();
      var firstBad = null;

      clear(nameF, nameE); clear(mailF, mailE); clear(msgF, msgE);

      if (!name) { fail(nameF, nameE, t().errName); firstBad = firstBad || nameEl; }
      else if (name.length < 2) { fail(nameF, nameE, t().errNameShort); firstBad = firstBad || nameEl; }

      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { fail(mailF, mailE, t().errEmail); firstBad = firstBad || mailEl; }

      if (!msg) { fail(msgF, msgE, t().errMsg); firstBad = firstBad || msgEl; }
      else if (msg.length < 10) { fail(msgF, msgE, t().errMsgShort); firstBad = firstBad || msgEl; }

      if (firstBad) { firstBad.focus(); return; }

      var text = build(name, mail, msg);
      preview.textContent = text;
      go.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
      form.hidden = true;
      confirm.hidden = false;
      if (live) live.textContent = t().ready;
      go.focus();
      if (confirm.scrollIntoView) confirm.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });

    if (back) back.addEventListener('click', function () {
      confirm.hidden = true;
      form.hidden = false;
      if (live) live.textContent = '';
      msgEl.focus();
    });
  }

  /* ---- keep placeholders and JS text in sync with the language toggle ---- */
  var phNodes = Array.prototype.slice.call(document.querySelectorAll('[data-en-placeholder]'));
  phNodes.forEach(function (el) {
    if (!el.hasAttribute('data-ar-placeholder')) el.setAttribute('data-ar-placeholder', el.getAttribute('placeholder') || '');
  });
  function syncLang() {
    phNodes.forEach(function (el) {
      var v = isAr() ? el.getAttribute('data-ar-placeholder') : el.getAttribute('data-en-placeholder');
      if (v != null) el.setAttribute('placeholder', v);
    });
    setFabHref();
    if (form && !form.hidden) { /* errors get rebuilt on next submit */ }
  }
  var langBtn = document.getElementById('langBtn');
  if (langBtn) langBtn.addEventListener('click', function () { setTimeout(syncLang, 0); });
  syncLang();
})();

/* ---------------- cursors draw the page (hero + on scroll) ----------------
   The same eight cursors that write the name on the curtain carry on into the
   page: each one flies to an element, drags a blue box around it, clicks, and
   the element appears. Restored from the version before the painted-page pass. */
(function () {
  var root = document.documentElement;
  if (root.getAttribute('data-draw') === 'off') return;   /* missing attribute still draws */

  var NS = 'http://www.w3.org/2000/svg';
  var POOL = 8;          /* max cursors on screen */
  /* every element is drawn on its own; there is no per-section cap */
  var SEL = 'p,h1,h2,h3,h4,li,.sec-num,.sec-head,.big-line,.sec-sub,.contact-big,.row,.skill-col,.tl,' +
            '.avail-card,.cert-card,.contact-link,.wa-wrap,.proj-title,.proj-desc,' +
            '.proj-links,.proj-idx,.proj-kind,.fact,.fact-k,.fact-v,li>b,li>span,.row-num,.cert-year,' +
            '.hero-status,.hero-word,.hero-person,.signature,' +
            '.hero-role,.hero-intro,.cta,.hero-links,.reveal,.reveal-img,' +
            /* the containers too, at every level: the big card, the cards inside
               it, and the elements inside those */
            '.about-grid,.about-side,.rows,.cert-stack,.contact-links,' +
            '.cert-meta,.avail-cta,' +
            /* the contact form: its own frame, each row, each field, its label and
               the control itself, and the button */
            '.wa-form,.wa-row,.wa-field,.wa-lbl,.wa-err,.wa-actions,.btn,label,input,textarea,button';
  /* pictures and every kind of media stay exactly where they are: they are never
     hidden and never drawn, and neither is any block that holds one */
  var MEDIA = 'img,picture,video,iframe,canvas,object,embed';
  /* the project cards are furniture like the pictures: only the words inside
     them are drawn */
  var KEEP = '.proj,.proj-body,.proj-top,.proj-shot,.stack,.proj-media';

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function done(anim) {
    if (anim && anim.finished && anim.finished.then) return anim.finished.catch(function () {});
    return wait(0);
  }
  function tf(x, y, extra) { return 'translate3d(' + x + 'px,' + y + 'px,0)' + (extra || ''); }
  function sy() { return window.scrollY || window.pageYOffset || 0; }
  function drect(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + scrollLeft(), y: r.top + scrollTop(), w: r.width, h: r.height };
  }
  function sizeOK(el) { var r = el.getBoundingClientRect(); return r.width > 12 && r.height > 10; }

  /* is any part of this element already shown? */
  function hasShownChild(el) {
    var kids = el.querySelectorAll('.dt');
    for (var i = 0; i < kids.length; i++) {
      if (!kids[i].classList.contains('dt-hide')) return true;
    }
    return false;
  }

  /* every word that is on screen right now. an element is hidden only by the
     dt-hide class on itself or on a parent, so this needs no style reads */
  function shownTextRects() {
    var out = [], sx = scrollLeft(), sy = scrollTop();
    var els = document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button,label,span,b,strong,em,small,code,time,figcaption,blockquote,td,th');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.closest('.dt-hide')) continue;
      if (e.closest('.draw-layer')) continue;
      /* the bar, the button and the ticker are furniture that sits over the
         page: they are not something a box can cover up */
      if (e.closest('header,.topbar,.wa-fab,.ticker')) continue;
      var hasText = false;
      for (var n = e.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.replace(/\s+/g, '')) { hasText = true; break; }
      }
      if (!hasText) continue;
      var rs = e.getClientRects();
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j];
        if (r.width < 1 || r.height < 1) continue;
        out.push({ l: r.left + sx, r: r.right + sx, t: r.top + sy, b: r.bottom + sy });
      }
    }
    return out;
  }

  /* is the box clear of everything already on screen? */
  function boxAreaClear(b) {
    var rs = shownTextRects();
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i];
      if (b.x0 < r.r - 1 && b.x1 > r.l + 1 && b.y0 < r.b - 1 && b.y1 > r.t + 1) return false;
    }
    return true;
  }

  function sizeOK(el) { var r = el.getBoundingClientRect(); return r.width > 12 && r.height > 10; }

  /* is any part of this element already shown? */
  function hasShownChild(el) {
    var kids = el.querySelectorAll('.dt');
    for (var i = 0; i < kids.length; i++) {
      if (!kids[i].classList.contains('dt-hide')) return true;
    }
    return false;
  }

  /* is there anything already on screen inside this box? the element itself is
     still hidden, so a hidden element is skipped by the hit test and whatever
     answers is a neighbour that is already shown: a box round it would put
     words inside an open box */
  function boxAreaClear(b) {
    var sx = scrollLeft(), sy = scrollTop();
    var pts = [[0.5, 0.5], [0.08, 0.1], [0.92, 0.1], [0.08, 0.9], [0.92, 0.9], [0.5, 0.12], [0.5, 0.88]];
    for (var i = 0; i < pts.length; i++) {
      var x = b.x0 + (b.x1 - b.x0) * pts[i][0] - sx;
      var y = b.y0 + (b.y1 - b.y0) * pts[i][1] - sy;
      if (x < 0 || y < 0 || x > window.innerWidth - 1 || y > window.innerHeight - 1) continue;
      var hit = document.elementFromPoint(x, y);
      if (!hit || hit === document.body || hit === document.documentElement) continue;
      if (hit.closest && hit.closest('.draw-layer')) continue;
      if (hit.contains(el) || (el.contains && el.contains(hit))) continue;
      var txt = (hit.textContent || '').trim();
      if (!txt) continue;
      var st = window.getComputedStyle(hit);
      if (st.visibility === 'hidden' || parseFloat(st.opacity) < 0.05) continue;
      return false;
    }
    return true;
  }

  /* ---- every element is its own job, at any depth: sections nested inside
     sections make no difference, and a wrapper never hides its contents ---- */
  var cands = [].slice.call(document.querySelectorAll(SEL)).filter(function (el) {
    if (el.closest('.intro') || el.closest('header') || el.closest('footer') || el.closest('.no-paint')) return false;
    if (el.matches(MEDIA) || el.matches(KEEP) || el.querySelector(MEDIA)) return false;
    return sizeOK(el);
  });
  /* every level is drawn, not only the leaves: a big card gets its own box,
     each card inside it gets its own, and each element inside that too.
     Document order already runs parent before child, so a container is drawn
     before anything it holds. */
  var all = cands;
  if (!all.length) return;

  all.forEach(function (el) {
    el.classList.add('dt', 'dt-hide');
    el.classList.remove('reveal', 'reveal-img');
  });

  var layer = null, svg = null, cursors = [];
  var introPlayed = root.getAttribute('data-intro') !== 'none';

  function revealAll() {
    /* the words are shown, but the layer and the eight cursors stay: they are
       part of the page, and a slow start must not turn into "all at once" */
    all.forEach(function (el) { el.classList.remove('dt-hide'); });
  }
  if (!document.body || !document.body.animate) { revealAll(); return; }

  /* everything is drawn in page coordinates: the layer scrolls with the page,
     so nothing depends on the address bar or on any viewport behaviour */
  /* read the scroll position once per frame: eight cursors asking for it in a
     row would otherwise each force the browser to settle the layout again */
  var scX = 0, scY = 0, scAt = 0;
  function scrollLeft() {
    var t = Date.now();
    if (t - scAt < 16) return scX;
    scX = window.pageXOffset || document.documentElement.scrollLeft || 0;
    scY = window.pageYOffset || document.documentElement.scrollTop || 0;
    scAt = t;
    return scX;
  }
  function scrollTop() {
    if (Date.now() - scAt < 16) return scY;
    scrollLeft();
    return scY;
  }
  function pageSize() {
    var de = document.documentElement;
    return {
      w: de.clientWidth || window.innerWidth,
      h: Math.max(de.scrollHeight, window.innerHeight)
    };
  }

  function syncLayer() {
    if (!layer || !svg) return;
    var v = pageSize();
    layer.style.top = '0';
    layer.style.left = '0';
    layer.style.width = v.w + 'px';
    layer.style.height = v.h + 'px';
    svg.setAttribute('width', Math.round(v.w));
    svg.setAttribute('height', Math.round(v.h));
  }

  function ensureLayer() {
    if (layer) { syncLayer(); return; }
    layer = document.createElement('div');
    layer.className = 'draw-layer';
    layer.setAttribute('aria-hidden', 'true');
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'draw-svg');
    layer.appendChild(svg);
    document.body.appendChild(layer);
    syncLayer();
    for (var i = 0; i < POOL; i++) {
      var c = document.createElement('div');
      c.className = 'draw-cur';
      c.innerHTML = '<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M2.3 1.7 L2.3 21.1 L7.4 16.3 L10.6 23.5 L13.8 22.1 L10.7 15.1 L17.5 14.7 Z"/></svg>';
      layer.appendChild(c);
      cursors.push(c);
    }
    /* all eight cursors are always on screen: the ones with no work wait in the
       corner, the others fly off to their element */
    cursors.forEach(function (c, i) {
      place(c, parkSpot(i));
      c.classList.add('on');
    });
  }

  function place(cur, p) {
    cur._x = p.x; cur._y = p.y;
    cur.style.transform = tf(p.x, p.y);
  }

  function startPoint(i) {
    var W = window.innerWidth, H = window.innerHeight;
    var a = (i / POOL) * Math.PI * 2 + Math.random() * 0.7;
    var r = Math.min(W, H) * (0.3 + Math.random() * 0.22);
    return {
      x: Math.round(clamp(W / 2 + Math.cos(a) * r * 1.15, 18, W - 34)),
      y: Math.round(clamp(H / 2 + Math.sin(a) * r, 64, H - 56))
    };
  }

  /* curved flight (quadratic bezier sampled into keyframes) */
  function curveFrames(from, to) {
    var dx = to.x - from.x, dy = to.y - from.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bend = Math.min(150, len * 0.24) * (Math.random() < 0.5 ? -1 : 1);
    var cx = (from.x + to.x) / 2 + (-dy / len) * bend;
    var cy = (from.y + to.y) / 2 + (dx / len) * bend;
    var fr = [];
    for (var i = 0; i <= 16; i++) {
      var t = i / 16, u = 1 - t;
      fr.push({ transform: tf(
        (u * u * from.x + 2 * u * t * cx + t * t * to.x).toFixed(1),
        (u * u * from.y + 2 * u * t * cy + t * t * to.y).toFixed(1)
      ) });
    }
    return fr;
  }

  function move(cur, to, dur) {
    var from = { x: cur._x || 0, y: cur._y || 0 };
    var a = cur.animate(curveFrames(from, to), { duration: dur, easing: 'cubic-bezier(.4,0,.22,1)', fill: 'forwards' });
    cur._anim = a;
    return done(a).then(function () {
      cur._anim = null;
      place(cur, to);
      try { a.cancel(); } catch (e) {}
    });
  }

  /* no pathLength and no dashes: the path itself is grown frame by frame, so
     every engine draws the same line (Safari ignores pathLength for dashes) */
  function makeBox(x0, y0, x1, y1) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'draw-box');
    p.setAttribute('d', 'M' + x0 + ' ' + y0);
    svg.appendChild(p);
    return p;
  }

  /* cursor drags the selection frame corner to corner */
  function drag(cur, x0, y0, x1, y1, dur) {
    var a = cur.animate([
      { transform: tf(x0, y0) },
      { transform: tf(x1, y0) },
      { transform: tf(x1, y1) },
      { transform: tf(x0, y1) },
      { transform: tf(x0, y0) }
    ], { duration: dur, easing: 'cubic-bezier(.36,.68,.24,1)', fill: 'forwards' });
    cur._anim = a;
    return done(a).then(function () {
      cur._anim = null;
      place(cur, { x: x0, y: y0 });
      try { a.cancel(); } catch (e) {}
    });
  }

  function click(cur, x, y) {
    var rp = document.createElement('div');
    rp.className = 'draw-ripple';
    rp.style.left = x + 'px';
    rp.style.top = y + 'px';
    layer.appendChild(rp);
    var a = rp.animate([{ transform: 'scale(.25)', opacity: .9 }, { transform: 'scale(1.6)', opacity: 0 }],
      { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' });
    var b = cur.animate([
      { transform: tf(x, y) + ' scale(1)' },
      { transform: tf(x, y) + ' scale(.84)' },
      { transform: tf(x, y) + ' scale(1)' }
    ], { duration: 190, easing: 'ease-out', fill: 'forwards' });
    cur._anim = b;
    return Promise.all([done(a), done(b)]).then(function () {
      cur._anim = null;
      if (rp.parentNode) rp.parentNode.removeChild(rp);
      place(cur, { x: x, y: y });
      try { b.cancel(); } catch (e) {}
    });
  }

  function fadeBox(box) {
    var a = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease' });
    return done(a).then(function () { if (box.parentNode) box.parentNode.removeChild(box); });
  }

  /* ---- one element at a time: only the part that is on screen gets drawn ---- */
  var jobs = [], free = [], busy = 0, parkTimer = null;
  var gen = 0, lastProgress = Date.now();

  /* the viewport changed: whatever was being drawn is dropped, every box is
     wiped, and the queue starts again from fresh measurements */
  function cancelDraws() {
    gen++;
    if (svg) {
      var bs = svg.querySelectorAll('.draw-box');
      for (var i = 0; i < bs.length; i++) if (bs[i].parentNode) bs[i].parentNode.removeChild(bs[i]);
    }
    jobs.length = 0;
    batchStart = 0; gateAt = 0; turnAt = 0; revAt = 0;
    clearTimeout(parkTimer);
    all.forEach(function (el) { el._pfQ = false; });
    lastProgress = Date.now();
  }

  /* everything hidden that is on screen right now is shown, without a drawing */
  function revealInViewNow() {
    all.forEach(function (el) {
      if (el.classList.contains('dt-hide') && inView(el)) el.classList.remove('dt-hide');
    });
  }

  /* every hidden element that is on screen right now goes back in the queue */
  function queueInView() {
    all.forEach(function (el) {
      if (el.classList.contains('dt-hide') && inView(el)) enqueueEl(el);
    });
  }

  /* only what is actually on screen counts: on a phone the visual viewport is
     smaller than the layout viewport, and an element hidden behind the bottom
     bar is not on screen */
  function viewBox() {
    var vv = window.visualViewport;
    return vv
      ? { top: vv.offsetTop || 0, h: vv.height, w: vv.width }
      : { top: 0, h: window.innerHeight, w: window.innerWidth };
  }
  function inView(el) {
    var r = el.getBoundingClientRect();
    var v = viewBox();
    return r.width > 0 && r.height > 0 && r.bottom > v.top + 4 && r.top < v.top + v.h && r.left < v.w;
  }

  function boxEdges(el) {
    var r = drect(el), pad = 6, v = pageSize();
    return {
      x0: Math.round(Math.max(1, r.x - pad)),
      y0: Math.round(Math.max(1, r.y - pad)),
      x1: Math.round(Math.min(v.w - 1, r.x + r.w + pad)),
      y1: Math.round(Math.min(v.h - 1, r.y + r.h + pad))
    };
  }

  /* the part of the rectangle already drawn, walked clockwise from its top-left */
  function boxPath(b, t) {
    var w = b.x1 - b.x0, h = b.y1 - b.y0;
    var rem = 2 * (w + h) * t;
    var x = b.x0, y = b.y0, d = 'M' + x + ' ' + y;
    var segs = [[b.x1, b.y0, w], [b.x1, b.y1, h], [b.x0, b.y1, w], [b.x0, b.y0, h]];
    for (var i = 0; i < segs.length && rem > 0.5; i++) {
      var sg = segs[i], len = sg[2];
      if (len <= 0) continue;
      var take = Math.min(len, rem);
      x = x + (sg[0] - x) * (take / len);
      y = y + (sg[1] - y) * (take / len);
      d += 'L' + x.toFixed(1) + ' ' + y.toFixed(1);
      rem -= take;
    }
    return { d: d, x: x, y: y };
  }

  /* the pen follows the element: every frame the box and the cursor are placed
     from the element's rect as it is right now, so scrolling with the pen on it
     keeps the box on the element */
  function traceBox(cur, el, box, dur, g) {
    var t0 = performance.now();
    return new Promise(function (resolve) {
      function step(now) {
        /* the viewport changed under the pen: this box is already gone */
        if (g !== undefined && g !== gen) { resolve(); return; }
        var p = Math.min(1, (now - t0) / dur);
        var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var b = boxEdges(el);
        var q = boxPath(b, e);
        box.setAttribute('d', q.d);
        place(cur, { x: q.x, y: q.y });
        if (p < 1) requestAnimationFrame(step); else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  /* an element that is not on screen goes back to waiting for a scroll. The
     observer is not re-armed more than twice a second, so an element that sits
     in the bottom bar cannot make the queue spin */
  function hold(el) {
    el._pfQ = false;
    if (Date.now() - (el._heldAt || 0) < 600) return;
    el._heldAt = Date.now();
    io.observe(el);
  }

  function drawOne(cur, el) {
    if (!el.classList.contains('dt-hide')) return Promise.resolve();
    var g = gen;
    /* nothing off screen is drawn: it waits until it is actually in view */
    if (!inView(el)) { hold(el); return Promise.resolve(); }
    var b = boxEdges(el);
    /* a box is only drawn round something still dark: if any part of this
       element is already on screen, drawing round it would put words inside an
       open box, so it simply comes on and the cursors move to the next one */
    if (hasShownChild(el) || !boxAreaClear(b)) { return turnSlot().then(function () { return g === gen ? revealNow(el) : null; }); }
    /* the cursor waits for its turn before it starts flying, so a box is never
       drawn round something that will not be shown for another second */
    if (b.y1 - b.y0 < 8 || b.x1 - b.x0 < 8) {
      return turnSlot().then(function () { return g === gen ? revealNow(el) : null; });
    }
    drew++;
    cur._busy = true;
    cur.classList.add('on');
    cur.classList.remove('parked');
    /* the cursor sets off straight away and waits at the element until its turn
       comes, so the box and the content arrive together */
    return move(cur, { x: b.x0, y: b.y0 }, 60 + Math.random() * 35)
        .then(function () {
          if (g !== gen) return null;
          /* it may have left the screen on the way: then it waits for the scroll
             that brings it back instead of taking a turn now */
          if (!inView(el)) { hold(el); return null; }
          return turnSlot().then(function () { return g === gen && inView(el) ? true : 'gone'; });
        })
        .then(function (ok) {
          if (ok === null) return;
          if (ok === 'gone') { hold(el); return; }
          return drawHere(cur, el, b, g);
        });
  }

  function drawHere(cur, el, b, g) {
    if (g !== gen) return Promise.resolve();
    return Promise.resolve()
        .then(function () {
          if (g !== gen) return null;
          /* measured once more right before the box is drawn: an image that has
             just landed has already moved the element */
          var c0 = boxEdges(el);
          /* the flight took a moment and something may have come on screen
             under this box since: look once more, right before the pen starts */
          if (!boxAreaClear(c0)) { return revealNow(el).then(function () { return null; }); }
          var box = makeBox(c0.x0, c0.y0, c0.x1, c0.y1);
          /* every element takes its own time: no two boxes are drawn at one speed */
          var dur = Math.round(55 + Math.random() * 35);
          return traceBox(cur, el, box, dur, g).then(function () { return box; });
        })
        .then(function (box) {
          if (!box) return;
          if (g !== gen) { if (box.parentNode) box.parentNode.removeChild(box); return; }
          var c = boxEdges(el);
          var cx = Math.round((c.x0 + c.x1) / 2), cy = Math.round((c.y0 + c.y1) / 2);
          /* the element comes on screen the instant the box closes, and the
             cursor is free that same moment for the next element: nothing is
             spent on a gesture after the box */
          /* the box goes first, in this same frame, and only then does the
             element come on: no frame can show words inside an open box */
          if (box.parentNode) box.parentNode.removeChild(box);
          return revealNow(el).then(function () { return wait(12); });
        });
  }

  /* the turn gate above has already spread the boxes out, so the element is
     shown the moment its box closes instead of queueing a second time */
  var revAt = 0;
  function revealNow(el) {
    var now = Date.now();
    var at = Math.max(now, revAt);
    revAt = at + 12;
    function rm() { el.classList.remove('dt-hide'); }
    return at > now ? wait(at - now).then(rm) : (rm(), Promise.resolve());
  }

  /* where the cursors wait between jobs: the free bottom-right corner, clear of
     the WhatsApp button that sits in that same corner */
  function fabSpace() {
    var f = document.querySelector('.wa-fab');
    if (!f) return 0;
    var r = f.getBoundingClientRect();
    var v = viewBox();
    if (!(r.width > 0 && r.height > 0)) return 0;
    if (r.bottom < v.top || r.top > v.top + v.h) return 0;
    if (window.getComputedStyle(f).opacity === '0') return 0;
    return Math.round(r.height + 18);
  }
  var TEXTY = /^(P|H1|H2|H3|H4|H5|H6|LI|A|BUTTON|SPAN|B|I|EM|STRONG|LABEL|INPUT|TEXTAREA|IMG|SVG|SMALL|CODE|TIME)$/;
  var parkAnchor = null, parkCheckedAt = 0, parkAnchorFree = true;

  /* every word, link and picture on screen, as boxes in page coordinates.
     read once per drawing round and kept: a scroll does not change where the
     words are, so the list survives scrolling and the park check stays cheap */
  var textBoxes = null, textBoxesGen = -1, textBoxesAt = 0, textBoxesW = 0;
  function textBoxesNow() {
    var w = window.innerWidth;
    if (textBoxes && textBoxesGen === gen && textBoxesW === w && Date.now() - textBoxesAt < 6000) return textBoxes;
    var sx = scrollLeft(), sy = scrollTop(), out = [];
    var els = document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button,label,input,textarea,strong,em,small,code,time,span,b,i,img,svg,figcaption,blockquote,td,th');
    for (var k = 0; k < els.length; k++) {
      var e = els[k];
      if (e.closest && e.closest('.draw-layer')) continue;
      var hasText = false;
      for (var n = e.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.replace(/\s+/g, '')) { hasText = true; break; }
      }
      if (!hasText && e.tagName !== 'IMG' && e.tagName !== 'INPUT' && e.tagName !== 'TEXTAREA') continue;
      /* no getComputedStyle here: an element that is display:none has no client
         rects anyway, and a hidden one keeps them, which is what we want */
      var rs = e.getClientRects();
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j];
        if (r.width < 1 || r.height < 1) continue;
        out.push({ l: r.left + sx, r: r.right + sx, t: r.top + sy, b: r.bottom + sy });
      }
    }
    textBoxes = out; textBoxesGen = gen; textBoxesAt = Date.now(); textBoxesW = w;
    return out;
  }

  /* is the whole eight-cursor column free of words? */
  function clearAround(p) {
    var rs = textBoxesNow(), W = window.innerWidth;
    var px = p.x + scrollLeft(), py = p.y + scrollTop();
    for (var i = 0; i < 8; i++) {
      var off = (i % 2) * 15;
      if (p.x + off + 21 > W) return false;
      var x = px + off, y = py + i * 26;
      for (var k = 0; k < rs.length; k++) {
        var r = rs[k];
        if (x - 2 < r.r - 1 && x + 21 > r.l + 1 && y - 2 < r.b - 1 && y + 27 > r.t + 1) return false;
      }
    }
    return true;
  }

  /* the edges of the screen, in the order they are worth trying */
  function freeAnchor() {
    var v = viewBox();
    var bottom = v.top + v.h - 230, top = v.top + 90;
    /* the cursors wait down the LEFT edge: walk that column every few pixels
       and take the first stretch with no words in it */
    var spots = [{ x: 66, y: bottom }, { x: 66, y: top }];
    for (var y = bottom; y > top; y -= 24) spots.push({ x: 66, y: y });
    for (var k = 0; k < spots.length; k++) {
      if (clearAround(spots[k])) { parkAnchorFree = true; return spots[k]; }
    }
    /* nothing free on the left: stay on the left edge, dimmed, rather than
       sitting on a word */
    parkAnchorFree = false;
    return spots[0];
  }

  function anchorNow(force) {
    var t = Date.now();
    if (!force && parkAnchor && t - parkCheckedAt < 220) return parkAnchor;
    parkCheckedAt = t;
    if (!force && parkAnchor && clearAround(parkAnchor)) { parkAnchorFree = true; return parkAnchor; }
    parkAnchor = freeAnchor();
    return parkAnchor;
  }

  function parkSpot(i) {
    var a = anchorNow(false);
    /* one narrow column down the left edge, spaced out so the eight never sit
       on top of each other */
    return {
      x: Math.round(a.x + (i % 2) * 15 + scrollLeft()),
      y: Math.round(a.y + i * 26 + scrollTop())
    };
  }

  /* a cursor that is only waiting is dimmed when there is no free spot left */
  function markParked() {
    var dim = !parkAnchorFree;
    cursors.forEach(function (c) {
      if (dim) c.classList.add('parked'); else c.classList.remove('parked');
    });
  }

  /* after the last element is drawn the cursors stay on screen, gathered
     bottom-left, and fly out again from there when the next part is drawn */
  function park() {
    if (busy || jobs.length) return Promise.resolve();
    anchorNow(true);
    return Promise.all(cursors.map(function (c, i) {
      return move(c, parkSpot(i), 420);
    })).then(markParked);
  }

  var CONCURRENT = 8;   /* all eight cursors stay at work; what is spread out is
                           when each element appears, never how many are working */
  var STAGGER = 0;      /* nothing waits its turn: a cursor sets off the moment it has work */
  var MIN_GAP = 16;     /* no two elements are revealed closer together than this,
                           whatever the cursors are doing */
  var batchStart = 0;
  var gateAt = 0;

  /* the one place that decides when an element becomes visible: every reveal
     books a slot, so the page fills in step by step instead of in bursts */
  function revealSlot() {
    var now = Date.now();
    var at = Math.max(now, gateAt);
    gateAt = at + MIN_GAP;
    return at > now ? wait(at - now) : Promise.resolve();
  }

  /* when a cursor is allowed to start drawing: the turns are spread out too, so
     two boxes are never being drawn for the same moment */
  var turnAt = 0;
  function turnSlot() {
    var now = Date.now();
    var at = Math.max(now, turnAt);
    turnAt = at + MIN_GAP;
    return at > now ? wait(at - now) : Promise.resolve();
  }

  /* a job is taken from anywhere in the queue, not from the front, so the work
     lands on elements spread over the page instead of row after row. An element
     whose parent is still hidden is skipped: its box would be drawn round
     nothing. */
  function pickJob() {
    var n = jobs.length;
    if (!n) return null;
    var start = Math.floor(Math.random() * n);
    for (var k = 0; k < n; k++) {
      var i = (start + k) % n;
      var el = jobs[i].el;
      if (!el.classList.contains('dt-hide')) return jobs.splice(i, 1)[0];
      var p = el.parentElement;
      if (!p || !p.closest('.dt-hide')) return jobs.splice(i, 1)[0];
    }
    return jobs.splice(start, 1)[0];
  }

  function takeCursor() {
    return free.splice(Math.floor(Math.random() * free.length), 1)[0];
  }

  function dispatch() {
    root.setAttribute('data-drawing', (jobs.length || busy) ? '1' : '');
        if (jobs.length) ensureLayer();
    if (!free.length && !busy) free = cursors.slice();
    if (jobs.length && !batchStart) {
      batchStart = Date.now();
      cursors.forEach(function (c) { c._rank = Math.random(); });
    }
    while (free.length && jobs.length && busy < CONCURRENT) {
      (function (cur, job) {
        busy++;
        lastProgress = Date.now();
        clearTimeout(job.guard);   /* its own drawing decides when it appears */
        var off = batchStart + (cur._rank || 0) * STAGGER * 7 - Date.now();
        function release() {
          cur._busy = false;
          busy = Math.max(0, busy - 1);
          if (free.indexOf(cur) < 0) free.push(cur);
          lastProgress = Date.now();
          dispatch();
        }
        (off > 0 ? wait(off) : Promise.resolve()).then(function () {
          return drawOne(cur, job.el);
        }).then(function () {
          release();
        }, function () {
          revealSlot().then(function () { job.el.classList.remove('dt-hide'); });
          release();
        });
      })(takeCursor(), pickJob());
    }
    if (!busy && !jobs.length) { batchStart = 0; turnAt = 0; revAt = 0; clearTimeout(parkTimer); parkTimer = setTimeout(park, 320); }
  }

  function enqueueEl(el) {
    if (!el.classList.contains('dt-hide') || el._pfQ) return;
    el._pfQ = true;
    var job = { el: el };
    job.guard = setTimeout(function () { el.classList.remove('dt-hide'); }, 20000);
    jobs.push(job);
    dispatch();
  }

  /* anything the reader has already scrolled past is shown, never animated */
  function sweepPassed() {
    all.forEach(function (el) {
      if (!el.classList.contains('dt-hide')) return;
      if (el.getBoundingClientRect().bottom < 0) el.classList.remove('dt-hide');
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      enqueueEl(en.target);
    });
  }, { rootMargin: '0px', threshold: 0 });

  /* nothing is observed until the curtain is gone, so the hero is not drawn
     behind it */

  setTimeout(sweepPassed, 800);

  /* one leap down the page must not leave a screen full of nothing: everything
     that lands on screen is shown at once, and only what comes after it later
     is drawn */
  var lastY = scrollTop();
  var scrollQueued = 0;
  var hist = [];
  var projCards = [].slice.call(document.querySelectorAll('.proj'));
  function onScrollTick() {
    scrollQueued = 0;
    var y = scrollTop(), now = Date.now();
    hist.push({ t: now, y: y });
    while (hist.length > 14) hist.shift();
    /* how far the page moved in the last third of a second: a fling counts as
       one leap even when the browser delivers it in small steps */
    var ref = hist[0], i;
    for (i = 0; i < hist.length; i++) if (now - hist[i].t <= 320) { ref = hist[i]; break; }
    var moved = Math.abs(y - ref.y);
    var jump = Math.abs(y - lastY);
    lastY = y;
    var leap = jump > window.innerHeight * 0.6 || (moved > viewBox().h * 0.9 && now - ref.t <= 420);
    if (leap) {
      /* nothing is shown by a jump itself: the boxes still on screen belong to
         the old position, so they go, and the cursors draw what is here now */
      cancelDraws();
      queueInView();
      setTimeout(queueInView, 140);
      setTimeout(queueInView, 380);
    } else {
      sweepPassed();
    }
    /* a project card never shows as a picture with no words: the words come
       with the card, not a few seconds after it */
    for (var ci = 0; ci < projCards.length; ci++) {
      if (!inView(projCards[ci])) continue;
      var hid = projCards[ci].querySelectorAll('.dt-hide');
      for (var hj = 0; hj < hid.length; hj++) hid[hj].classList.remove('dt-hide');
    }

    /* a cursor is never left behind off screen after a scroll */
    cursors.forEach(function (c, i) {
      if (!c.classList.contains('on') || c._busy || c._anim) return;
      place(c, parkSpot(i));
      if (parkAnchorFree) c.classList.remove('parked'); else c.classList.add('parked');
    });
  }
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = window.requestAnimationFrame(onScrollTick);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* a new viewport means new measurements: stop drawing, re-measure, and put
     every hidden element that is on screen back in the queue */
  var rzTimer = null;
  function afterResize() {
    cancelDraws();
    ensureLayer();
    syncLayer();
    lastY = scrollTop();
    cursors.forEach(function (c, i) { if (!c._busy) place(c, parkSpot(i)); });
    /* the new screen is drawn element by element like any other screen: an
       element comes on only when its own box closes */
    queueInView();
    setTimeout(queueInView, 160);
    setTimeout(queueInView, 420);
    if (!jobs.length && !busy) park();
  }
  function queueResize() { clearTimeout(rzTimer); rzTimer = setTimeout(afterResize, 140); }

  /* a picture that lands late moves everything under it: measure again */
  var mediaTimer = null;
  document.addEventListener('load', function (e) {
    var t = e.target;
    if (!t || !t.tagName || !/^(IMG|VIDEO|IFRAME|SOURCE|PICTURE)$/.test(t.tagName)) return;
    clearTimeout(mediaTimer);
    mediaTimer = setTimeout(function () {
      if (!busy) return;
      cancelDraws();
      queueInView();
    }, 120);
  }, true);

  /* nothing may stay stuck: a cursor left off screen goes back to the corner,
     and a draw that stopped responding gives its cursor back */
  setInterval(function () {
    if (!cursors.length) return;
    var W = window.innerWidth, v = viewBox();
    cursors.forEach(function (c, i) {
      if (c._anim) return;
      var r = c.getBoundingClientRect();
      var off = r.right < -4 || r.left > W + 4 || r.bottom < v.top - 4 || r.top > v.top + v.h + 4;
      if (off) place(c, parkSpot(i));
    });
    /* an element that was still hidden when the cursors parked can appear
       under them: look again and move if the spot is no longer clear */
    if (!busy && !jobs.length && parkAnchor && !clearAround(parkAnchor)) {
      parkAnchor = freeAnchor();
      cursors.forEach(function (c, i) { if (!c._busy && !c._anim) place(c, parkSpot(i)); });
      markParked();
    }
    if (busy && Date.now() - lastProgress > 2500) {
      busy = 0;
      cursors.forEach(function (c) { c._busy = false; });
      free = cursors.slice();
      dispatch();
    }
  }, 500);

  var syncQueued = 0;
  function queueSync() {
    if (syncQueued) return;
    syncQueued = window.requestAnimationFrame(function () { syncQueued = 0; syncLayer(); });
  }
  var lastW = window.innerWidth;
  function onViewportChange() {
    queueSync();
    /* only a change of width is a real resize. On a phone the address bar sliding
       away fires a height-only resize on every scroll; revealing then would show
       whole sections with no cursors, so those are ignored here */
    var w = window.innerWidth;
    if (w === lastW) return;
    lastW = w;
    /* the new screen is drawn like any other: nothing appears without its box */
    queueResize();
    setTimeout(queueInView, 120);
    setTimeout(queueInView, 320);
  }
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', onViewportChange);

  /* the hero is drawn once the curtain is gone, so the same eight cursors that
     wrote the name carry straight on into the page. Nothing here may depend on
     the curtain finishing: a hard timer starts the drawing anyway. */
  var started = false, drew = 0;
  function startHero() {
    if (started) return;
    /* nothing has a size while the page is held off screen for the fonts, so
       the drawing starts the moment it is shown */
    if (root.className.indexOf('fonts-wait') >= 0) { setTimeout(startHero, 60); return; }
    started = true;
    ensureLayer();
    all.forEach(function (el) { if (el.classList.contains('dt-hide')) io.observe(el); });
    /* a slow start shows what is on screen, without tearing anything down */
    setTimeout(function () { if (!drew) revealInViewNow(); }, 4000);
    setTimeout(function () { if (!drew) revealInViewNow(); }, 8000);
  }
  (function waitIntro(t0) {
    var state = root.getAttribute('data-intro');
    /* the curtain is already on its way out at 'open': the cursors can start
       drawing underneath it instead of waiting for it to finish */
    if (state === 'open' || state === 'done' || state === 'none' || !document.querySelector('.intro')) { startHero(); return; }
    if (Date.now() - t0 > 3500) { startHero(); return; }
    setTimeout(function () { waitIntro(t0); }, 60);
  })(Date.now());
  setTimeout(startHero, 4000);

  /* nothing may stay hidden if something goes wrong */
  setTimeout(function () { all.forEach(function (el) { el.classList.remove('dt-hide'); }); }, 40000);
})();

/* ---------------- project deck: the next card covers the last one ----------------
   Every card is pinned at the same spot and the card after it slides up over it,
   the way the reference recording does it: the covered card shrinks back a touch
   and lifts, so its top edge peeks above the card in front like a stack of sheets.
   Scroll drives it, no clicks, transforms only, so it stays smooth on phones. */
(function () {
  'use strict';
  var stack = document.querySelector('.stack');
  if (!stack) return;
  var cards = Array.prototype.slice.call(stack.querySelectorAll('.proj'));
  if (cards.length < 2) return;

  var LIFT = 6.5;     // px a covered card rises per card in front of it
  var SHRINK = 0.03;  // how much a covered card scales down per card in front
  var MAX_DEPTH = 2.5;
  var progress = cards.map(function () { return 0; });
  var frame = 0;

  function restTop() {
    var t = parseFloat(window.getComputedStyle(cards[0]).top);
    return isFinite(t) ? t : 86;
  }

  function paint() {
    frame = 0;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var top = restTop();
    var travel = Math.max(1, vh - top);
    var i, j, r, depth, tf, p;

    for (i = 0; i < cards.length; i++) {
      r = cards[i].getBoundingClientRect();
      p = (vh - r.top) / travel;
      progress[i] = p < 0 ? 0 : p > 1 ? 1 : p;
    }

    for (i = 0; i < cards.length; i++) {
      depth = 0;
      for (j = i + 1; j < cards.length; j++) depth += progress[j];
      if (depth > MAX_DEPTH) depth = MAX_DEPTH;
      if (depth < 0.002) {
        if (cards[i].style.transform) cards[i].style.transform = '';
        continue;
      }
      tf = 'translate3d(0,' + (-LIFT * depth).toFixed(2) + 'px,0) scale(' + (1 - SHRINK * depth).toFixed(4) + ')';
      if (cards[i].style.transform !== tf) cards[i].style.transform = tf;
    }
  }

  function queue() {
    if (frame) return;
    frame = window.requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('orientationchange', queue);
  window.addEventListener('load', queue);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();
})();
