/* Mohamed Elrefaey — portfolio interactions
   theme + language, scroll reveals, sticky stack, progress */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = false; /* motion runs on every device by design */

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
  var lang = 'ar';
  try { lang = localStorage.getItem(LANG_KEY) || 'ar'; } catch (e) {}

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
  var reduce = false; /* motion runs on every device by design */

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
    nameEl.style.fontSize = Math.max(12, Math.min(avail / k, cap)) + 'px';
  }
  window.addEventListener('resize', fitName);
  window.addEventListener('orientationchange', fitName);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  if (window.MutationObserver) new MutationObserver(fitName).observe(root, { attributes: true, attributeFilter: ['lang', 'dir'] });
  setTimeout(fitName, 50); setTimeout(fitName, 350); setTimeout(fitName, 1200);

  /* intro curtain */
  if (reduce) {
    root.setAttribute('data-intro', 'none');
  } else {
    root.setAttribute('data-intro', 'play');
    setTimeout(function () { root.setAttribute('data-intro', 'open'); }, 850);
    setTimeout(function () {
      root.setAttribute('data-intro', 'done');
      var el = document.querySelector('.intro');
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }, 1600);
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
        lenis.scrollTo(t, { offset: -70 });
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

/* ---------------- cursors draw the page (hero + on scroll) ---------------- */
(function () {
  var root = document.documentElement;
  if (root.getAttribute('data-draw') !== 'on') return;

  var NS = 'http://www.w3.org/2000/svg';
  var POOL = 8;          /* max cursors on screen */
  var PER = 8;           /* max elements drawn per section */
  var HERO_SEL = '.hero-status,.hero-word,.hero-person,.hero-role,.hero-intro,.cta,.hero-links';
  var SEL = '.sec-head,.big-line,.sec-sub,.contact-big,.about-grid>*,.row,.skill-col,.tl,.avail-card,.cert-card,.contact-link,.wa-wrap,.proj';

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
    return { x: r.left, y: r.top + sy(), w: r.width, h: r.height };
  }
  function sizeOK(el) { var r = el.getBoundingClientRect(); return r.width > 12 && r.height > 10; }

  /* ---- pick what gets drawn: hero first, then each section on scroll ---- */
  var groups = [];
  var hero = document.querySelector('.hero');
  if (hero) {
    var ht = [].slice.call(hero.querySelectorAll(HERO_SEL)).filter(sizeOK);
    if (ht.length) {
      var intro = root.getAttribute('data-intro');
      groups.push({ el: hero, targets: ht.slice(0, PER), delay: (intro && intro !== 'none') ? 950 : 140 });
    }
  }
  [].slice.call(document.querySelectorAll('section.sec')).forEach(function (sec) {
    var t = [].slice.call(sec.querySelectorAll(SEL)).filter(sizeOK).slice(0, PER);
    if (t.length) groups.push({ el: sec, targets: t, delay: 0 });
  });
  if (!groups.length) return;

  var all = [];
  groups.forEach(function (g) {
    g.el._pfg = g;
    g.targets.forEach(function (el) {
      all.push(el);
      el.classList.add('dt', 'dt-hide');
      el.classList.remove('reveal', 'reveal-img');
    });
  });

  var layer = null, svg = null, cursors = [];

  function revealAll() {
    all.forEach(function (el) { el.classList.remove('dt-hide'); });
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = null;
  }
  if (!document.body || !document.body.animate) { revealAll(); return; }

  try { sessionStorage.setItem('pf-draw-v2', '1'); } catch (e) {}

  function ensureLayer() {
    if (layer) return;
    layer = document.createElement('div');
    layer.className = 'draw-layer';
    layer.setAttribute('aria-hidden', 'true');
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'draw-svg');
    svg.setAttribute('width', window.innerWidth);
    svg.setAttribute('height', Math.max(document.documentElement.scrollHeight, window.innerHeight));
    layer.appendChild(svg);
    document.body.appendChild(layer);
    for (var i = 0; i < POOL; i++) {
      var c = document.createElement('div');
      c.className = 'draw-cur';
      c.innerHTML = '<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M2.3 1.7 L2.3 21.1 L7.4 16.3 L10.6 23.5 L13.8 22.1 L10.7 15.1 L17.5 14.7 Z"/></svg>';
      layer.appendChild(c);
      cursors.push(c);
    }
  }

  function place(cur, p) {
    cur._x = p.x; cur._y = p.y;
    cur.style.transform = tf(p.x, p.y);
  }

  function startPoint(i) {
    var W = window.innerWidth, H = window.innerHeight, s = sy();
    var a = (i / POOL) * Math.PI * 2 + Math.random() * 0.7;
    var r = Math.min(W, H) * (0.3 + Math.random() * 0.22);
    return {
      x: Math.round(clamp(W / 2 + Math.cos(a) * r * 1.15, 18, W - 34)),
      y: Math.round(clamp(H / 2 + Math.sin(a) * r, 64, H - 56)) + s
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
    return done(a).then(function () {
      place(cur, to);
      try { a.cancel(); } catch (e) {}
    });
  }

  function makeBox(x0, y0, x1, y1) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'draw-box');
    p.setAttribute('d', 'M' + x0 + ' ' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z');
    p.setAttribute('pathLength', '1');
    p.style.strokeDasharray = '1';
    p.style.strokeDashoffset = '1';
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
    return done(a).then(function () {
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
    return Promise.all([done(a), done(b)]).then(function () {
      if (rp.parentNode) rp.parentNode.removeChild(rp);
      place(cur, { x: x, y: y });
      try { b.cancel(); } catch (e) {}
    });
  }

  function fadeBox(box) {
    var a = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease' });
    return done(a).then(function () { if (box.parentNode) box.parentNode.removeChild(box); });
  }

  function lane(cur, list, idx) {
    var i = 0;
    function step() {
      if (i >= list.length) { cur.classList.remove('on'); return Promise.resolve(); }
      var el = list[i++];
      if (!el.classList.contains('dt-hide')) return step();
      var r = drect(el), pad = 6;
      var x0 = Math.round(r.x - pad), y0 = Math.round(r.y - pad);
      var x1 = Math.round(r.x + r.w + pad), y1 = Math.round(r.y + r.h + pad);
      if (x1 - x0 < 30 || y1 - y0 < 18) { el.classList.remove('dt-hide'); return step(); }
      var cx = Math.round((x0 + x1) / 2), cy = Math.round((y0 + y1) / 2);
      return move(cur, { x: x0, y: y0 }, 320 + Math.random() * 170)
        .then(function () {
          var box = makeBox(x0, y0, x1, y1);
          var dur = Math.round(Math.max(300, Math.min(620, (2 * ((x1 - x0) + (y1 - y0))) * 0.34)));
          var ba = box.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
            { duration: dur, easing: 'cubic-bezier(.32,.7,.24,1)', fill: 'forwards' });
          return Promise.all([drag(cur, x0, y0, x1, y1, dur), done(ba)]).then(function () { return box; });
        })
        .then(function (box) {
          return move(cur, { x: cx, y: cy }, 170)
            .then(function () { return click(cur, cx, cy); })
            .then(function () {
              el.classList.remove('dt-hide');
              setTimeout(function () { fadeBox(box); }, 240);
              return wait(40);
            });
        })
        .then(step);
    }
    try {
      place(cur, startPoint(idx));
      cur.classList.add('on');
      return step().catch(function (e) {
        list.forEach(function (el) { el.classList.remove('dt-hide'); });
        cur.classList.remove('on');
      });
    } catch (e) {
      list.forEach(function (el) { el.classList.remove('dt-hide'); });
      return Promise.resolve();
    }
  }

  function runGroup(g) {
    ensureLayer();
    var targets = g.targets.filter(function (el) { return el.classList.contains('dt-hide'); });
    if (!targets.length) return Promise.resolve();
    var n = Math.min(POOL, targets.length);
    var lanes = [], i;
    for (i = 0; i < n; i++) lanes.push([]);
    targets.forEach(function (el, k) { lanes[k % n].push(el); });
    return Promise.all(lanes.map(function (list, k) { return lane(cursors[k], list, k); }));
  }

  var queue = [], running = false;

  function cleanup() {
    if (running || queue.length || !layer) return;
    if (layer.parentNode) layer.parentNode.removeChild(layer);
    layer = null; svg = null; cursors = [];
  }

  function pump() {
    if (running || !queue.length) { if (!queue.length) setTimeout(cleanup, 2200); return; }
    var g = queue.shift();
    if (g.t0) {
      var waited = Date.now() - g.t0;
      var rr = g.el.getBoundingClientRect();
      var vh = window.innerHeight;
      var inView = rr.bottom > vh * 0.02 && rr.top < vh * 0.98;
      if (waited > 3600 || (waited > 1200 && !inView)) {
        g.targets.forEach(function (el) { el.classList.remove('dt-hide'); });
        setTimeout(pump, 60);
        return;
      }
    }
    running = true;
    var guard = setTimeout(function () {
      g.targets.forEach(function (el) { el.classList.remove('dt-hide'); });
    }, 12000);
    runGroup(g).then(function () { clearTimeout(guard); running = false; setTimeout(pump, 140); },
      function () {
        clearTimeout(guard);
        g.targets.forEach(function (el) { el.classList.remove('dt-hide'); });
        running = false;
        setTimeout(pump, 140);
      });
  }

  function enqueue(g) { g.t0 = Date.now(); queue.push(g); pump(); }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var g = en.target._pfg;
      if (!g || g.queued) return;
      g.queued = true;
      if (g.delay) setTimeout(function () { enqueue(g); }, g.delay);
      else enqueue(g);
    });
  }, { rootMargin: '0px 0px 0px 0px', threshold: 0 });

  groups.forEach(function (g) { io.observe(g.el); });
})();
