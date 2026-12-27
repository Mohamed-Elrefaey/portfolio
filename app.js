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

/* ---------------- "agents draw the page" intro ---------------- */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('draw-pending')) return;
  function stop() { root.classList.remove('draw-pending'); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.hero');
  if (reduce || !hero || (window.pageYOffset || 0) > 40) { stop(); return; }
  try { sessionStorage.setItem('pf-draw-v1', '1'); } catch (e) {}

  var intro = root.getAttribute('data-intro');
  var startAt = (intro && intro !== 'none') ? 1700 : 140;

  setTimeout(run, startAt);

  function run() {
    var targets = Array.prototype.slice.call(document.querySelectorAll('.dt')).filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.width > 8 && r.height > 8 && r.top < window.innerHeight * 1.2;
    });
    if (!targets.length) { stop(); return; }
    var MAX = window.innerWidth < 760 ? 8 : 14;
    if (targets.length > MAX) targets = targets.slice(0, MAX);

    var NS = 'http://www.w3.org/2000/svg';
    var layer = document.createElement('div');
    layer.className = 'draw-layer';
    layer.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'draw-svg');
    layer.appendChild(svg);
    document.body.appendChild(layer);

    var W = window.innerWidth, H = window.innerHeight;
    var cursors = [];
    for (var i = 0; i < targets.length; i++) {
      var c = document.createElement('div');
      c.className = 'draw-cur';
      c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l14.5 8.8-6.4 1.5L9.2 20 4 2z" fill="currentColor"/></svg>' +
                    '<span class="draw-tag">agent ' + (i + 1) + '</span>';
      layer.appendChild(c);
      cursors.push(c);
    }
    function startPoint() {
      var a = Math.random() * Math.PI * 2;
      var r = Math.min(W, H) * (0.35 + Math.random() * 0.3);
      var x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r;
      return { x: Math.round(Math.max(12, Math.min(W - 30, x))), y: Math.round(Math.max(60, Math.min(H - 40, y))) };
    }

    var pending = targets.length;
    targets.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      var pad = 7;
      var x = Math.round(r.left - pad), y = Math.round(r.top - pad);
      var w = Math.round(r.width + pad * 2), h = Math.round(r.height + pad * 2);
      var rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', x); rect.setAttribute('y', y);
      rect.setAttribute('width', w); rect.setAttribute('height', h);
      rect.setAttribute('rx', 9);
      rect.setAttribute('class', 'draw-rect');
      svg.appendChild(rect);

      var c = cursors[i];
      var sp = startPoint();
      c.style.transform = 'translate(' + sp.x + 'px,' + sp.y + 'px)';

      setTimeout(function () {
        c.style.transform = 'translate(' + (x + w - 3) + 'px,' + (y - 3) + 'px)';
        setTimeout(function () {
          var len = 2 * (w + h);
          rect.style.strokeDasharray = len;
          rect.style.strokeDashoffset = len;
          rect.style.opacity = '1';
          rect.style.transition = 'stroke-dashoffset .42s linear, opacity .25s linear';
          requestAnimationFrame(function () { rect.style.strokeDashoffset = '0'; });
          setTimeout(function () { el.classList.add('dt-on'); }, 200);
          setTimeout(function () {
            c.classList.add('done');
            rect.style.opacity = '0';
            pending--;
            if (!pending) finish(layer);
          }, 640);
        }, 650);
      }, i * 80 + Math.random() * 140);
    });
    setTimeout(function () { if (root.classList.contains('draw-pending')) root.classList.remove('draw-pending'); }, 6000);
  }

  function finish(layer) {
    setTimeout(function () {
      layer.classList.add('out');
      root.classList.remove('draw-pending');
      setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 520);
    }, 240);
  }
})();
