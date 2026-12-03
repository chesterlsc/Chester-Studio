/* TIRA — store logic + motion. No dependencies. */
(function () {
  'use strict';

  var C = window.TIRA_CONFIG || {};
  var KITS = C.kits || [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var peso = function (n) { return '₱' + Number(n).toLocaleString('en-PH'); };
  var byId = function (id) { return KITS.filter(function (k) { return k.id === id; })[0]; };

  var params = new URLSearchParams(location.search);
  var sel = byId(params.get('kit')) || byId(C.defaultKit) || KITS[0];
  if (sel && sel.stock <= 0) sel = KITS.filter(function (k) { return k.stock > 0; })[0] || sel;

  /* ---------------- tracking (optional) ---------------- */
  function loadPixels() {
    if (C.metaPixelId) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', C.metaPixelId); window.fbq('track', 'PageView');
    }
    if (C.tiktokPixelId) {
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.load = function (e) { var n = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = n; ttq._t = ttq._t || {}; ttq._t[e] = +new Date(); var o = d.createElement('script'); o.type = 'text/javascript'; o.async = !0; o.src = n + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a); }; ttq.load(C.tiktokPixelId); ttq.page(); }(window, document, 'ttq');
    }
  }
  function track(event, data) {
    var map = { ViewContent: 'ViewContent', AddToCart: 'AddToCart', InitiateCheckout: 'InitiateCheckout', Purchase: 'CompletePayment' };
    try { if (window.fbq) window.fbq('track', event, data || {}); } catch (e) {}
    try { if (window.ttq) window.ttq.track(map[event] || event, data || {}); } catch (e) {}
  }

  /* ---------------- messenger links ---------------- */
  function chatUrl(text) {
    if (!C.messengerPage) return '';
    return 'https://m.me/' + encodeURIComponent(C.messengerPage) + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function wireChat() {
    var url = chatUrl('Hi! I have a question about TIRA.');
    $$('#chatLink, [data-chat]').forEach(function (a) {
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; } else { a.hidden = true; }
    });
  }

  /* ---------------- kits ---------------- */
  function kitItems(k) {
    return [
      '1 frame',
      k.tubes + ' reload tube' + (k.tubes > 1 ? 's' : ''),
      k.balls + ' steel balls',
      k.bands + ' band set' + (k.bands > 1 ? 's' : '')
    ];
  }
  function renderKits() {
    var grid = $('[data-kits]');
    if (!grid) return;
    grid.innerHTML = KITS.map(function (k) {
      var out = k.stock <= 0;
      return '<button type="button" class="kit reveal" role="radio" data-kit="' + k.id + '" aria-checked="false"' + (out ? ' disabled' : '') + ' tabindex="-1">' +
        '<span class="kit__radio" aria-hidden="true"></span>' +
        '<img class="kit__img" src="' + k.img + '" alt="' + k.name + ' kit contents" loading="lazy" width="807" height="789">' +
        '<span class="kit__main">' +
          '<span class="kit__top"><span class="kit__name">' + k.name + (k.badge ? '<span class="kit__badge">' + k.badge + '</span>' : '') + '</span>' +
          '<span class="kit__price">' + peso(k.price) + '</span></span>' +
          '<span class="kit__items">' + kitItems(k).map(function (t) { return '<span><i></i>' + t + '</span>'; }).join('') + '</span>' +
          '<span class="kit__left">' + (out ? 'SOLD OUT' : '<b>' + k.stock + '</b> LEFT · FREE SHIPPING') + '</span>' +
        '</span></button>';
    }).join('');
    $$('.kit', grid).forEach(function (b) {
      b.addEventListener('click', function () { choose(b.getAttribute('data-kit'), true); });
      b.addEventListener('keydown', function (e) {
        var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (!keys[e.key]) return;
        e.preventDefault();
        var live = KITS.filter(function (k) { return k.stock > 0; });
        var i = live.indexOf(byId(b.getAttribute('data-kit')));
        var next = live[(i + keys[e.key] + live.length) % live.length];
        choose(next.id, true);
        $('.kit[data-kit="' + next.id + '"]').focus();
      });
    });
  }
  function renderMiniKits() {
    var box = $('[data-minikits]');
    if (!box) return;
    box.insertAdjacentHTML('beforeend', KITS.map(function (k) {
      return '<label class="minikit"><input type="radio" name="kit" value="' + k.id + '"' + (k.stock <= 0 ? ' disabled' : '') + '>' +
        '<img src="' + k.img + '" alt="" loading="lazy" width="807" height="789"><b>' + k.name + '</b><small>' + peso(k.price) + '</small></label>';
    }).join(''));
    $$('input[name="kit"]', box).forEach(function (r) {
      r.addEventListener('change', function () { choose(r.value, false); });
    });
  }
  function choose(id, fromPage) {
    var k = byId(id);
    if (!k || k.stock <= 0) return;
    var changed = sel !== k;
    sel = k;
    $$('.kit').forEach(function (b) {
      var on = b.getAttribute('data-kit') === id;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    $$('input[name="kit"]').forEach(function (r) { r.checked = r.value === id; });
    $$('[data-sel-name]').forEach(function (el) { el.textContent = k.name; });
    $$('[data-sel-price], [data-sum-price], [data-sum-total]').forEach(function (el) { el.textContent = peso(k.price); });
    $$('[data-sum-name]').forEach(function (el) { el.textContent = k.name + ' kit'; });
    $$('[data-sel-img]').forEach(function (el) { el.src = k.img; });
    if (changed && fromPage) track('AddToCart', { content_ids: [k.id], value: k.price, currency: 'PHP' });
  }

  /* ---------------- stock ---------------- */
  function setupStock() {
    var total = C.batchTotal || KITS.reduce(function (s, k) { return s + k.stock; }, 0);
    var left = KITS.reduce(function (s, k) { return s + Math.max(0, k.stock); }, 0);
    $$('[data-stock-left]').forEach(function (el) { el.textContent = left; });
    $$('[data-stock-total]').forEach(function (el) { el.textContent = total; });
    var bar = $('[data-stock-bar]');
    if (bar) setTimeout(function () { bar.style.width = (total ? left / total * 100 : 0) + '%'; }, 300);
    var from = Math.min.apply(null, KITS.map(function (k) { return k.price; }));
    $$('[data-from-price]').forEach(function (el) { el.textContent = peso(from); });
  }

  /* ---------------- reveal + counters ---------------- */
  function countUp(el) {
    var to = +el.getAttribute('data-count-to');
    if (reduce) { el.textContent = to; return; }
    var dur = Math.min(1600, 500 + to * 4), t0 = performance.now();
    (function tick(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function setupReveal() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        $$('[data-count-to]', el).forEach(countUp);
        if (el.hasAttribute('data-count-to')) countUp(el);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.reveal, [data-timeline]').forEach(function (el) {
      var sibs = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      var i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 350) + 'ms';
      io.observe(el);
    });
  }

  /* ---------------- hero: 14-shot burst ---------------- */
  function setupStage() {
    var stage = $('.stage'), shots = $('.stage__shots'), prod = $('.stage__product'),
        target = $('.stage__target'), count = $('[data-shot-count]');
    if (!stage || !prod) return;
    if (reduce || !Element.prototype.animate) { count.textContent = '14'; return; }
    var running = false, visible = true, timer = 0;

    function points() {
      var s = stage.getBoundingClientRect(), p = prod.getBoundingClientRect(), t = target.getBoundingClientRect();
      return {
        from: { x: p.left - s.left + p.width * 0.5, y: p.top - s.top + p.height * 0.09 },
        to: { x: t.left - s.left + t.width / 2, y: t.top - s.top + t.height / 2 }
      };
    }
    function shoot(i, pts) {
      var b = document.createElement('span');
      b.className = 'ball';
      shots.appendChild(b);
      var jx = (Math.random() - 0.5) * 18, jy = (Math.random() - 0.5) * 18;
      var mx = (pts.from.x + pts.to.x) / 2, my = Math.min(pts.from.y, pts.to.y) - 40;
      var anim = b.animate([
        { transform: 'translate(' + (pts.from.x - 7) + 'px,' + (pts.from.y - 7) + 'px) scale(.6)', opacity: 0 },
        { transform: 'translate(' + (pts.from.x - 7) + 'px,' + (pts.from.y - 7) + 'px) scale(1)', opacity: 1, offset: 0.08 },
        { transform: 'translate(' + (mx - 7) + 'px,' + (my - 7) + 'px) scale(.85)', opacity: 1, offset: 0.55 },
        { transform: 'translate(' + (pts.to.x - 7 + jx) + 'px,' + (pts.to.y - 7 + jy) + 'px) scale(.45)', opacity: 0.9 }
      ], { duration: 360, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' });
      prod.classList.add('kick');
      setTimeout(function () { prod.classList.remove('kick'); }, 60);
      anim.onfinish = function () {
        b.remove();
        count.textContent = String(i + 1).padStart(2, '0');
        target.classList.remove('hit'); void target.offsetWidth; target.classList.add('hit');
      };
    }
    function burst() {
      if (!visible || document.hidden) { running = false; return; }
      running = true;
      var pts = points();
      count.textContent = '00';
      for (var i = 0; i < 14; i++) (function (i) { setTimeout(function () { shoot(i, pts); }, i * 120); })(i);
      timer = setTimeout(burst, 14 * 120 + 2200);
    }
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible && !running) { clearTimeout(timer); timer = setTimeout(burst, 900); }
    }).observe(stage);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible && !running) burst();
    });
  }

  /* ---------------- how: magazine tube ---------------- */
  function setupTube() {
    var wrap = $('[data-tube]'), num = $('[data-tube-count]'), steps = $$('.step');
    if (!wrap) return;
    var N = 15, balls = [], geo = {};
    for (var i = 0; i < N; i++) { var b = document.createElement('span'); b.className = 'ball'; wrap.appendChild(b); balls.push(b); }

    function measure() {
      var w = wrap.clientWidth, h = wrap.clientHeight;
      var bs = Math.min(h, (w / N) * 0.9);
      var step = Math.min(bs * 1.12, (w - bs) / (N - 1));
      geo = { w: w, bs: bs, step: step };
      wrap.style.setProperty('--bs', bs + 'px');
    }
    function xAt(slot) { return geo.w - geo.bs - slot * geo.step; }
    function layout(loaded, instant) {
      balls.forEach(function (b, idx) {
        if (instant) b.style.transition = 'none';
        if (idx < loaded) { b.style.opacity = 1; b.style.transform = 'translateX(' + xAt(idx) + 'px)'; }
        else { b.style.opacity = 0; b.style.transform = 'translateX(' + (-geo.bs * 2) + 'px)'; }
        if (instant) { void b.offsetWidth; b.style.transition = ''; }
      });
    }
    function light(n) { steps.forEach(function (s, i) { s.classList.toggle('is-on', i === n); }); }

    measure(); layout(N, true); num.textContent = N;
    if (reduce) return;
    window.addEventListener('resize', function () { measure(); layout(+num.textContent, true); });

    var loaded = N, visible = false, timer = 0, running = false;
    function fire() {
      if (!visible) { running = false; return; }
      running = true;
      if (loaded <= 1) { // refill
        light(0);
        loaded = N; num.textContent = N;
        balls.forEach(function (b, idx) {
          b.style.transition = 'none'; b.style.opacity = 0; b.style.transform = 'translateX(' + (-geo.bs * 2) + 'px)';
          void b.offsetWidth; b.style.transition = '';
          setTimeout(function () { b.style.opacity = 1; b.style.transform = 'translateX(' + xAt(idx) + 'px)'; }, 40 + (N - idx) * 45);
        });
        timer = setTimeout(fire, 1400);
        return;
      }
      light(1);
      var front = balls.shift();
      if (front.animate) {
        front.animate([{ transform: 'translateX(' + xAt(0) + 'px)', opacity: 1 }, { transform: 'translateX(' + (geo.w + 120) + 'px) scale(.6)', opacity: 0 }],
          { duration: 300, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = function () {
          front.style.transition = 'none'; front.style.opacity = 0; this.cancel();
          void front.offsetWidth; front.style.transition = '';
        };
      }
      balls.push(front);
      loaded--; num.textContent = loaded;
      setTimeout(function () {
        light(2);
        balls.forEach(function (b, idx) { if (idx < loaded) b.style.transform = 'translateX(' + xAt(idx) + 'px)'; });
      }, 140);
      timer = setTimeout(fire, loaded <= 1 ? 1600 : 420);
    }
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible && !running) { clearTimeout(timer); timer = setTimeout(fire, 500); }
    }, { threshold: 0.4 }).observe(wrap.closest('.tube'));
  }

  /* ---------------- scroll effects ---------------- */
  function setupScroll() {
    var nav = $('.nav'), bandImg = $('.band__img img'), band = $('.band'), ticking = false;
    function onScroll() {
      ticking = false;
      nav.classList.toggle('is-scrolled', window.scrollY > 8);
      if (band && bandImg && !reduce) {
        var r = band.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom > 0 && r.top < vh) {
          var p = (r.top + r.height / 2 - vh / 2) / vh;
          bandImg.style.transform = 'translateY(' + (p * -60) + 'px) scale(1.08)';
        }
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  /* ---------------- sticky buy bar ---------------- */
  function setupBuybar() {
    var bar = $('[data-buybar]'), btn = bar && $('button', bar);
    if (!bar) return;
    var heroOut = false, ctaIn = false, sheetOpen = false;
    function sync() {
      var on = heroOut && !ctaIn && !sheetOpen;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      btn.tabIndex = on ? 0 : -1;
    }
    // show only once the hero button has scrolled up out of view
    new IntersectionObserver(function (en) {
      heroOut = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; sync();
    }).observe($('.hero__cta') || $('.hero'));
    var seen = new Map();
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
      ctaIn = Array.from(seen.values()).some(Boolean); sync();
    });
    $$('.kits__cta, .final').forEach(function (el) { io.observe(el); });
    document.addEventListener('tira:sheet', function (e) { sheetOpen = e.detail; sync(); });
  }

  /* ---------------- video slot ---------------- */
  function setupVideo() {
    var sec = $('#video'), v = $('#heroVideo'), snd = $('.video-frame__sound');
    if (!sec || !C.heroVideo) return;
    fetch(C.heroVideo, { method: 'HEAD' }).then(function (r) {
      var type = r.headers.get('content-type') || '';
      if (!r.ok || type.indexOf('video') !== 0) return;
      v.src = C.heroVideo; sec.hidden = false;
      var reveal = $('.reveal', sec); if (reveal) reveal.classList.add('is-in');
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      }, { threshold: 0.35 }).observe(v);
      snd.addEventListener('click', function () {
        v.muted = !v.muted;
        snd.setAttribute('aria-pressed', String(!v.muted));
        snd.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
      });
    }).catch(function () {});
  }

  /* ---------------- checkout ---------------- */
  var PROVINCES = ['Metro Manila', 'Abra', 'Agusan del Norte', 'Agusan del Sur', 'Aklan', 'Albay', 'Antique', 'Apayao', 'Aurora', 'Basilan', 'Bataan', 'Batanes', 'Batangas', 'Benguet', 'Biliran', 'Bohol', 'Bukidnon', 'Bulacan', 'Cagayan', 'Camarines Norte', 'Camarines Sur', 'Camiguin', 'Capiz', 'Catanduanes', 'Cavite', 'Cebu', 'Cotabato', 'Davao de Oro', 'Davao del Norte', 'Davao del Sur', 'Davao Occidental', 'Davao Oriental', 'Dinagat Islands', 'Eastern Samar', 'Guimaras', 'Ifugao', 'Ilocos Norte', 'Ilocos Sur', 'Iloilo', 'Isabela', 'Kalinga', 'La Union', 'Laguna', 'Lanao del Norte', 'Lanao del Sur', 'Leyte', 'Maguindanao del Norte', 'Maguindanao del Sur', 'Marinduque', 'Masbate', 'Misamis Occidental', 'Misamis Oriental', 'Mountain Province', 'Negros Occidental', 'Negros Oriental', 'Northern Samar', 'Nueva Ecija', 'Nueva Vizcaya', 'Occidental Mindoro', 'Oriental Mindoro', 'Palawan', 'Pampanga', 'Pangasinan', 'Quezon', 'Quirino', 'Rizal', 'Romblon', 'Samar', 'Sarangani', 'Siquijor', 'Sorsogon', 'South Cotabato', 'Southern Leyte', 'Sultan Kudarat', 'Sulu', 'Surigao del Norte', 'Surigao del Sur', 'Tarlac', 'Tawi-Tawi', 'Zambales', 'Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay'];

  function setupCheckout() {
    var dlg = $('#checkout'), form = $('#orderForm'), done = $('.done', dlg);
    if (!dlg || !form) return;
    $('#provinces').innerHTML = PROVINCES.map(function (p) { return '<option value="' + p + '">'; }).join('');
    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      form.hidden = false; done.hidden = true;
      choose(sel.id, false);
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      document.documentElement.style.overflow = 'hidden';
      document.dispatchEvent(new CustomEvent('tira:sheet', { detail: true }));
      track('InitiateCheckout', { content_ids: [sel.id], value: sel.price, currency: 'PHP' });
    }
    function close() {
      if (!dlg.open) return;
      dlg.classList.add('is-closing');
      setTimeout(function () {
        dlg.classList.remove('is-closing');
        if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
        document.documentElement.style.overflow = '';
        document.dispatchEvent(new CustomEvent('tira:sheet', { detail: false }));
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }, reduce ? 0 : 280);
    }
    $$('[data-open-checkout]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-close-checkout]').forEach(function (b) { b.addEventListener('click', close); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });

    var mobile = $('#f-mobile');
    mobile.addEventListener('input', function () {
      var d = mobile.value.replace(/\D/g, '');
      if (d.indexOf('63') === 0) d = d.slice(2);
      if (d.indexOf('0') === 0) d = d.slice(1);
      d = d.slice(0, 10);
      mobile.value = d.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, function (_, a, b, c) { return [a, b, c].filter(Boolean).join(' '); });
    });

    function check(input, ok) {
      var f = input.closest('.field');
      if (f) f.classList.toggle('is-invalid', !ok);
      return ok;
    }
    function validate() {
      var ok = true, first = null;
      var tests = [
        [mobile, /^9\d{9}$/.test(mobile.value.replace(/\D/g, ''))],
        [$('#f-name'), $('#f-name').value.trim().length >= 2],
        [$('#f-province'), $('#f-province').value.trim().length >= 2],
        [$('#f-city'), $('#f-city').value.trim().length >= 2],
        [$('#f-address'), $('#f-address').value.trim().length >= 4]
      ];
      tests.forEach(function (t) { if (!check(t[0], t[1])) { ok = false; first = first || t[0]; } });
      var agree = form.elements.adult, err = $('.field__err--agree', form);
      err.classList.toggle('is-shown', !agree.checked);
      if (!agree.checked) { ok = false; first = first || agree; }
      if (first) first.focus();
      return ok;
    }
    $$('input', form).forEach(function (i) {
      i.addEventListener('blur', function () { if (i.closest('.is-invalid')) validate(); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var btn = $('[data-submit]', form);
      btn.setAttribute('aria-busy', 'true');
      var d = new Date();
      var ref = 'TR-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      var order = {
        ref: ref, created: d.toISOString(), kit: sel.name, price: sel.price, payment: form.elements.payment.value,
        name: $('#f-name').value.trim(), mobile: '+63' + mobile.value.replace(/\D/g, ''),
        province: $('#f-province').value.trim(), city: $('#f-city').value.trim(),
        address: $('#f-address').value.trim(), landmark: $('#f-landmark').value.trim(),
        page: location.href.split('#')[0]
      };
      var summary = 'ORDER ' + ref + '\n' + order.kit + ' kit — ' + peso(order.price) + ' (' + order.payment + ')\n' +
        order.name + ' · ' + order.mobile + '\n' + order.address + ', ' + order.city + ', ' + order.province + (order.landmark ? ' (' + order.landmark + ')' : '');

      var send = C.orderEndpoint
        ? fetch(C.orderEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(order) })
        : Promise.reject(new Error('no endpoint'));

      send.then(function () { finish(true); }, function () { finish(false); });

      function finish(saved) {
        btn.removeAttribute('aria-busy');
        try { localStorage.setItem('tira:lastOrder', JSON.stringify(order)); } catch (x) {}
        $('[data-done-ref]').textContent = 'ORDER #' + ref + ' · ' + order.kit + ' · ' + peso(order.price) + ' ' + order.payment;
        var chat = $('[data-chat-order]'), url = chatUrl(summary);
        if (url) { chat.href = url; chat.target = '_blank'; chat.rel = 'noopener'; chat.hidden = false; chat.textContent = saved ? 'Message us your order' : 'Send order on Messenger'; }
        else chat.hidden = true;
        if (!saved && !url) {
          console.warn('[TIRA] Orders are not connected. Set orderEndpoint or messengerPage in js/config.js.\n' + summary);
        }
        form.hidden = true; done.hidden = false;
        $('.sheet__panel', dlg).scrollTop = 0;
        track('Purchase', { content_ids: [sel.id], value: sel.price, currency: 'PHP' });
        if (!saved && url) window.open(url, '_blank', 'noopener');
      }
    });
  }

  /* ---------------- boot ---------------- */
  loadPixels();
  renderKits();
  renderMiniKits();
  if (sel) choose(sel.id, false);
  setupStock();
  wireChat();
  setupReveal();
  setupScroll();
  setupBuybar();
  setupCheckout();
  setupVideo();
  requestAnimationFrame(function () {
    document.body.classList.add('is-ready');
    setupStage();
    setupTube();
  });
  track('ViewContent', { content_ids: KITS.map(function (k) { return k.id; }), currency: 'PHP' });
})();
