(function () {
  'use strict';
  var d = document, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var one = function (s, r) { return (r || d).querySelector(s); };

  /* Menu */
  var nav = one('.nav'), burger = one('.menu-btn');
  function menu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  all('.menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  d.addEventListener('click', function (e) { if (!nav.contains(e.target)) menu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

  /* Moving rows: each photo is written once in the HTML and repeated here until the loop is seamless */
  all('.track').forEach(function (track) {
    var set = one('.set', track), html = set.innerHTML, times = 1;
    while (set.scrollWidth < Math.max(innerWidth, 1600) && times < 8) { set.insertAdjacentHTML('beforeend', html); times++; }
    var copy = set.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    all('button, a', copy).forEach(function (b) { b.tabIndex = -1; });
    track.appendChild(copy);
  });

  /* Skeletons, and what to show if a photo cannot load */
  all('.sk').forEach(function (box) {
    var img = one('img', box);
    if (!img) return;
    function done() {
      /* YouTube answers with a 120px grey image when a large thumbnail does not exist */
      if (img.dataset.small && img.naturalWidth && img.naturalWidth <= 120) { img.src = img.dataset.small; img.removeAttribute('data-small'); return; }
      box.classList.add('ready');
    }
    function fail() {
      if (img.dataset.backup) { img.dataset.local = ''; img.src = img.dataset.backup; img.removeAttribute('data-backup'); img.removeAttribute('data-small'); return; }
      if (box.dataset.title) box.classList.add('missing');
      box.classList.add('ready');
    }
    img.addEventListener('load', done);
    img.addEventListener('error', fail);
    if (img.complete && img.src) (img.naturalWidth ? done : fail)();
  });

  /* See more / show less */
  all('[data-more]').forEach(function (b) {
    var list = d.getElementById(b.dataset.more), label = b.textContent;
    list.classList.add('collapsed');
    b.hidden = false;
    b.addEventListener('click', function () {
      var open = !list.classList.toggle('collapsed');
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Show less' : label;
      if (!open) list.closest('section').scrollIntoView();
    });
  });

  /* Videos: YouTube loads only after someone presses play */
  var player = one('.player');
  if (player) all('[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      stopMusic();
      var f = d.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0';
      f.title = a.dataset.name;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      player.textContent = '';
      player.appendChild(f);
      one('.now b').textContent = a.dataset.name;
      one('.now a').href = a.href;
      if (!player.contains(a)) player.scrollIntoView({ block: 'center' });
      f.focus({ preventScroll: true });
    });
  });

  /* Gallery: open a photo, pause the rows */
  var box = one('dialog');
  if (box && box.showModal) {
    d.addEventListener('click', function (e) {
      var s = e.target.closest('.shot');
      if (!s) return;
      var from = one('img', s), to = one('.view img', box);
      to.src = from.src; to.alt = from.alt;
      box.showModal();
    });
    box.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') box.close(); });
  }
  var pause = one('[data-pause]');
  if (pause) pause.addEventListener('click', function () {
    pause.textContent = one('.rows').classList.toggle('paused') ? 'Play the rows' : 'Pause the rows';
  });

  /* Background music. It starts as the page opens. If the browser blocks sound for a new visitor, it starts
     at their first tap, click or key press anywhere on the page. It carries on from page to page. */
  var stopMusic = function () {};
  (function () {
    var songs = (window.SITE && window.SITE.music) || [];
    if (!songs.length) return;
    var get = function (st, k) { try { return st.getItem(k); } catch (e) { return null; } };
    var put = function (st, k, v) { try { st.setItem(k, v); } catch (e) {} };
    var local, tab;
    try { local = window.localStorage; tab = window.sessionStorage; } catch (e) {}
    var a = new Audio(), b = d.createElement('button'), name = '', now = 0, broken = 0, fade = 0, wanted = false;
    a.preload = 'none';
    function pick(i) { now = ((i || 0) + songs.length) % songs.length; name = songs[now].title; a.src = songs[now].file; put(tab, 'music-song', now); }
    /* a new visit opens with the next song in the list; moving between pages keeps the current one */
    var song = get(tab, 'music-song');
    if (song === null) { song = (parseInt(get(local, 'music-last'), 10) + 1) || 0; put(local, 'music-last', song % songs.length); }
    pick(+song);
    b.type = 'button'; b.className = 'music';
    b.innerHTML = '<span class="music-icon" aria-hidden="true"></span><span class="music-name"></span>';
    d.body.appendChild(b);
    function show() {
      var on = !a.paused;
      b.classList.toggle('on', on);
      one('.music-name', b).textContent = on ? name : 'Play music';
      b.setAttribute('aria-label', on ? 'Pause music: ' + name : 'Play music: ' + name);
    }
    function start() {
      if (!a.paused) return;
      var from = parseFloat(get(tab, 'music-at'));
      if (from && a.currentTime < .1) a.currentTime = from;
      a.volume = .03;
      a.play().then(function () {
        disarm(); wanted = true;
        clearInterval(fade);
        fade = setInterval(function () { a.volume = Math.min(.6, a.volume + .03); if (a.volume >= .6) clearInterval(fade); }, 100);
      }, function () {});
    }
    function first(e) { if (!b.contains(e.target) && !(e.target.closest && e.target.closest('[data-yt]'))) start(); }
    var gestures = ['touchend', 'pointerup', 'click', 'keydown'];
    function arm() { addEventListener('scroll', start, { passive: true }); gestures.forEach(function (g) { d.addEventListener(g, first); }); }
    function disarm() { removeEventListener('scroll', start); gestures.forEach(function (g) { d.removeEventListener(g, first); }); }
    a.addEventListener('play', show);
    a.addEventListener('pause', function () { clearInterval(fade); show(); if (wanted && !d.hidden && !a.ended) { wanted = false; arm(); } });
    function next() { put(tab, 'music-at', 0); pick(now + 1); }
    a.addEventListener('ended', function () { next(); a.play().catch(function () { wanted = false; arm(); show(); }); });
    a.addEventListener('playing', function () { broken = 0; });
    a.addEventListener('error', function () {
      if (++broken >= songs.length) { disarm(); b.remove(); return; }
      var go = wanted; next(); show();
      if (go) a.play().catch(function () { wanted = false; arm(); });
    });
    b.addEventListener('click', function () {
      if (a.paused) { put(tab, 'music', 'on'); start(); }
      else { wanted = false; disarm(); put(tab, 'music', 'off'); a.pause(); }
    });
    stopMusic = function () { wanted = false; disarm(); a.pause(); };
    addEventListener('pagehide', function () { put(tab, 'music-at', a.currentTime); });
    var resume = false;
    d.addEventListener('visibilitychange', function () {
      if (d.hidden) { resume = !a.paused; wanted = false; a.pause(); } else if (resume) start();
    });
    show();
    /* a pause lasts while moving between pages; opening or refreshing the site starts the music again */
    var visit = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (visit && visit.type === 'reload') put(tab, 'music', 'on');
    if (get(tab, 'music') !== 'off') { arm(); start(); }
  })();

  /* Booking form */
  var form = one('#enquiry');
  if (form) {
    var site = window.SITE || {}, email = site.bookingEmail, send = one('[type=submit]', form), status = one('.status', form), note = one('#how');
    if (!email) {
      send.textContent = 'Copy enquiry';
      note.textContent = 'Fill this in, copy it, then send it to JayMikee in a message on Instagram.';
    }
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    form.elements.date.min = today.toISOString().slice(0, 10);
    var rules = {
      name: function (v) { return v ? '' : 'Enter your full name.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email address like name@example.com.'; },
      type: function (v) { return v ? '' : 'Choose what the enquiry is about.'; },
      message: function (v) { return v.length >= 10 ? '' : 'Tell us a little about the event (at least 10 characters).'; }
    };
    var check = function (k) {
      var el = form.elements[k], m = rules[k](el.value.trim());
      d.getElementById('e-' + k).textContent = m;
      el.closest('.field').classList.toggle('bad', !!m);
      el.setAttribute('aria-invalid', String(!!m));
      return !m;
    };
    Object.keys(rules).forEach(function (k) {
      form.elements[k].addEventListener('input', function () { if (this.closest('.bad')) check(k); });
    });
    var say = function (kind, text) { status.className = 'full status ' + kind; status.textContent = text; };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = Object.keys(rules).filter(function (k) { return !check(k); });
      if (bad.length) { say('no', 'Fix the highlighted fields, then try again.'); form.elements[bad[0]].focus(); return; }
      if (form.elements._honey.value) return;
      var data = {};
      all('[data-as]', form).forEach(function (el) { if (el.value.trim()) data[el.dataset.as] = el.value.trim(); });
      if (!email) {
        var text = 'Booking enquiry\n' + Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
        var ready = function (copied) {
          say('ok', copied ? 'Enquiry copied. ' : 'Your browser blocked copying. Here is your enquiry to copy by hand: ' + text + ' ');
          var a = d.createElement('a');
          a.href = site.instagram; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open Instagram and paste it in a message';
          status.appendChild(a);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { ready(true); }, function () { ready(false); }); else ready(false);
        return;
      }
      data._subject = 'Booking enquiry: ' + data['Enquiry type'];
      data._template = 'table';
      send.disabled = true; say('', 'Sending your enquiry…');
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(email), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw 0; }); })
        .then(function () { form.reset(); say('ok', 'Enquiry sent. The team will reply to your email.'); })
        .catch(function () { say('no', 'The enquiry was not sent. Check your connection and try again.'); })
        .then(function () { send.disabled = false; });
    });
  }

  /* Album scene. Scrolling moves the sleeve from the middle of the screen to its place on the left,
     then slides the record out of it. */
  var scene = one('.scene'), spinDisc = null, out = 1;
  if (scene && !reduce && 'IntersectionObserver' in window) {
    var stage = one('.stage', scene), jacket = one('.record', scene), sleeve = one('.sleeve', scene), at = null, onScreen = false;
    var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
    var part = function (v, from, to) { v = clamp((v - from) / (to - from)); return v * v * (3 - 2 * v); };
    var target = function () {
      var top = scene.getBoundingClientRect().top;
      if (getComputedStyle(stage).position === 'sticky') return clamp((stage.getBoundingClientRect().top - top) / ((scene.offsetHeight - stage.offsetHeight) * .9));
      /* phones and tablets: from the lower part of the screen to just above the middle */
      var mid = top + jacket.offsetTop + jacket.offsetHeight / 2;
      return clamp((innerHeight * .72 - mid) / (innerHeight * .36));
    };
    var play = function () {
      if (!onScreen) return;
      var to = target();
      at = at === null ? to : Math.abs(to - at) < .0005 ? to : at + (to - at) * .14;
      /* a very short, wide window has no room for the move, so only the record slides out */
      var still = innerWidth > 980 && getComputedStyle(stage).position !== 'sticky';
      var away = still ? 0 : 1 - part(at, 0, .5);
      var centre = d.documentElement.clientWidth / 2 - (stage.getBoundingClientRect().left + jacket.offsetLeft + sleeve.offsetWidth / 2);
      out = part(at, .46, 1);
      jacket.style.transform = 'translateX(' + (centre * away).toFixed(1) + 'px)';
      scene.style.setProperty('--out', out.toFixed(4));
      scene.style.setProperty('--text', part(at, .28, .6).toFixed(3));
      if (spinDisc) spinDisc();
      requestAnimationFrame(play);
    };
    new IntersectionObserver(function (es) {
      var was = onScreen; onScreen = es[es.length - 1].isIntersecting;
      if (onScreen && !was) { at = null; play(); }
    }, { rootMargin: '80px' }).observe(scene);
  }

  /* Events: notices switch by themselves once the date has passed */
  var now = Date.now(), day = function (v) { return new Date(v + 'T00:00:00+01:00').getTime(); };
  all('[data-until]').forEach(function (el) { if (now >= day(el.dataset.until)) el.hidden = true; });
  all('[data-from]').forEach(function (el) { if (now >= day(el.dataset.from)) el.hidden = false; });

  /* Masterclass form: a preview. It checks the answers and sends nothing. */
  var reg = one('#masterclass');
  if (reg) {
    var val = function (k) { var el = reg.elements[k]; return (el.value || '').trim(); };
    var tests = {
      name: function () { return val('name') ? '' : 'Enter your name.'; },
      email: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email')) ? '' : 'Enter an email address like name@example.com.'; },
      'class': function () { return val('class') ? '' : 'Choose the physical or virtual class.'; },
      pay: function () { return val('pay') ? '' : 'Choose how you will pay.'; },
      proof: function () {
        var f = reg.elements.proof.files[0];
        return !f ? 'Choose a photo or PDF of your payment.' : f.size > 10485760 ? 'This file is over 10 MB. Choose a smaller one.' : !/^image\/|pdf$/.test(f.type) ? 'Choose an image or a PDF.' : '';
      }
    };
    var test = function (k) {
      var m = tests[k](), slot = d.getElementById('e-' + k);
      slot.textContent = m;
      slot.closest('.field').classList.toggle('bad', !!m);
      all('[name="' + k + '"]', reg).forEach(function (el) { el.setAttribute('aria-invalid', String(!!m)); });
      return !m;
    };
    reg.addEventListener('input', function (e) { if (tests[e.target.name] && e.target.closest('.bad')) test(e.target.name); });
    reg.addEventListener('submit', function (e) {
      e.preventDefault();
      var wrong = Object.keys(tests).filter(function (k) { return !test(k); }), out2 = one('.status', reg);
      if (wrong.length) { out2.className = 'full status no'; out2.textContent = 'Fix the highlighted fields, then try again.'; one('[name="' + wrong[0] + '"]', reg).focus(); return; }
      out2.className = 'full status ok';
      out2.textContent = 'Your details look complete, but nothing was sent and you are not registered yet. ';
      var go = d.createElement('a');
      go.href = one('.notice a').href; go.target = '_blank'; go.rel = 'noopener'; go.textContent = 'Register on the Google Form';
      out2.appendChild(go);
    });
    all('[data-class]').forEach(function (a) {
      a.addEventListener('click', function () { one('[name="class"][value="' + a.dataset.class + '"]', reg).checked = true; if (one('#g-class').classList.contains('bad')) test('class'); });
    });
  }

  /* 3D record: Three.js loads only when the record is close to the screen */
  var rec = one('.record');
  if (rec && 'IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      near.disconnect();
      var s = d.createElement('script');
      s.src = 'vendor/three-r128.min.js';
      s.onload = function () { (d.fonts ? d.fonts.load('800 60px "Bricolage Grotesque"') : Promise.resolve()).then(record, record); };
      d.head.appendChild(s);
    }, { rootMargin: '500px' });
    near.observe(rec);
  }

  function record() {
    var T = window.THREE, canvas = d.createElement('canvas'), r;
    try { r = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true }); } catch (e) { return; }
    canvas.setAttribute('aria-hidden', 'true');
    r.outputEncoding = T.sRGBEncoding;
    var S = 1024, C = S / 2, TAU = Math.PI * 2;
    function paint(fn) {
      var c = d.createElement('canvas'); c.width = c.height = S; fn(c.getContext('2d'));
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
    }
    var face = paint(function (x) {
      var ring = function (rad, col, w) { x.beginPath(); x.arc(C, C, rad, 0, TAU); x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
      x.fillStyle = '#121212'; x.fillRect(0, 0, S, S);
      for (var i = 186; i < 502; i += 2.6) ring(i, i % 3 < 1.4 ? '#1d1d1d' : '#0c0c0c', 1.2);
      [250, 312, 371, 428, 474].forEach(function (i) { ring(i, '#060606', 5); });
      x.fillStyle = '#B8812A'; x.beginPath(); x.arc(C, C, 172, 0, TAU); x.fill();
      x.fillStyle = '#131313'; x.textAlign = 'center';
      x.font = '800 62px "Bricolage Grotesque", Arial, sans-serif'; x.fillText('Agbara Nla', C, C - 48);
      x.font = '700 34px "Bricolage Grotesque", Arial, sans-serif'; x.fillText('The Return', C, C + 66); x.fillText('JayMikee', C, C + 108);
    });
    /* Light on the grooves stays still while the record turns under it */
    var sheen = paint(function (x) {
      if (!x.createConicGradient) return;
      var g = x.createConicGradient(.5, C, C);
      [[0, 0], [.07, .34], [.14, 0], [.5, 0], [.57, .26], [.64, 0], [1, 0]].forEach(function (p) { g.addColorStop(p[0], 'rgba(255,255,255,' + p[1] + ')'); });
      x.fillStyle = g; x.beginPath(); x.arc(C, C, 500, 0, TAU); x.arc(C, C, 178, 0, TAU, true); x.fill();
    });
    var world = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 50), H = 2;
    cam.position.z = H / 2 / Math.tan(T.MathUtils.degToRad(15));
    var tilt = new T.Group(), disc = new T.Group(), R = .9;
    var edge = new T.Mesh(new T.CylinderGeometry(R, R, .03, 128, 1, true), new T.MeshBasicMaterial({ color: 0x2a2a2a }));
    edge.rotation.x = Math.PI / 2;
    var top = new T.Mesh(new T.CircleGeometry(R, 128), new T.MeshBasicMaterial({ map: face })); top.position.z = .015;
    var hole = new T.Mesh(new T.CircleGeometry(.022, 32), new T.MeshBasicMaterial({ color: 0xE9E7E2 })); hole.position.z = .017;
    var light = new T.Mesh(new T.CircleGeometry(R, 128), new T.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false })); light.position.z = .02;
    disc.add(edge, top, hole); tilt.add(disc, light); world.add(tilt);
    rec.insertBefore(canvas, rec.firstChild); rec.classList.add('gl');

    var ratio = 1.5, px = 0, py = 0, last = scrollY;
    function size() {
      var w = rec.clientWidth, h = rec.clientHeight; ratio = w / h;
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = ratio; cam.updateProjectionMatrix(); draw();
    }
    function draw() {
      var right = ratio - R - .07, hidden = -ratio + 1;
      tilt.position.x = hidden + (right - hidden) * out;
      tilt.rotation.y += ((-.16 + px * .3) - tilt.rotation.y) * .08;
      tilt.rotation.x += (py * .25 - tilt.rotation.x) * .08;
      r.render(world, cam);
    }
    function spin() {
      disc.rotation.z -= .012 + Math.min(.12, Math.abs(scrollY - last) * .002); last = scrollY;
      draw();
    }
    size(); addEventListener('resize', size);
    if (reduce) return;
    rec.addEventListener('pointermove', function (e) { var b = rec.getBoundingClientRect(); px = (e.clientX - b.left) / b.width * 2 - 1; py = (e.clientY - b.top) / b.height * 2 - 1; });
    rec.addEventListener('pointerleave', function () { px = py = 0; });
    spinDisc = spin;
  }
})();
