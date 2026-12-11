/* =====================================================================
   js/app.js  -  the story, moods, screens and saved place
   ===================================================================== */
(function () {
  'use strict';

  var STORE_KEY = 'monthsary16.progress.v1';
  var SET_KEY = 'monthsary16.settings.v1';
  var MUSIC_SRC = 'assets/music.mp3';   /* <- optional: your own looping music. Without it, a soft ambient is generated. */
  var STEP = 124, PAD = 80;
  var ICON_LOCK = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9z"/></svg>';

  /* words that make a line feel something (little effects on the scene) */
  var FX_WORDS = [
    { re: /\b(blocked|broke up|fall apart|felt lost|out of energy)\b/i, fx: 'sad' },
    { re: /\b(kiss|kissed|hug|mwa|mwamaaa|love you|love you too|Happy 16th)\b/i, fx: 'love' },
    { re: /\b(top 1|placed|passed|proud|LED wall|first paycheck|official)\b/i, fx: 'cheer' }
  ];

  var DEV = /[?&]dev=1/.test(location.search);
  var chapters = [], N = 0;
  /* results[i] = true once chapter i is read. progress[i] = { line } while reading. */
  var state = { results: {}, progress: {}, last: null, auth: false, intro: false, name: '' };
  var settings = { sound: true, volume: 70, music: true, reduceMotion: null };
  var view = { screen: 'start', chapter: -1, line: 0, phase: 'idle', timer: null, finishTyping: null };
  var started = false, music = null, musicOk = false, lastHover = null, musicFade = null;
  var screens = {}, el = {};
  var wipeTarget = null, wiping = false, swapped = false, instant = false, firstShow = true;
  var introIdx = 0, failCount = 0, curMood = null, rewinding = false;
  var lastPt = { x: 0, y: 0, t: 0 }, lastTrail = 0;
  var MOODS_ALL = (typeof MOODS !== 'undefined' && MOODS) ? MOODS : {};

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function reduced() { return document.documentElement.classList.contains('reduce-motion'); }
  function replay(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  function focusSoft(node) { try { node.focus({ preventScroll: true }); } catch (e) {} }
  function scrollSoft(node) {
    try { node.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
  }
  function moodOf(name) { return MOODS_ALL[name] || MOODS_ALL.home || {}; }
  function moodChars() {
    var p = moodOf(curMood).particles;
    return (p && p.length) ? p : ['♥', '✦', '♡'];
  }
  function clearTimer() { if (view.timer) { clearTimeout(view.timer); view.timer = null; } }

  /* ---------- storage ---------- */
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        state.results = s.results || {};
        state.progress = s.progress || {};
        state.last = typeof s.last === 'number' ? s.last : null;
        state.auth = s.auth === true;
        state.intro = s.intro === true;
        state.name = typeof s.name === 'string' ? s.name : '';
      }
    } catch (e) {}
  }
  function saveState() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }
  function loadSettings() {
    try {
      var raw = localStorage.getItem(SET_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        if (typeof s.sound === 'boolean') settings.sound = s.sound;
        if (typeof s.volume === 'number') settings.volume = s.volume;
        if (typeof s.music === 'boolean') settings.music = s.music;
        if (typeof s.reduceMotion === 'boolean') settings.reduceMotion = s.reduceMotion;
      }
    } catch (e) {}
  }
  function saveSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch (e) {} }

  /* ---------- data validation ---------- */
  function validate() {
    var errs = [];
    if (typeof CHAPTERS === 'undefined' || !Array.isArray(CHAPTERS) || !CHAPTERS.length) {
      errs.push('CHAPTERS is missing or empty (check for a typo or a missing comma/bracket).');
      return errs;
    }
    CHAPTERS.forEach(function (ch, i) {
      var L = 'Chapter ' + (i + 1) + (ch && ch.title ? ' ("' + ch.title + '")' : '');
      if (!ch || typeof ch !== 'object') { errs.push(L + ': is not an object.'); return; }
      if (!ch.title) errs.push(L + ': missing "title".');
      if (ch.mood && !MOODS_ALL[ch.mood]) console.warn('[16 Months] ' + L + ': unknown mood "' + ch.mood + '", using the default.');
      if (!Array.isArray(ch.lines) || !ch.lines.length) { errs.push(L + ': "lines" must be a list with at least 1 line.'); return; }
      ch.lines.forEach(function (t, j) {
        if (typeof t !== 'string' || !t.trim()) errs.push(L + ', line ' + (j + 1) + ': must be text in quotes.');
      });
    });
    return errs;
  }
  function showError(errs) {
    console.error('[16 Months] Problem in js/data.js:\n - ' + errs.join('\n - '));
    el.errorBox.innerHTML = '<strong>Oops, something in <code>js/data.js</code> needs a quick fix:</strong><ul>' +
      errs.slice(0, 8).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') +
      (errs.length > 8 ? '<li>...and ' + (errs.length - 8) + ' more (see the browser console).</li>' : '') + '</ul>';
    el.errorBox.hidden = false;
  }

  /* ---------- moods: wallpaper colors, floating bits, sounds ---------- */
  function buildFloaters(m) {
    var dir = m.dir || 'up', chars = (m.particles && m.particles.length) ? m.particles : ['♥', '✦', '♡'];
    var n = m.count || 18, html = '', i, left;
    for (i = 0; i < n; i++) {
      left = Math.round(rand(2, 98));
      if (dir === 'rain') {
        html += '<span class="floater rain" style="left:' + left + '%;--d:' + rand(0.7, 1.5).toFixed(2) + 's;--delay:-' + rand(0, 1.5).toFixed(2) +
          's;--h:' + Math.round(rand(14, 34)) + 'px"></span>';
      } else if (dir === 'twinkle') {
        html += '<span class="floater twinkle" style="left:' + left + '%;top:' + Math.round(rand(4, 88)) + '%;--s:' + Math.round(rand(10, 22)) +
          'px;--d:' + rand(2.5, 6).toFixed(1) + 's;--delay:-' + rand(0, 6).toFixed(1) + 's;--c:#fff">' + pick(chars) + '</span>';
      } else {
        html += '<span class="floater ' + (dir === 'down' ? 'down' : 'up') + '" style="left:' + left + '%;--s:' + Math.round(rand(14, 30)) +
          'px;--d:' + rand(14, 28).toFixed(1) + 's;--delay:-' + rand(0, 24).toFixed(1) + 's;--sx:' + Math.round(rand(-60, 60)) +
          'px;--r:' + Math.round(rand(-40, 40)) + 'deg;--c:' + (i % 3 === 0 ? 'var(--pink)' : '#fff') + '">' + pick(chars) + '</span>';
      }
    }
    var layer = document.createElement('div');
    layer.className = 'fl-layer';
    layer.innerHTML = html;
    Array.prototype.slice.call(el.floaters.children).forEach(function (old) {
      old.classList.add('out');
      setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 1400);
    });
    el.floaters.appendChild(layer);
  }
  function setMood(name) {
    name = name || 'home';
    if (name === curMood) return;
    curMood = name;
    var m = moodOf(name), c = m.colors || {}, st = document.documentElement.style;
    ['sky1', 'sky2', 'a', 'b', 'c'].forEach(function (k) { if (c[k]) st.setProperty('--m-' + k, c[k]); });
    document.body.setAttribute('data-mood', name);
    SFX.setMood(m.sfx);
    buildFloaters(m);
    if (el.mbMood) { el.mbMood.textContent = '♪ ' + (m.label || ''); replay(el.mbMood, 'swap'); }
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc && c.sky1) tc.setAttribute('content', c.sky1);
  }

  /* ---------- screens ---------- */
  function swap(name) {
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('active', k === name); });
    window.scrollTo(0, 0);
    var f = screens[name].querySelector('[data-focus]');
    if (name === 'chapter') f = view.phase === 'intro' ? el.btnChapterStart : null;
    if (f) focusSoft(f);
  }
  function updateDock() {
    el.btnDockHome.setAttribute('data-on', view.screen === 'start' ? '1' : '0');
    el.btnDockMap.setAttribute('data-on', view.screen === 'map' ? '1' : '0');
  }
  /* a quick heart-iris closes, the screen swaps while it is covered, then it opens */
  function show(name) {
    view.screen = name;
    document.body.setAttribute('data-screen', name);
    updateDock();
    var ch = chapters[view.chapter];
    setMood((name === 'chapter' || name === 'done') && ch ? (ch.mood || 'home') : (name === 'finale' ? 'love' : 'home'));
    if (firstShow || reduced() || instant) { firstShow = false; instant = false; swap(name); return; }
    SFX.play('whoosh');
    wipeTarget = name;
    if (wiping) { if (swapped) swap(name); return; }
    wiping = true;
    swapped = false;
    if (Date.now() - lastPt.t < 1500) {
      el.wipe.style.setProperty('--cx', Math.round(lastPt.x) + 'px');
      el.wipe.style.setProperty('--cy', Math.round(lastPt.y) + 'px');
    } else {
      el.wipe.style.removeProperty('--cx');
      el.wipe.style.removeProperty('--cy');
    }
    el.wipe.className = 'in';
    setTimeout(function () { swap(wipeTarget); swapped = true; el.wipe.className = 'out'; }, 290);
    setTimeout(function () { wiping = false; el.wipe.className = ''; }, 720);
  }

  /* ---------- settings / audio ---------- */
  function applySettings() {
    var reduce = settings.reduceMotion === null
      ? !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      : settings.reduceMotion;
    document.documentElement.classList.toggle('reduce-motion', reduce);
    SFX.setMuted(!settings.sound);
    SFX.setVolume(settings.volume / 100);
    el.setSound.checked = settings.sound;
    el.setVolume.value = settings.volume;
    el.setMusic.checked = settings.music;
    el.setMotion.checked = reduce;
    el.btnMute.classList.toggle('muted', !settings.sound);
    el.btnMute.setAttribute('aria-pressed', String(!settings.sound));
    applyMusic();
  }
  function setupMusic() {
    try {
      music = new Audio(MUSIC_SRC);
      music.loop = true;
      music.preload = 'auto';
      music.volume = 0;
      music.addEventListener('canplaythrough', function () { musicOk = true; applyMusic(); });
      music.addEventListener('error', function () { musicOk = false; });
      music.load();
    } catch (e) { music = null; }
  }
  function fadeMusic(target, ms, then) {
    if (musicFade) clearInterval(musicFade);
    var from = music.volume, t0 = performance.now();
    musicFade = setInterval(function () {
      var p = Math.min(1, (performance.now() - t0) / ms);
      music.volume = Math.max(0, Math.min(1, from + (target - from) * p));
      if (p >= 1) { clearInterval(musicFade); musicFade = null; if (then) then(); }
    }, 40);
  }
  /* music = your mp3 if there is one, otherwise the soft ambient made from the chapter's mood */
  function applyMusic() {
    var on = started && settings.sound && settings.music && !document.hidden;
    el.btnDockMusic.setAttribute('aria-pressed', String(settings.music && settings.sound));
    if (music && musicOk) {
      SFX.ambient(false);
      var vol = Math.min(1, 0.25 * settings.volume / 100);
      if (on) {
        if (music.paused) {
          music.volume = 0;
          var p = music.play();
          if (p && p.catch) p.catch(function () {});
        }
        fadeMusic(vol, 1400);
      } else if (!music.paused) {
        fadeMusic(0, 500, function () { music.pause(); });
      }
    } else {
      SFX.ambient(on);
    }
  }
  function unlockAudio() { SFX.init(); SFX.resume(); }
  function beginExperience() { started = true; unlockAudio(); applyMusic(); }

  function openDrawer() {
    el.drawer.classList.add('open');
    el.drawer.setAttribute('aria-hidden', 'false');
    el.drawerBackdrop.hidden = false;
    el.btnDockSettings.setAttribute('data-on', '1');
    SFX.play('pop');
    focusSoft(el.btnCloseDrawer);
  }
  function closeDrawer() {
    el.drawer.classList.remove('open');
    el.drawer.setAttribute('aria-hidden', 'true');
    el.drawerBackdrop.hidden = true;
    el.btnDockSettings.setAttribute('data-on', '0');
  }
  function isDrawerOpen() { return el.drawer.classList.contains('open'); }

  /* ---------- effects ---------- */
  function burst(x, y, n, chars) {
    if (reduced()) return;
    chars = chars || moodChars();
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span'), a = rand(0, Math.PI * 2), dist = rand(50, 150);
      s.className = 'fx-particle';
      s.textContent = pick(chars);
      s.style.cssText = '--x:' + Math.round(x) + 'px;--y:' + Math.round(y) + 'px;--dx:' + Math.round(Math.cos(a) * dist) +
        'px;--dy:' + Math.round(Math.sin(a) * dist - 40) + 'px;--r:' + Math.round(rand(-90, 90)) + 'deg;--s:' +
        Math.round(rand(14, 28)) + 'px;color:' + (i % 2 ? 'var(--pink)' : 'var(--sky-500)');
      frag.appendChild(s);
      (function (n2) { setTimeout(function () { if (n2.parentNode) n2.parentNode.removeChild(n2); }, 1500); })(s);
    }
    el.fx.appendChild(frag);
  }
  function sceneBurst(n, chars) {
    var sc = $('.scene-chapter');
    if (!sc) return;
    var r = sc.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.4, n, chars);
  }
  function rain(n) {
    if (reduced()) return;
    var chars = moodChars();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'fx-fall';
      s.textContent = pick(chars);
      s.style.cssText = '--x:' + Math.round(rand(0, 100)) + '%;--s:' + Math.round(rand(16, 34)) + 'px;--d:' + rand(4, 8).toFixed(1) +
        's;--delay:' + rand(0, 4).toFixed(1) + 's;--c:' + (i % 2 ? 'var(--pink)' : '#fff');
      s.addEventListener('animationend', function (e) { if (e.target.parentNode) e.target.parentNode.removeChild(e.target); });
      el.fx.appendChild(s);
    }
  }
  function countUp(node, to, ms) {
    if (reduced() || to === 0) { node.textContent = to; return; }
    var t0 = performance.now();
    node.textContent = '0';
    (function frame(t) {
      var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      node.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }
  function sceneHTML() {
    return '<img class="scene-bg" src="assets/bnhs.jpg" alt=""><div class="scene-tint"></div>' +
      '<span class="sparkle s1">✦</span><span class="sparkle s2">✦</span><span class="sparkle s3">✧</span>' +
      '<img class="sprite hilary" src="assets/hilary.png" alt="Hilary"><span class="mid-heart">♥</span>' +
      '<img class="sprite lino" src="assets/lino.png" alt="Lino">';
  }
  function react() {
    var sc = $('.scene-chapter');
    if (!sc || reduced()) return;
    sc.classList.remove('hop');
    void sc.offsetWidth;
    sc.classList.add('hop');
    setTimeout(function () { sc.classList.remove('hop'); }, 540);
  }
  function droop() {
    var sc = $('.scene-chapter');
    if (!sc || reduced()) return;
    sc.classList.remove('droop');
    void sc.offsetWidth;
    sc.classList.add('droop');
    setTimeout(function () { sc.classList.remove('droop'); }, 1600);
  }
  function detectFx(text) {
    for (var i = 0; i < FX_WORDS.length; i++) if (FX_WORDS[i].re.test(text)) return FX_WORDS[i].fx;
    return '';
  }
  function setFigure(box, src) {
    box.innerHTML = '';
    box.hidden = true;
    if (!src) return;
    var im = new Image();
    im.alt = '';
    im.onload = function () { box.hidden = false; };
    im.onerror = function () { box.hidden = true; };
    im.src = src;
    box.appendChild(im);
  }
  /* the chapter title, letter by letter */
  function splitTitle(node, text) {
    var k = 0;
    node.setAttribute('aria-label', text);
    node.innerHTML = text.split(' ').map(function (w) {
      return '<span class="tw" aria-hidden="true">' + w.split('').map(function (c) {
        return '<span class="tl" style="--i:' + (k++) + '">' + esc(c) + '</span>';
      }).join('') + '</span>';
    }).join(' ');
  }

  /* ---------- rewind: the restart effect ---------- */
  function rewind(o, then) {
    if (rewinding) return;
    if (reduced()) { then(); return; }
    rewinding = true;
    closeDrawer();
    var h = '', i;
    for (i = 0; i < 24; i++) {
      h += '<span style="left:' + Math.round(rand(2, 98)) + '%;--d:' + rand(0.9, 1.8).toFixed(2) + 's;--delay:-' + rand(0, 1.8).toFixed(2) +
        's;font-size:' + Math.round(rand(16, 38)) + 'px">' + pick(['♥', '♡', '✦']) + '</span>';
    }
    el.rwHearts.innerHTML = h;
    el.rwCap.textContent = o.label;
    el.rwNum.textContent = pad2(o.from);
    el.rwBar.style.width = '100%';
    el.rwFlash.className = 'rw-flash';
    el.rewind.hidden = false;
    el.rewind.className = 'in';
    SFX.play('rewind');
    var v = o.from, step = Math.max(28, o.ms / Math.max(1, o.from));
    function tick() {
      el.rwNum.textContent = pad2(v);
      replay(el.rwNum, 'pulse');
      el.rwBar.style.width = (v / o.from * 100) + '%';
      SFX.play('tick', o.from - v);
      if (v <= 1) { setTimeout(end, step + 60); return; }
      v--;
      setTimeout(tick, step);
    }
    function end() {
      el.rwCap.textContent = o.end || '♥';
      el.rwNum.textContent = '♥';
      replay(el.rwNum, 'pulse');
      replay(el.rwFlash, 'go');
      SFX.play('start');
      setTimeout(function () {
        instant = true;
        then();
        instant = false;
        el.rewind.className = 'out';
        setTimeout(function () { el.rewind.hidden = true; el.rewind.className = ''; rewinding = false; }, 620);
      }, 640);
    }
    setTimeout(tick, 400);
  }

  /* ---------- chapter list (map) ---------- */
  function readCount() { return Object.keys(state.results).length; }
  function doneRun() { var c = 0; while (c < N && state.results[c]) c++; return c; }
  function pathFor(pts, to) {
    var d = 'M' + pts[0].x.toFixed(2) + ' ' + pts[0].y;
    for (var i = 1; i <= to; i++) {
      var a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
      d += ' C' + a.x.toFixed(2) + ' ' + my + ' ' + b.x.toFixed(2) + ' ' + my + ' ' + b.x.toFixed(2) + ' ' + b.y;
    }
    return d;
  }
  function renderMap() {
    var H = N * STEP + PAD * 2, pts = [], i, html = '';
    el.mapWrap.style.height = H + 'px';
    el.mapSvg.setAttribute('viewBox', '0 0 100 ' + H);
    for (i = 0; i < N; i++) pts.push({ x: 50 + 30 * Math.sin(i * 0.95 + 0.3), y: PAD + i * STEP });
    el.mapBase.setAttribute('d', pathFor(pts, N - 1));
    var dr = Math.min(doneRun(), N - 1);
    el.mapDone.setAttribute('d', dr > 0 ? pathFor(pts, dr) : '');

    for (i = 0; i < N; i++) {
      var ch = chapters[i], read = !!state.results[i];
      var open = DEV || i === 0 || !!state.results[i - 1];
      var cls = read ? 'cleared' : (open ? 'available' : 'locked');
      var resumable = !!state.progress[i] && state.progress[i].line > 0;
      var sub = resumable ? 'in progress' : (open ? (moodOf(ch.mood).label || '') : '');
      var label = 'Chapter ' + (i + 1) + ': ' + (open ? ch.title : 'locked') + (read ? ', read' : '');
      html += '<div class="node-wrap ' + cls + '" style="left:' + pts[i].x.toFixed(2) + '%;top:' + pts[i].y + 'px;--i:' + i + '">' +
        '<span class="node-ring"></span>' +
        '<button type="button" class="node ' + cls + '" data-i="' + i + '" aria-label="' + esc(label) + '">' +
        (cls === 'locked' ? ICON_LOCK : '<span>' + pad2(i + 1) + '</span>') + '</button>' +
        (read ? '<span class="badge">♥</span>' : '') +
        '<span class="node-label">' + esc(open ? ch.title : '???') + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span></div>';
    }
    el.mapNodes.innerHTML = html;
    el.mapCleared.textContent = readCount() + ' / ' + N;
    el.btnFinale.hidden = readCount() < N;
    el.btnMapPlay.hidden = readCount() >= N;
  }
  function focusMapNode() {
    var t = null, i;
    if (state.last !== null && state.progress[state.last]) t = state.last;
    if (t === null) { for (i = 0; i < N; i++) { if (!state.results[i]) { t = i; break; } } }
    if (t === null) t = N - 1;
    var b = el.mapNodes.querySelector('.node[data-i="' + t + '"]');
    if (b) setTimeout(function () {
      try { b.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
    }, 350);
  }
  function goMap() { renderMap(); show('map'); focusMapNode(); }

  /* ---------- reading a chapter ---------- */
  function leaveChapter() {
    clearTimer();
    view.finishTyping = null;
    view.phase = 'idle';
  }
  function updateHud(revealed) {
    var ch = chapters[view.chapter];
    el.hudChapter.textContent = 'CHAPTER ' + pad2(view.chapter + 1) + ' / ' + pad2(N);
    el.hudDate.textContent = ch.dateLabel || '';
    el.hudBar.style.width = (revealed / ch.lines.length * 100) + '%';
  }
  /* older sentences fade, then fold away, so the page always shows the last few */
  function tagLines() {
    var all = $$('.line', el.pageLines);
    all.forEach(function (n, k) {
      var back = all.length - k;   /* 1 = the sentence just before the new one */
      n.classList.remove('new');
      n.classList.add('past');
      n.classList.toggle('far', back === 2);
      n.classList.toggle('gone', back >= 3);
    });
  }
  function openChapter(idx) {
    leaveChapter();
    view.chapter = idx;
    var ch = chapters[idx], p = state.progress[idx];
    el.chapterWin.setAttribute('data-title', 'Chapter ' + pad2(idx + 1) + ' of ' + pad2(N) + ' · ' + ch.title);
    if (p && p.line >= ch.lines.length) { finishChapter(); return; }
    view.line = p ? p.line : 0;
    show('chapter');
    if (p && p.line > 0) {
      el.pageTitle.textContent = ch.title;
      el.pageLines.innerHTML = ch.lines.slice(0, view.line).map(function (t) {
        return '<p class="line past">' + esc(t) + '</p>';
      }).join('');
      el.pageCard.hidden = true;           /* so it animates in once */
      el.introCard.hidden = true;
      startLine();
    } else {
      showIntro();
    }
  }
  function showIntro() {
    var ch = chapters[view.chapter];
    view.phase = 'intro';
    el.pageCard.hidden = true;
    el.introTag.textContent = 'CHAPTER ' + pad2(view.chapter + 1);
    splitTitle(el.introTitle, ch.title);
    el.introNum.textContent = pad2(view.chapter + 1);
    el.introMood.textContent = '♪ ' + (moodOf(ch.mood).label || '');
    el.introMood.hidden = !moodOf(ch.mood).label;
    el.introDate.textContent = ch.dateLabel || '';
    setFigure(el.introFig, ch.image);
    el.introCard.hidden = false;
    replay(el.introCard, 'enter');
    updateHud(0);
    focusSoft(el.btnChapterStart);
  }
  function beginChapter() {
    if (view.phase !== 'intro') return;
    SFX.play('levelStart');
    sceneBurst(10, moodChars());
    el.introCard.hidden = true;
    el.pageTitle.textContent = chapters[view.chapter].title;
    el.pageLines.innerHTML = '';
    view.line = 0;
    startLine();
  }
  function startLine() {
    var ch = chapters[view.chapter], total = ch.lines.length;
    if (view.line >= total) { finishChapter(); return; }
    view.phase = 'typing';
    el.introCard.hidden = true;
    if (el.pageCard.hidden) { el.pageCard.hidden = false; replay(el.pageCard, 'enter'); }
    el.pageCard.classList.add('typing');
    el.skipHint.classList.remove('off');
    el.nextRow.hidden = true;
    tagLines();
    var p = document.createElement('p');
    p.className = 'line new';
    el.pageLines.appendChild(p);
    state.progress[view.chapter] = { line: view.line };
    state.last = view.chapter;
    saveState();
    updateHud(view.line);
    scrollSoft(p);
    typeText(p, ch.lines[view.line], onTyped);
  }
  /* letter by letter, a little slower after commas and full stops; the speed follows the mood */
  function typeText(node, text, done) {
    var i = 0, finished = false, speed = moodOf(curMood).speed || 24;
    clearTimer();
    function finish() {
      if (finished) return;
      finished = true;
      clearTimer();
      view.finishTyping = null;
      node.textContent = text;
      node.classList.remove('caret');
      done();
    }
    if (reduced()) { finish(); return; }
    node.textContent = '';
    node.classList.add('caret');
    view.finishTyping = finish;
    (function step() {
      if (finished) return;
      var c = text.charAt(i), s = document.createElement('span');
      i++;
      s.className = 'ch';
      s.textContent = c;
      node.appendChild(s);
      if (i % 3 === 0) SFX.play('type');
      if (i >= text.length) { finish(); return; }
      var d = speed;
      if ('.!?'.indexOf(c) !== -1) d += 170;
      else if (',;:'.indexOf(c) !== -1) d += 80;
      view.timer = setTimeout(step, d);
    })();
  }
  function onTyped() {
    var ch = chapters[view.chapter], total = ch.lines.length, fx = detectFx(ch.lines[view.line]);
    view.phase = 'reading';
    el.pageCard.classList.remove('typing');
    el.skipHint.classList.add('off');
    el.btnNext.textContent = view.line + 1 >= total ? 'Finish chapter ♥' : 'Continue';
    el.nextRow.hidden = false;
    updateHud(view.line + 1);
    if (fx === 'sad') {
      droop();
      SFX.play('sigh');
    } else {
      react();
      SFX.play('lineEnd');
      if (fx === 'love') {
        sceneBurst(10, ['♥', '♡', '♥']);
        SFX.play('beat');
        setTimeout(function () { SFX.play('sparkle'); }, 260);
      } else if (fx === 'cheer') {
        sceneBurst(9, ['✦', '✧', '★']);
        SFX.play('sparkle');
      }
    }
    focusSoft(el.btnNext);
    scrollSoft(el.nextRow);
  }
  function next() {
    if (view.phase !== 'reading') return;
    SFX.play('turn');
    view.line++;
    if (view.line >= chapters[view.chapter].lines.length) { view.phase = 'done'; finishChapter(); }
    else startLine();
  }

  /* ---------- end of a chapter ---------- */
  function finishChapter() {
    var idx = view.chapter;
    state.results[idx] = true;
    delete state.progress[idx];
    state.last = idx;
    saveState();
    leaveChapter();
    showDone(idx);
  }
  function showDone(idx) {
    var ch = chapters[idx];
    var closings = (typeof CLOSINGS !== 'undefined' && CLOSINGS && CLOSINGS.length) ? CLOSINGS : ['One more chapter of us ♥'];
    view.chapter = idx;
    show('done');
    el.doneEyebrow.textContent = 'CHAPTER ' + pad2(idx + 1) + ' OF ' + pad2(N);
    el.doneTitle.textContent = ch.title;
    el.doneMsg.textContent = ch.closing || closings[idx % closings.length];
    el.btnDoneNext.textContent = idx + 1 < N ? 'Next chapter' : 'Read the letter ♥';
    setTimeout(function () { SFX.play('levelClear'); }, 420);
    setTimeout(function () { burst(window.innerWidth / 2, window.innerHeight / 2.4, 18); rain(10); }, 560);
  }

  /* ---------- the end ---------- */
  function showFinale() {
    var i;
    show('finale');
    el.finMsg.textContent = 'Every chapter, every month, every little moment. I would choose all of it again, with you.';
    var hearts = '';
    for (i = 0; i < N; i++) hearts += '<span class="hh" style="--i:' + i + '" title="' + esc('Chapter ' + (i + 1) + ': ' + chapters[i].title) + '">♥</span>';
    el.finHearts.innerHTML = hearts;
    var S = (typeof SITE !== 'undefined' && SITE) || {};
    var paras = String(S.loveLetter || '').split(/\n\s*\n/);
    el.finLetter.innerHTML = paras.map(function (ptxt, k) {
      return '<p style="--i:' + k + '">' + esc(ptxt.trim()).replace(/\n/g, '<br>') + '</p>';
    }).join('');
    el.finSign.textContent = S.sign || '';
    el.finNum.textContent = '0';
    setTimeout(function () { countUp(el.finNum, N, 1800); }, 150);
    setTimeout(function () { SFX.play('beat'); }, 250);
    setTimeout(function () { SFX.play('perfect'); }, 600);
    setTimeout(function () {
      burst(window.innerWidth / 2, window.innerHeight / 3, 40);
      rain(30);
    }, 900);
  }

  /* ---------- start over (with the rewind effect) ---------- */
  function armConfirm(btn, action) {
    if (btn.dataset.armed) {
      btn.textContent = btn.dataset.orig;
      delete btn.dataset.armed;
      action();
      return;
    }
    btn.dataset.armed = '1';
    btn.dataset.orig = btn.textContent;
    btn.textContent = 'Tap again to confirm';
    setTimeout(function () {
      if (btn.dataset.armed) { btn.textContent = btn.dataset.orig; delete btn.dataset.armed; }
    }, 4000);
  }
  function doReset() {
    leaveChapter();
    state = { results: {}, progress: {}, last: null, auth: false, intro: false, name: '' };
    saveState();
    updateStart();
    closeDrawer();
    show('start');
  }
  function restartAll() {
    rewind({ label: 'Rewinding our story', from: N || 16, ms: 1500, end: 'Once upon a time ♥' }, doReset);
  }
  function updateStart() {
    var has = state.auth || readCount() > 0 || Object.keys(state.progress).length > 0;
    el.btnStart.textContent = has ? 'Continue' : 'Open our story';
  }

  /* ---------- flow: title -> login -> introductions -> chapters -> end ---------- */
  function nextChapter() {
    var i;
    if (state.last !== null && state.progress[state.last]) return state.last;
    for (i = 0; i < N; i++) if (!state.results[i]) return i;
    return null;
  }
  function route() {
    if (!(state.auth || DEV)) { openLogin(); return; }
    if (!(state.intro || DEV) && typeof INTRO !== 'undefined' && INTRO.length) { startIntro(); return; }
    var t = nextChapter();
    if (t === null) showFinale(); else openChapter(t);
  }
  function loginConfig() { return (typeof SITE !== 'undefined' && SITE && SITE.login) || null; }
  function openLogin() {
    var cfg = loginConfig();
    if (!cfg) { state.auth = true; saveState(); route(); return; }
    el.loginUser.value = ''; el.loginPass.value = '';
    el.loginUser.classList.remove('err'); el.loginPass.classList.remove('err');
    el.loginMsg.textContent = '';
    el.loginMsg.style.color = '';
    el.loginHint.textContent = '';
    el.loginHint.hidden = true;
    failCount = 0;
    show('login');
  }
  function loginFail(msg, field, hint) {
    var cfg = loginConfig() || {}, card = $('.login-card');
    failCount++;
    el.loginMsg.style.color = '';
    el.loginMsg.textContent = msg;
    field.classList.add('err');
    if (hint && cfg.hint) { el.loginHint.textContent = cfg.hint; el.loginHint.hidden = false; }
    SFX.play('wrong');
    replay(card, 'shake');
    focusSoft(field);
  }
  /* mode 'any' (default): any name and any password opens the story.
     mode 'strict': the name and password must match data.js. */
  function submitLogin(e) {
    e.preventDefault();
    var cfg = loginConfig() || {}, card = $('.login-card');
    var name = el.loginUser.value.trim().slice(0, 28), pass = el.loginPass.value;
    if (!name) { loginFail('Type your name first \u{1F499}', el.loginUser, false); return; }
    if (!pass.length) { loginFail('Now a password, any one you like \u{1F499}', el.loginPass, false); return; }
    if (cfg.mode === 'strict') {
      var users = (cfg.usernames || []).map(function (x) { return String(x).toLowerCase(); });
      var ok = users.indexOf(name.toLowerCase()) !== -1 && pass.trim().toLowerCase() === String(cfg.password).toLowerCase();
      if (!ok) { loginFail('Hmm, that doesn’t look right. Try again \u{1F499}', el.loginPass, true); return; }
    }
    state.name = name;
    state.auth = true;
    saveState();
    el.loginMsg.style.color = 'var(--ok-dark)';
    el.loginMsg.textContent = String(cfg.welcome || 'Welcome, {name}!').replace('{name}', name);
    el.btnLogin.disabled = true;
    SFX.play('correct');
    replay(card, 'ok');
    var r = card.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 90, 16, ['♥', '♡', '✦']);
    setTimeout(function () { el.btnLogin.disabled = false; route(); }, reduced() ? 0 : 750);
  }

  /* ---------- introductions ---------- */
  function introPane(c) {
    if (c.type === 'char') {
      return '<div class="pane char"><div class="char-pic"><img class="scene-bg" src="assets/bnhs.jpg" alt=""><div class="scene-tint"></div>' +
        '<img class="sprite" src="assets/' + (c.who === 'lino' ? 'lino' : 'hilary') + '.png" alt="' + esc(c.name) + '"></div>' +
        '<div><span class="tag">' + esc(c.tag || '') + '</span><h2 class="char-name">' + esc(c.name) + '</h2><p class="char-role">' + esc(c.role || '') + '</p>' +
        '<ul class="facts">' + (c.facts || []).map(function (f, i) { return '<li style="--i:' + i + '">' + esc(f) + '</li>'; }).join('') + '</ul></div></div>';
    }
    if (c.type === 'notes') {
      return '<div class="pane"><span class="tag">' + esc(c.tag || '') + '</span><h2 class="h2">' + esc(c.title || '') + '</h2>' +
        '<ul class="rules">' + (c.notes || []).map(function (r, i) { return '<li style="--i:' + i + '">' + esc(r) + '</li>'; }).join('') + '</ul></div>';
    }
    return '<div class="pane"><div class="scene scene-sm">' + sceneHTML() + '</div><span class="tag">' + esc(c.tag || '') + '</span>' +
      '<h2 class="h2">' + esc(c.title || '') + '</h2><p class="intro-text">' + esc(c.text || '') + '</p></div>';
  }
  function renderIntro() {
    var c = INTRO[introIdx], dots = '';
    el.introStage.innerHTML = introPane(c);
    for (var i = 0; i < INTRO.length; i++) dots += '<i class="' + (i === introIdx ? 'on' : '') + '"></i>';
    el.introDots.innerHTML = dots;
    el.btnIntroNext.textContent = introIdx === INTRO.length - 1 ? 'Let’s begin' : 'Next';
    el.btnIntroSkip.hidden = introIdx === INTRO.length - 1;
  }
  function startIntro() { introIdx = 0; renderIntro(); show('intro'); }
  function introNext() {
    if (introIdx < INTRO.length - 1) { introIdx++; renderIntro(); SFX.play('turn'); return; }
    finishIntro();
  }
  function finishIntro() {
    state.intro = true;
    saveState();
    SFX.play('levelStart');
    route();
  }

  /* ---------- init ---------- */
  function init() {
    ['screen-start', 'screen-login', 'screen-intro', 'screen-map', 'screen-chapter', 'screen-done', 'screen-finale'].forEach(function (id) {
      screens[id.replace('screen-', '')] = document.getElementById(id);
    });
    [
      'startTitle', 'startEyebrow', 'startSub', 'btnStart',
      'mapCleared', 'mapWrap', 'mapSvg', 'mapBase', 'mapDone', 'mapNodes', 'btnFinale',
      'btnBack', 'hudChapter', 'hudBar', 'hudDate', 'chapterWin',
      'introCard', 'introNum', 'introTag', 'introTitle', 'introMood', 'introDate', 'introFig', 'btnChapterStart',
      'pageCard', 'pageTitle', 'pageLines', 'skipHint', 'nextRow', 'btnNext',
      'doneEyebrow', 'doneTitle', 'doneMsg', 'btnDoneNext', 'btnDoneReplay', 'btnDoneMap',
      'finNum', 'finMsg', 'finHearts', 'finLetter', 'finSign', 'btnPlayAgain', 'btnReset',
      'btnMute', 'btnSettings', 'drawer', 'drawerBackdrop', 'setSound', 'setVolume', 'setMusic', 'setMotion', 'rowMusic',
      'btnResetAll', 'btnCloseDrawer', 'errorBox', 'devBadge', 'fx', 'floaters', 'wipe',
      'rewind', 'rwHearts', 'rwCap', 'rwNum', 'rwBar', 'rwFlash', 'mbMood',
      'loginForm', 'loginUser', 'loginPass', 'btnShowPass', 'loginMsg', 'loginHint', 'btnLogin', 'introStage', 'introDots', 'btnIntroNext', 'btnIntroSkip',
      'btnMapPlay', 'btnDrawerMap', 'btnLogout',
      'bg', 'mbClock', 'btnDockHome', 'btnDockMap', 'btnDockMusic', 'btnDockSettings'
    ].forEach(function (id) { el[id] = document.getElementById(id); });

    $$('[data-scene]').forEach(function (n) { n.innerHTML = sceneHTML(); });
    el.devBadge.hidden = !DEV;
    if (window.CSS && typeof CSS.registerProperty === 'function') document.documentElement.classList.add('iris');
    loadSettings();
    loadState();
    setupMusic();
    applySettings();
    setMood('home');

    var errs = validate();
    if (errs.length) {
      showError(errs);
      el.btnStart.disabled = true;
    } else {
      chapters = CHAPTERS;
      N = chapters.length;
      if (N !== 16) console.warn('[16 Months] You have ' + N + ' chapters (expected 16). The story still works.');
      var S = (typeof SITE !== 'undefined' && SITE) || {};
      if (Array.isArray(S.titleLines) && S.titleLines.length) {
        el.startTitle.innerHTML = S.titleLines.map(esc).join('<br>');
        document.title = S.titleLines.join(' ');
      }
      if (S.subtitle) el.startSub.textContent = S.subtitle;
      if (S.herName && S.myName) el.startEyebrow.innerHTML = esc(S.herName).toUpperCase() + ' <span class="heart">&#9829;</span> ' + esc(S.myName).toUpperCase();
      updateStart();
    }

    /* unlock audio on the very first touch/key */
    document.addEventListener('pointerdown', unlockAudio, { once: true });
    document.addEventListener('keydown', unlockAudio, { once: true });
    /* remember where the last tap was, so the transition closes around it */
    document.addEventListener('pointerdown', function (e) { lastPt = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);

    /* global UI sounds + a tiny sparkle on the big buttons */
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.btn,.icon-btn,.node,.dock-item');
      if (t && !t.disabled && !t.classList.contains('locked')) SFX.play('click');
      var b = e.target.closest && e.target.closest('.btn');
      if (b && !b.disabled && !b.classList.contains('ghost') && !b.classList.contains('small') && e.clientX) burst(e.clientX, e.clientY, 6);
    });
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var t = e.target.closest && e.target.closest('.btn,.node,.icon-btn,.dock-item');
      if (t === lastHover) return;
      lastHover = t;
      if (t && !t.disabled && !t.classList.contains('locked')) SFX.play('hover');
    });

    /* start screen */
    el.btnStart.addEventListener('click', function () { beginExperience(); SFX.play('start'); route(); });

    /* login + introductions */
    el.loginForm.addEventListener('submit', submitLogin);
    [el.loginUser, el.loginPass].forEach(function (inp) {
      inp.addEventListener('input', function () {
        inp.classList.remove('err');
        if (el.loginMsg.textContent) el.loginMsg.textContent = '';
        SFX.play('type');
      });
    });
    el.btnShowPass.addEventListener('click', function () {
      var sh = el.loginPass.type === 'password';
      el.loginPass.type = sh ? 'text' : 'password';
      el.btnShowPass.setAttribute('aria-pressed', String(sh));
    });
    el.btnIntroNext.addEventListener('click', introNext);
    el.btnIntroSkip.addEventListener('click', finishIntro);

    /* chapter list */
    el.mapNodes.addEventListener('click', function (e) {
      var b = e.target.closest('.node');
      if (!b) return;
      if (b.classList.contains('locked')) { SFX.play('locked'); replay(b, 'shake'); return; }
      openChapter(+b.getAttribute('data-i'));
    });
    el.btnFinale.addEventListener('click', showFinale);
    el.btnMapPlay.addEventListener('click', route);

    /* reading */
    el.btnBack.addEventListener('click', function () { leaveChapter(); goMap(); });
    el.btnChapterStart.addEventListener('click', beginChapter);
    el.pageCard.addEventListener('click', function () { if (view.phase === 'typing' && view.finishTyping) view.finishTyping(); });
    el.btnNext.addEventListener('click', next);

    /* end of chapter + finale */
    el.btnDoneNext.addEventListener('click', function () { if (view.chapter + 1 < N) openChapter(view.chapter + 1); else showFinale(); });
    el.btnDoneReplay.addEventListener('click', function () {
      var idx = view.chapter;
      rewind({ label: 'Reading it again', from: chapters[idx].lines.length, ms: 850, end: '♥' }, function () {
        delete state.progress[idx];
        saveState();
        openChapter(idx);
      });
    });
    el.btnDoneMap.addEventListener('click', goMap);
    el.btnPlayAgain.addEventListener('click', goMap);
    el.btnReset.addEventListener('click', function () { armConfirm(el.btnReset, restartAll); });
    el.btnResetAll.addEventListener('click', function () { armConfirm(el.btnResetAll, restartAll); });
    el.btnDrawerMap.addEventListener('click', function () { closeDrawer(); if (state.auth || DEV) { leaveChapter(); goMap(); } });
    el.btnLogout.addEventListener('click', function () { leaveChapter(); state.auth = false; saveState(); closeDrawer(); updateStart(); show('start'); });

    /* settings */
    el.btnSettings.addEventListener('click', openDrawer);
    el.btnCloseDrawer.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);
    el.btnMute.addEventListener('click', function () { settings.sound = !settings.sound; saveSettings(); applySettings(); });
    el.setSound.addEventListener('change', function () { settings.sound = el.setSound.checked; saveSettings(); applySettings(); });
    el.setVolume.addEventListener('input', function () { settings.volume = +el.setVolume.value; saveSettings(); applySettings(); });
    el.setVolume.addEventListener('change', function () { SFX.play('correct'); });
    el.setMusic.addEventListener('change', function () { settings.music = el.setMusic.checked; saveSettings(); applySettings(); });
    el.setMotion.addEventListener('change', function () { settings.reduceMotion = el.setMotion.checked; saveSettings(); applySettings(); });

    /* keyboard: Enter/Space skip the typing or turn the page, Esc closes settings */
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || rewinding) return;
      if (isDrawerOpen()) { if (e.key === 'Escape') closeDrawer(); return; }
      if (view.screen !== 'chapter') return;
      var k = e.key;
      if (k === 'Enter' || k === ' ') {
        var ae = document.activeElement;
        if (ae && ae.tagName === 'BUTTON' && !ae.disabled) return; /* a focused button handles it natively */
        if (view.phase === 'typing' && view.finishTyping) { e.preventDefault(); view.finishTyping(); }
        else if (view.phase === 'reading') { e.preventDefault(); next(); }
        else if (view.phase === 'intro') { e.preventDefault(); beginChapter(); }
      }
    });

    /* dock */
    el.btnDockHome.addEventListener('click', function () {
      if (view.screen === 'start') return;
      leaveChapter(); closeDrawer(); updateStart(); show('start');
    });
    el.btnDockMap.addEventListener('click', function () {
      closeDrawer();
      if (state.auth || DEV) { leaveChapter(); goMap(); }
      else { SFX.play('locked'); replay(el.btnDockMap, 'shake'); }
    });
    el.btnDockSettings.addEventListener('click', function () { if (isDrawerOpen()) closeDrawer(); else openDrawer(); });
    el.btnDockMusic.addEventListener('click', function () {
      if (settings.music && settings.sound) settings.music = false;
      else { settings.music = true; settings.sound = true; }
      saveSettings(); applySettings(); SFX.play('pop');
    });
    document.addEventListener('visibilitychange', applyMusic);

    /* menu-bar clock */
    function tickClock() {
      try {
        el.mbClock.textContent = new Date().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).replace(/,/g, '');
      } catch (e) {}
    }
    tickClock();
    setInterval(tickClock, 15000);

    /* button ripple */
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.btn');
      if (!b || b.disabled || reduced()) return;
      var r = b.getBoundingClientRect(), sz = Math.max(r.width, r.height), sp = document.createElement('span');
      sp.className = 'ripple';
      sp.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;left:' + Math.round(e.clientX - r.left - sz / 2) + 'px;top:' + Math.round(e.clientY - r.top - sz / 2) + 'px';
      b.appendChild(sp);
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 700);
    });

    /* gentle wallpaper parallax + a trail of tiny sparkles (mouse only) */
    var raf = 0, px = 0, py = 0;
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || reduced()) return;
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      if (!raf) {
        raf = requestAnimationFrame(function () {
          raf = 0;
          el.bg.style.setProperty('--px', px.toFixed(3));
          el.bg.style.setProperty('--py', py.toFixed(3));
        });
      }
      var now = performance.now();
      if (now - lastTrail < 60 || el.fx.childElementCount > 70) return;
      lastTrail = now;
      var s = document.createElement('span');
      s.className = 'trail';
      s.textContent = pick(moodChars());
      s.style.cssText = '--x:' + Math.round(e.clientX + rand(-6, 6)) + 'px;--y:' + Math.round(e.clientY + rand(-6, 6)) + 'px;--s:' +
        Math.round(rand(10, 18)) + 'px;--c:' + (Math.random() < 0.5 ? 'var(--pink)' : 'var(--sky-400)');
      el.fx.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 900);
    });

    show('start');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
