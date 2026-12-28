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
  try { savedTheme = localStorage.getItem(THEME_KEY) || 'light'; } catch (e) {}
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
   The words are always on screen: nothing is ever hidden, so the page can never
   show a hole where a line of text belongs. The cursors are decoration over the
   top of the page. A few of them drift about, and when a block comes into view
   one of them draws a thin blue box round it and moves on. Several boxes are
   open at the same time, in different parts of the screen, exactly the way the
   reference recording does it. */
(function () {
  var root = document.documentElement;
  if (root.getAttribute('data-draw') === 'off') return;
  /* the cursors draw on every device, whatever its motion setting says: the
     reduced-motion preference is left to the heavy things (smooth scroll,
     parallax, auto-scroll), never to the arrows that are the whole effect */
  if (!window.requestAnimationFrame || !document.body) return;

  var NS = 'http://www.w3.org/2000/svg';
  var NCUR = 6;              /* cursors on screen at once */
  var MAXOPEN = 6;           /* boxes open at the same moment */
  var MINSTART = 40;        /* ms between the start of one box and the next */
  var TRACE = 950;           /* ms to draw one box */
  var HOLD = 120;            /* ms the finished box stays */
  var FADE = 220;            /* ms the box takes to go */

  var SEL = 'p,h1,h2,h3,h4,li,img,picture,figure,.frame,.proj-shot,.proj-media,.sec-num,.sec-head,.sec-sub,.big-line,.contact-big,.row,.skill-col,.tl,' +
            '.avail-card,.cert-card,.contact-link,.proj-title,.proj-desc,.proj-top,.proj-links,.tags li,' +
            '.proj-idx,.proj-kind,.fact,.row-num,.cert-year,.hero-role,.hero-intro,.hero-meta li,' +
            '.hero-links,.cta,.hero-person,.signature,.wa-row,.wa-lbl,.wa-field,.btn,.about-side';
  var MEDIA = 'img,picture,video,iframe,canvas,object,embed';
  var KEEP = '.proj,.proj-body,.proj-top,.proj-shot,.stack,.proj-media';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function sx() { return window.pageXOffset || document.documentElement.scrollLeft || 0; }
  function sy() { return window.pageYOffset || document.documentElement.scrollTop || 0; }
  function vw() { return document.documentElement.clientWidth || window.innerWidth; }
  function vh() { return window.innerHeight; }
  function pageH() { return Math.max(document.documentElement.scrollHeight, window.innerHeight); }

  var cands = [].slice.call(document.querySelectorAll(SEL)).filter(function (el) {
    if (el.closest('.intro') || el.closest('header') || el.closest('footer') || el.closest('.no-paint')) return false;
    if (el.closest('.draw-layer')) return false;
    if (el.matches('.stack')) return false;
    var r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 12;
  });
  if (!cands.length) return;

  /* a block waits hidden until a cursor comes for it: the space it takes is kept
     (visibility, not display), so the page never jumps when it appears */
  /* only blocks that really carry laid-out words are held back: anything with
     no text of its own is left alone, so it can never "appear without a frame" */
  for (var h = 0; h < cands.length; h++) {
    var el0 = cands[h];
    if (!hasContent(el0)) continue;
    var tr0 = textRect(el0);
    /* a sliver too small to hold a frame is never hidden in the first place:
       nothing can then "appear" without a frame round it */
    if (!tr0 || tr0.right - tr0.left < 26 || tr0.bottom - tr0.top < 14) continue;
    el0.classList.add('dt', 'dt-hide');
  }

  var layer = null, svg = null, curs = [], open = 0, lastStart = 0, started = false;

  function ensure() {
    if (layer) { sync(); return; }
    layer = document.createElement('div');
    layer.className = 'draw-layer';
    layer.setAttribute('aria-hidden', 'true');
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'draw-svg');
    layer.appendChild(svg);
    document.body.appendChild(layer);
    sync();
    for (var i = 0; i < NCUR; i++) {
      var el = document.createElement('div');
      el.className = 'draw-cur on';
      el.innerHTML = '<svg class="draw-tw" viewBox="0 0 240 240" aria-hidden="true"><polyline class="draw-trail" points=""/></svg>' +
                     '<svg class="draw-ar" viewBox="0 0 20 26" aria-hidden="true"><path d="M2.3 1.7 L2.3 21.1 L7.4 16.3 L10.6 23.5 L13.8 22.1 L10.7 15.1 L17.5 14.7 Z"/></svg>' +
                     '<span class="draw-dot"></span>';
      layer.appendChild(el);
      var trail = el.querySelector('.draw-trail');
      var c = {
        el: el, trail: trail,
        x: rand(vw() * 0.2, vw() * 0.8) + sx(),
        y: rand(vh() * 0.2, vh() * 0.8) + sy(),
        vx: 0, vy: 0,
        tx: 0, ty: 0,
        pts: [], next: 0, busy: false, path: null
      };
      c.tx = c.x; c.ty = c.y;
      el.style.transform = 'translate3d(' + c.x + 'px,' + c.y + 'px,0)';
      curs.push(c);
      wander(c, true);
    }
  }

  function sync() {
    if (!layer || !svg) return;
    var w = vw(), h = pageH();
    layer.style.width = w + 'px';
    layer.style.height = h + 'px';
    svg.setAttribute('width', Math.round(w));
    svg.setAttribute('height', Math.round(h));
  }

  /* an idle cursor picks a fresh spot somewhere on the screen it is looking at */
  function wander(c, now) {
    if (c.busy) return;
    var t = performance.now();
    if (!now && t < c.next) return;
    c.next = t + rand(1100, 2600);
    var top = sy() + vh() * 0.12, bottom = sy() + vh() * 0.86;
    var left = vw() * 0.06, right = vw() * 0.86;
    var bx = rand(left, right), by = rand(top, bottom), bd = -1;
    for (var t2 = 0; t2 < 6; t2++) {
      var px = rand(left, right), py = rand(top, bottom), pd = Infinity;
      for (var o = 0; o < curs.length; o++) {
        if (curs[o] === c) continue;
        var dd = Math.abs(curs[o].x - px) + Math.abs(curs[o].y - py);
        if (dd < pd) pd = dd;
      }
      if (pd > bd) { bd = pd; bx = px; by = py; }
    }
    c.tx = bx;
    c.ty = by;
  }

  function point(c) {
    c.pts.push([c.x, c.y]);
    var total = 0, i = c.pts.length - 1;
    while (i > 0 && total < 100 && c.pts.length - i < 44) {
      var dx = c.pts[i][0] - c.pts[i - 1][0], dy = c.pts[i][1] - c.pts[i - 1][1];
      total += Math.sqrt(dx * dx + dy * dy);
      i--;
    }
    if (i > 0) c.pts.splice(0, i);
    var s = '', ox = c.x - 200, oy = c.y - 200;
    for (var k = 0; k < c.pts.length; k++) {
      s += (c.pts[k][0] - ox).toFixed(1) + ',' + (c.pts[k][1] - oy).toFixed(1) + ' ';
    }
    c.trail.setAttribute('points', s);
  }

  /* one spring, the same for every cursor: the arrow glides, it never jumps */
  function frame() {
    var t = performance.now();
    for (var i = 0; i < curs.length; i++) {
      var c = curs[i];
      if (c.path) continue;              /* a cursor drawing a box is placed by hand */
      wander(c);
      var dx = c.tx - c.x, dy = c.ty - c.y;
      c.vx = (c.vx + dx * 0.055) * 0.86;
      c.vy = (c.vy + dy * 0.055) * 0.86;
      if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6 && Math.abs(c.vx) < 0.05) {
        c.x += dx; c.y += dy; c.vx = 0; c.vy = 0;
      } else {
        c.x += c.vx; c.y += c.vy;
      }
      /* a cursor can never sit off the screen or at zero: it is kept inside the
         view it is working on, whatever the scroll or the resize did */
      /* idle arrows keep their distance: two of them never sit on the same spot */
      for (var o2 = 0; o2 < curs.length; o2++) {
        var oc = curs[o2];
        if (oc === c || oc.busy) continue;
        var ddx = c.x - oc.x, ddy = c.y - oc.y;
        var dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < 46) {
          var push = (46 - dist) / 2 + 0.5;
          var ux = dist > 0.01 ? ddx / dist : (Math.random() < 0.5 ? -1 : 1);
          var uy = dist > 0.01 ? ddy / dist : 0.4;
          c.x += ux * push; c.y += uy * push;
          c.tx = c.x; c.ty = c.y;
        }
      }
      c.x = clamp(c.x, 2, vw() - 22);
      c.y = clamp(c.y, sy() + 8, sy() + vh() - 30);
      c.el.style.transform = 'translate3d(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px,0)';
      point(c);
    }
    window.requestAnimationFrame(frame);
  }

  /* ---- one box round one block ---- */
  /* the box follows the words themselves: the union of the laid-out text lines
     inside the block, plus the same 6px on every side. A wrapper's own box is
     never used, so the frame cannot sit wider or tighter than the writing. */
  function textRect(el) {
    var l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    function take(node) {
      var rs = node.getClientRects();
      for (var i = 0; i < rs.length; i++) {
        var q = rs[i];
        if (q.width < 1 || q.height < 1) continue;
        if (q.left < l) l = q.left;
        if (q.top < t) t = q.top;
        if (q.right > r) r = q.right;
        if (q.bottom > b) b = q.bottom;
      }
    }
    var own = false;
    for (var d = el.firstChild; d; d = d.nextSibling) {
      if (d.nodeType === 3 && d.nodeValue && d.nodeValue.replace(/\s+/g, '')) { own = true; break; }
    }
    if (own) take(el);
    var walk = el.querySelectorAll('*');
    for (var i = 0; i < walk.length; i++) {
      var n = walk[i];
      if (n.closest('.draw-layer')) continue;
      var has = false;
      for (var q = n.firstChild; q; q = q.nextSibling) {
        if (q.nodeType === 3 && q.nodeValue && q.nodeValue.replace(/\s+/g, '')) { has = true; break; }
      }
      if (has) take(n);
    }
    if (!isFinite(l)) return null;
    return { left: l, top: t, right: r, bottom: b };
  }

  function edges(el) {
    var tr = textRect(el) || el.getBoundingClientRect();
    var pad = 6;
    var x0 = tr.left + sx() - pad, y0 = tr.top + sy() - pad;
    var x1 = tr.right + sx() + pad, y1 = tr.bottom + sy() + pad;
    x0 = Math.max(2, x0); y0 = Math.max(2, y0);
    x1 = Math.min(vw() - 2, x1); y1 = Math.min(pageH() - 2, y1);
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }
  function pathTo(b, t) {
    var w = b.x1 - b.x0, h = b.y1 - b.y0;
    var rem = 2 * (w + h) * t, x = b.x0, y = b.y0;
    var d = 'M' + x.toFixed(1) + ' ' + y.toFixed(1);
    var segs = [[b.x1, b.y0, w], [b.x1, b.y1, h], [b.x0, b.y1, w], [b.x0, b.y0, h]];
    for (var i = 0; i < segs.length && rem > 0.4; i++) {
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
  function curveControl(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var bend = Math.min(120, len * 0.22);
    var leaves = null;
    var best = null, bestHits = Infinity;
    for (var k = 0; k < 4; k++) {
      var sign = k === 0 ? 1 : (k === 1 ? -1 : (k === 2 ? 1.8 : -1.8));
      var cx = (a.x + b.x) / 2 + nx * bend * sign;
      var cy = (a.y + b.y) / 2 + ny * bend * sign;
      var hits = 0;
      if (!leaves) leaves = onScreenTextRects();
      for (var t = 0.15; t < 1; t += 0.1) {
        var u = 1 - t;
        var px = u * u * a.x + 2 * u * t * cx + t * t * b.x;
        var py = u * u * a.y + 2 * u * t * cy + t * t * b.y;
        for (var i = 0; i < leaves.length; i++) {
          var r = leaves[i];
          if (px > r.left - 2 && px < r.right + 2 && py > r.top - 2 && py < r.bottom + 2) { hits++; break; }
        }
      }
      if (hits < bestHits) { bestHits = hits; best = { x: cx, y: cy }; }
      if (hits === 0) break;
    }
    return best;
  }

  var leafCache = null, leafAt = 0;
  function onScreenTextRects() {
    var now = performance.now();
    if (leafCache && now - leafAt < 300) return leafCache;
    leafAt = now;
    var out = [];
    var els = document.querySelectorAll('p,h1,h2,h3,h4,li,span,a,strong,em,small,code,time,label,button,b,i,td,th');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.closest('.draw-layer')) continue;
      var has = false;
      for (var q = e.firstChild; q; q = q.nextSibling) {
        if (q.nodeType === 3 && q.nodeValue && q.nodeValue.replace(/\s+/g, '')) { has = true; break; }
      }
      if (!has) continue;
      var rs = e.getClientRects();
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j];
        if (r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < vh()) out.push(r);
      }
    }
    leafCache = out;
    return out;
  }

  function freeCursor() {
    var pool = curs.filter(function (c) { return !c.busy; });
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---- one path: an element comes into view -> it is queued -> a cursor draws
     that element's own rect and then goes straight on to the next element. The
     reveal and the drawing are the same trigger, the frame always belongs to a
     block that has words showing in it, and no two cursors work the same column
     at the same time. ---- */
  var queue = [], openX = [], openY = [];

  function laidOutInView(node, el, v) {
    var rs = (node === el ? el.getClientRects() : node.getClientRects());
    for (var j = 0; j < rs.length; j++) {
      var r = rs[j];
      if (r.width > 1 && r.height > 1) return true;
    }
    return false;
  }

  function hasContent(el) {
    var rr = el.getBoundingClientRect();
    if (rr.width < 24 || rr.height < 24) return false;
    if (el.tagName === 'HR') return false;
    var tx = el.textContent;
    if (!tx || tx.replace(/\s+/g, '').length < 2) {
      /* a picture, an icon or a card with nothing but media in it is drawn too:
         the frame goes round the picture itself */
      return !!(el.querySelector('img,picture,video,canvas') ||
                (el.tagName === 'IMG' && rr.width > 23 && rr.height > 23));
    }
    return true;
  }

  function hasWords(el) {
    var t = el.textContent;
    if (!t || t.replace(/\s+/g, '').length < 2) return false;
    /* it is not enough to own text: some of that text has to be laid out on
       screen inside the block, otherwise the frame would close round nothing */
    var v = viewBoxNow();
    for (var d = el.firstChild; d; d = d.nextSibling) {
      if (d.nodeType === 3 && d.nodeValue && d.nodeValue.replace(/\s+/g, '')) {
        if (laidOutInView(el, el, v)) return true;
        break;
      }
    }
    var walk = el.querySelectorAll('*');
    for (var i = 0; i < walk.length; i++) {
      var n = walk[i];
      if (n.closest('.draw-layer')) continue;
      var has = false;
      for (var q = n.firstChild; q; q = q.nextSibling) {
        if (q.nodeType === 3 && q.nodeValue && q.nodeValue.replace(/\s+/g, '')) { has = true; break; }
      }
      if (!has) continue;
      var rs = n.getClientRects();
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j];
        if (r.width > 1 && r.height > 1 && r.bottom > v.top && r.top < v.top + v.h) return true;
      }
    }
    return false;
  }
  /* getClientRects() is in viewport coordinates, so the window it is compared
     against is the viewport, not the page */
  function viewBoxNow() {
    return { top: 0, h: vh() };
  }
  function inViewNow(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top > 16 && r.bottom < vh() - 16;
  }
  function near(el) {
    var r = el.getBoundingClientRect();
    return Math.abs(r.top) + Math.abs(r.left);
  }

  /* the one place that shows a block: the same tick the drawing reaches it, or
     the safety net below if the drawing never came */
  function revealEl(el, why) {
    if (!el || !el.classList) return;
    clearTimeout(el._safe);
    if (!el.classList.contains('dt-hide')) return;
    /* the reason a block was shown is left on it: box = a cursor drew it,
       anything else is the safety net */
    el.setAttribute('data-rev', why || 'other');
    el.classList.remove('dt-hide');
    el.classList.add('drawn');
  }

  function queueEl(el) {
    if (!el || el._drawn || el._queued) return;
    el._queued = true;
    queue.push(el);
    pump();
  }

  function pump() {
    if (!queue.length) return;
    var now = performance.now();
    if (open >= MAXOPEN || now - lastStart < MINSTART) {
      setTimeout(pump, Math.max(60, MINSTART));
      return;
    }
    var c = freeCursor();
    if (!c) { setTimeout(pump, 120); return; }
    /* anything that scrolled out of the screen while it waited is dropped: a
       frame is never drawn round something nobody can see */
    for (var i = queue.length - 1; i >= 0; i--) {
      var q0 = queue[i];
      if (!q0.isConnected) { q0._queued = false; queue.splice(i, 1); continue; }

    }
    if (!queue.length) return;
    /* the block nearest the cursor that is about to draw, and never one in a
       column another cursor is already working */
    /* document order: the highest block on the screen is drawn first, then the
       one under it, whatever cursor happens to be nearest */
    var best = -1, bestD = Infinity;
    for (var k = 0; k < queue.length; k++) {
      var el2 = queue[k];
      /* only what is on screen right now: the rest keeps its place in the queue
         and is drawn when it comes back */
      if (!inViewNow(el2)) continue;
      var b2 = edges(el2);
      /* two frames in the same column, one under the other, look like a queue
         of highlights: a new one keeps its distance from those already open */
      /* no column gets more than two frames at a time: three arrows drawing
         down the same left edge is the stack we are here to avoid */
      var clash = 0;
      for (var x = 0; x < openX.length; x++) {
        if (Math.abs(openX[x] - b2.x0) < 64) clash++;
      }
      /* the left edge is where a stack of arrows shows up first: one frame there
         at a time, two anywhere else */
      if (clash >= (b2.x0 < 96 ? 1 : 2)) continue;
      var sameLine = false;
      for (var y2 = 0; y2 < openY.length; y2++) if (Math.abs(openY[y2] - b2.y0) < 44) { sameLine = true; break; }
      if (sameLine) continue;
      /* the order is the page's own order: top of the screen first */
      var r2 = el2.getBoundingClientRect();
      var d = r2.top + sy() + (el2._ord || 0) * 0.001;
      if (d < bestD) { bestD = d; best = k; }
    }
    if (best < 0) {
      /* every candidate is too close to an open frame: take the nearest one
         anyway rather than stalling the drawing */
      for (var k2 = 0; k2 < queue.length; k2++) {
        var e3 = queue[k2];
        if (!inViewNow(e3)) continue;
        var r3 = e3.getBoundingClientRect();
        var d3 = r3.top + sy();
        if (d3 < bestD) { bestD = d3; best = k2; }
      }
      if (best < 0) { setTimeout(pump, 160); return; }
    }
    var el = queue.splice(best, 1)[0];
    el._queued = false;
    if (!hasContent(el)) { el._drawn = true; revealEl(el, 'nowords'); pump(); return; }
    var b = edges(el);
    if (b.x1 - b.x0 < 24 || b.y1 - b.y0 < 14) { el._drawn = true; revealEl(el, 'tiny'); pump(); return; }
    openX.push(b.x0); openY.push(b.y0);
    el._boxX = b.x0; el._boxY = b.y0;
    drawBox(el, c);
  }

  function drawBox(el, cur) {
    if (el._drawn) return;
    el._drawn = true;
    var c = cur || freeCursor();
    if (!c) return;
    var b = edges(el);
    if (b.x1 - b.x0 < 24 || b.y1 - b.y0 < 14) return;
    lastStart = performance.now(); open++;
    c.busy = true;
    c.path = document.createElementNS(NS, 'path');
    c.path.setAttribute('class', 'draw-box');
    svg.appendChild(c.path);
    /* the arrow goes to the top-left corner first, on a light curve that keeps
       clear of any words in its way, slowing down as it arrives */
    var from = { x: c.x, y: c.y };
    var ctrl = curveControl(from, { x: b.x0, y: b.y0 });
    var flyDur = Math.min(450, Math.max(350, 300 + Math.hypot(b.x0 - from.x, b.y0 - from.y) * 0.25));
    var t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var fly = Math.min(1, (ts - t0) / flyDur);
      if (fly < 1) {
        var u = 1 - fly, e2 = 1 - Math.pow(1 - fly, 2.1);   /* fast out, slow in */
        var ux = u * u * from.x + 2 * u * fly * ctrl.x + fly * fly * b.x0;
        var uy = u * u * from.y + 2 * u * fly * ctrl.y + fly * fly * b.y0;
        c.x = ux; c.y = uy;
        c.el.style.transform = 'translate3d(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px,0)';
        point(c);
        window.requestAnimationFrame(step);
        return;
      }
      c.x = Math.max(2, b.x0); c.y = b.y0;
      if (!step.start) step.start = ts;
      var p = Math.min(1, (ts - step.start) / TRACE);
      /* the block comes on while the frame is still being drawn round it: the
         arrow is on it, the line is behind the arrow, then the words arrive */
      if (p >= 0.35) revealEl(el, 'box');
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var bb = edges(el);
      var q = pathTo(bb, e);
      c.path.setAttribute('d', q.d);
      c.x = Math.max(2, q.x); c.y = q.y;
      c.el.style.transform = 'translate3d(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px,0)';
      point(c);
      if (p < 1) { window.requestAnimationFrame(step); return; }
      /* the frame stays on its block while the page moves under it: it is
         re-measured every frame until it goes, so it is never left behind */
      var follow = true;
      (function keep() {
        if (!follow || !c.path) return;
        var bb2 = edges(el);
        c.path.setAttribute('d', pathTo(bb2, 1).d);
        window.requestAnimationFrame(keep);
      })();
      /* the box stays a moment on the words it went round, then goes */
      setTimeout(function () {
        follow = false;
        var a = c.path.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease' });
        var fin = function () {
          if (c.path && c.path.parentNode) c.path.parentNode.removeChild(c.path);
          c.path = null; c.busy = false; open = Math.max(0, open - 1);
          for (var xi = openX.length - 1; xi >= 0; xi--) {
            if (Math.abs(openX[xi] - el._boxX) < 1 && Math.abs(openY[xi] - el._boxY) < 1) { openX.splice(xi, 1); openY.splice(xi, 1); }
          }
          revealEl(el, 'close');
          c.next = performance.now() + rand(300, 900);
          pump();
        };
        if (a && a.finished && a.finished.then) a.finished.then(fin).catch(fin);
        else setTimeout(fin, FADE + 40);
      }, HOLD);
    }
    window.requestAnimationFrame(step);
  }

  /* ---- what comes into view gets a box ---- */
  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      if (!en.isIntersecting) continue;
      io.unobserve(en.target);
      queueEl(en.target);
    }
  }, { rootMargin: '-6% 0px -10% 0px', threshold: 0 });

  /* the safety net: a block that sits on screen and is still hidden after a
     second and a half is shown on its own. A background tab, a dead observer or
     a stopped cursor can never leave a hole in the page. */
  setInterval(function () {
    var now = performance.now();
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (!el.classList.contains('dt-hide')) continue;
      if (!inViewNow(el)) { el._seenAt = 0; continue; }
      if (!el._seenAt) { el._seenAt = now; continue; }
      if (now - lastStart < 2000) { el._seenAt = now; continue; }
      if (now - el._seenAt > 2000) revealEl(el, 'stall');
    }
  }, 400);


  function start() {
    if (started) return;
    started = true;
    ensure();
    window.requestAnimationFrame(frame);
    for (var i = 0; i < cands.length; i++) io.observe(cands[i]);
  }

  /* the cursors come out from behind the curtain, not before it */
  (function waitIntro(t0) {
    var state = root.getAttribute('data-intro');
    if (state === 'open' || state === 'done' || state === 'none' || !document.querySelector('.intro')) { start(); return; }
    if (Date.now() - t0 > 3000) { start(); return; }
    setTimeout(function () { waitIntro(t0); }, 60);
  })(Date.now());
  setTimeout(start, 3200);

  var rz = 0;
  function onResize() {
    clearTimeout(rz);
    rz = setTimeout(function () {
      sync();
      for (var i = 0; i < curs.length; i++) {
        var c = curs[i];
        if (c.busy) continue;
        c.x = clamp(c.x, 2, vw() - 22);
        c.y = clamp(c.y, sy() + 20, sy() + vh() - 20);
        c.pts.length = 0;
        wander(c, true);
      }
    }, 140);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  window.addEventListener('scroll', function () {
    for (var i = 0; i < curs.length; i++) {
      var c = curs[i];
      if (c.busy) continue;
      /* a cursor left behind by a jump of the page comes back into the screen */
      if (c.y < sy() - 40 || c.y > sy() + vh() + 40) wander(c, true);
    }
  }, { passive: true });
  var media = null;
  document.addEventListener('load', function (e) {
    var t = e.target;
    if (!t || !t.tagName || !/^(IMG|VIDEO|IFRAME|SOURCE|PICTURE)$/.test(t.tagName)) return;
    clearTimeout(media);
    media = setTimeout(sync, 150);
  }, true);
  window.addEventListener('load', function () { setTimeout(sync, 200); });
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
