/* =====================================================================
   js/audio.js  -  soft, glassy, "Apple-like" UI sounds, 100% synthesized
   with the Web Audio API. No audio files, nothing copyrighted.
   Every chapter has a MOOD: the sounds, the typing ticks and a quiet
   generative ambient (soft pad + music-box notes, rain for stormy parts)
   all follow that mood's key and scale.
   ===================================================================== */
(function (global) {
  'use strict';

  var ctx = null, master = null, verbSend = null, noiseBuf = null;
  var muted = false, volume = 0.7, lastPlay = {};

  /* ---------- moods (scale + key) ---------- */
  var SCALES = {
    pent: [0, 2, 4, 7, 9],
    minor: [0, 3, 5, 7, 10],
    sus: [0, 2, 5, 7, 9],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    major: [0, 2, 4, 5, 7, 9, 11]
  };
  var mood = { root: 72, scale: SCALES.pent, prog: [0, 3, 4, 2], tempo: 1, rain: false, bright: 1 };
  var amb = { on: false, timer: null, step: 0, bed: null, bedG: null };

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  /* i-th note of the current scale (i can be negative or go past an octave) */
  function nf(i, base) {
    var n = mood.scale.length, o = Math.floor(i / n), k = ((i % n) + n) % n;
    return mtof((base == null ? mood.root : base) + mood.scale[k] + 12 * o);
  }
  function setMood(c) {
    c = c || {};
    mood = {
      root: c.root || 72,
      scale: SCALES[c.scale] || SCALES.pent,
      prog: (c.prog && c.prog.length) ? c.prog : [0, 3, 4, 2],
      tempo: c.tempo || 1,
      rain: !!c.rain,
      bright: c.bright || 1
    };
    if (amb.on) { setBed(); nudge(); }
  }

  /* generated room reverb (decaying stereo noise) */
  function makeImpulse(sec, decay) {
    var len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function init() {
    if (ctx) return true;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : volume;
      var soften = ctx.createBiquadFilter();       /* rounds off any harsh top end */
      soften.type = 'lowpass';
      soften.frequency.value = 9500;
      var comp = ctx.createDynamicsCompressor();
      master.connect(soften);
      soften.connect(comp);
      comp.connect(ctx.destination);

      var verb = ctx.createConvolver();
      verb.buffer = makeImpulse(2.2, 2.6);
      var wet = ctx.createGain();
      wet.gain.value = 0.55;
      verbSend = ctx.createGain();
      verbSend.connect(verb);
      verb.connect(wet);
      wet.connect(master);

      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var n = noiseBuf.getChannelData(0);
      for (var i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) {
      ctx = null;
      return false;
    }
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
  }
  function applyGain() {
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.03);
  }
  function setMuted(m) { muted = !!m; applyGain(); }
  function setVolume(v) { volume = Math.max(0, Math.min(1, v)); applyGain(); }

  /* connect a node to the master (+ optional lowpass, pan and reverb send) */
  function route(node, o) {
    var end = node;
    if (o.lp) {
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lp;
      end.connect(f);
      end = f;
    }
    if (o.pan && ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.value = o.pan;
      end.connect(p);
      end = p;
    }
    end.connect(master);
    if (o.r) {
      var s = ctx.createGain();
      s.gain.value = o.r;
      end.connect(s);
      s.connect(verbSend);
    }
  }

  /* one smooth note. f (Hz), to (end Hz), d (sec), g (peak), a (attack), at (delay),
     type, lp (lowpass Hz), r (reverb 0..1), pan (-1..1) */
  function tone(o) {
    var t0 = ctx.currentTime + (o.at || 0);
    var d = o.d, a = Math.min(o.a || 0.006, d * 0.6);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.g || 0.08, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    osc.connect(g);
    route(g, o);
    osc.start(t0);
    osc.stop(t0 + d + 0.05);
  }

  /* glass bell: a sine plus a few inharmonic partials that die away faster */
  var PARTS = [[1, 1, 1], [2.01, 0.28, 0.55], [2.76, 0.16, 0.35], [4.07, 0.07, 0.2], [5.4, 0.04, 0.12]];
  function bell(o) {
    PARTS.forEach(function (p) {
      tone({
        f: o.f * p[0], g: (o.g || 0.09) * p[1], d: Math.max(0.08, (o.d || 0.9) * p[2]),
        a: 0.004, at: o.at, r: o.r == null ? 0.5 : o.r, pan: o.pan
      });
    });
  }

  /* soft filtered air: whooshes and taps */
  function noise(o) {
    var t0 = ctx.currentTime + (o.at || 0);
    var d = o.d, a = Math.min(o.a || 0.01, d * 0.6);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = o.type || 'lowpass';
    f.frequency.setValueAtTime(o.f0, t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + d);
    f.Q.value = o.q || 0.7;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.g || 0.05, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(f);
    f.connect(g);
    route(g, o);
    src.start(t0);
    src.stop(t0 + d + 0.05);
  }

  /* ---------- ambient: a quiet pad + music-box notes in the mood's key ---------- */
  function ensureBed() {
    if (amb.bed || !ctx) return;
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    var g = ctx.createGain(); g.gain.value = 0;
    s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(master);
    s.start();
    amb.bed = s;
    amb.bedG = g;
  }
  function setBed() {
    if (!amb.bedG || !ctx) return;
    amb.bedG.gain.setTargetAtTime(amb.on && mood.rain ? 0.024 : 0, ctx.currentTime, 0.8);
  }
  function ambTick() {
    amb.timer = null;
    if (!amb.on || !ctx) return;
    var m = mood, t = 1 / m.tempo, d = m.prog[((amb.step / 4) | 0) % m.prog.length];
    if (amb.step % 4 === 0) {
      [d, d + 2, d + 4].forEach(function (deg, k) {
        tone({ f: nf(deg, m.root - 24), g: 0.016, d: 11 * t + 3, a: 3 * t + 1, lp: 900, r: 0.7, pan: (k - 1) * 0.4 });
      });
    }
    if (Math.random() < 0.85) {
      var pick = [0, 2, 4, 7][(Math.random() * 4) | 0];
      bell({ f: nf(d + pick, m.root > 74 ? m.root - 12 : m.root), g: 0.03 * m.bright, d: 2.4, r: 0.85, pan: Math.random() * 1.2 - 0.6 });
    }
    amb.step++;
    amb.timer = setTimeout(ambTick, (1900 + Math.random() * 1700) * t);
  }
  function nudge() {
    if (amb.timer) clearTimeout(amb.timer);
    amb.step = 0;
    amb.timer = setTimeout(ambTick, 500);
  }
  function ambient(on) {
    if (!ctx) return;
    if (on && !amb.on) { amb.on = true; amb.step = 0; ensureBed(); setBed(); ambTick(); }
    else if (!on && amb.on) {
      amb.on = false;
      if (amb.timer) { clearTimeout(amb.timer); amb.timer = null; }
      setBed();
    }
  }

  var C5 = 523.25, E5 = 659.25, G5 = 783.99, B5 = 987.77, D6 = 1174.7, C6 = 1046.5, E6 = 1318.5, G6 = 1568, B6 = 1975.5;

  var S = {
    /* tiny glass tick */
    hover: function () {
      tone({ f: 2400, to: 2000, d: 0.07, g: 0.018, r: 0.25 });
    },
    /* soft "tock" */
    click: function () {
      tone({ f: 640, to: 430, d: 0.09, g: 0.07, r: 0.15 });
      tone({ f: 1280, d: 0.12, g: 0.018, r: 0.3, at: 0.005 });
      noise({ type: 'lowpass', f0: 1800, d: 0.04, g: 0.03 });
    },
    /* warm rising chime for "Open our story" and the end of a rewind */
    start: function () {
      noise({ f0: 250, f1: 2600, d: 0.7, g: 0.05, a: 0.35 });
      tone({ f: 130.8, d: 1.4, g: 0.05, a: 0.25, r: 0.6 });
      [C5, E5, G5, B5, E6].forEach(function (f, i) {
        bell({ f: f, g: 0.07, d: 1.1, at: 0.08 + i * 0.08, r: 0.65, pan: (i - 2) * 0.2 });
      });
    },
    /* happy two-note glass bell */
    correct: function () {
      bell({ f: E6, g: 0.085, d: 0.95, r: 0.55, pan: -0.15 });
      bell({ f: B6, g: 0.075, d: 1.1, at: 0.1, r: 0.6, pan: 0.15 });
      tone({ f: 2637, g: 0.015, d: 0.5, at: 0.2, r: 0.7 });
    },
    /* gentle, never harsh */
    wrong: function () {
      tone({ f: 392, to: 330, d: 0.42, g: 0.07, lp: 900, r: 0.3 });
      tone({ f: 196, to: 165, d: 0.46, g: 0.05, type: 'triangle', lp: 520, at: 0.03 });
    },
    /* airy swoosh + two soft bells (in the mood's key) */
    levelStart: function () {
      noise({ f0: 250, f1: 3500, d: 0.65, g: 0.06, a: 0.3 });
      tone({ f: nf(0, mood.root - 24), to: nf(0, mood.root - 12), d: 0.6, g: 0.035, a: 0.3, r: 0.5 });
      bell({ f: nf(2), g: 0.06, d: 0.9, at: 0.3, r: 0.6 });
      bell({ f: nf(4), g: 0.06, d: 1.0, at: 0.42, r: 0.65 });
    },
    /* rising bells in the mood's scale */
    levelClear: function () {
      var n = mood.scale.length;
      [0, 1, 2, 3, n].forEach(function (d, i) {
        bell({ f: nf(d, mood.root > 74 ? mood.root - 12 : mood.root), g: 0.075, d: 1.0, at: i * 0.1, r: 0.6, pan: (i - 2) * 0.18 });
      });
      tone({ f: nf(0, mood.root - 12), d: 1.6, g: 0.04, a: 0.3, at: 0.3, r: 0.6 });
      tone({ f: nf(2, mood.root - 12), d: 1.6, g: 0.03, a: 0.3, at: 0.3, r: 0.6 });
    },
    /* the finale: a shower of bells */
    perfect: function () {
      var sc = [C6, E6, G6, B6, 2093, 2637];
      for (var i = 0; i < 14; i++) {
        bell({ f: sc[(Math.random() * sc.length) | 0], g: 0.04, d: 0.8, at: i * 0.075, r: 0.7, pan: Math.random() * 1.6 - 0.8 });
      }
      [C5, E5, G5, C6].forEach(function (f, i) {
        bell({ f: f, g: 0.07, d: 1.6, at: 0.15 + i * 0.03, r: 0.7 });
      });
      noise({ type: 'highpass', f0: 5000, d: 0.9, g: 0.012, a: 0.4, at: 0.2, r: 0.5 });
    },
    /* soft knock for locked chapters */
    locked: function () {
      tone({ f: 150, to: 100, d: 0.14, g: 0.12 });
      noise({ type: 'lowpass', f0: 600, d: 0.08, g: 0.05 });
    },
    /* barely-there typing tick, a random note of the mood's scale */
    type: function () {
      var n = mood.scale.length;
      tone({ f: nf(n + ((Math.random() * n) | 0), mood.root > 74 ? mood.root - 12 : mood.root), d: 0.03, g: 0.008 });
    },
    /* a soft note when a sentence finishes typing */
    lineEnd: function () {
      var n = mood.scale.length;
      bell({ f: nf(n + ((Math.random() * n) | 0), mood.root - 12), g: 0.03 * mood.bright, d: 0.9, r: 0.6, pan: Math.random() * 0.6 - 0.3 });
    },
    /* a quick glitter of high bells */
    sparkle: function () {
      var n = mood.scale.length;
      for (var i = 0; i < 4; i++) {
        bell({ f: nf(n * 2 + ((Math.random() * n) | 0), mood.root > 74 ? mood.root - 12 : mood.root), g: 0.035, d: 0.7, at: i * 0.06, r: 0.7, pan: Math.random() * 1.2 - 0.6 });
      }
    },
    /* a soft, low breath for the sad lines */
    sigh: function () {
      var f = nf(1, mood.root - 24);
      tone({ f: f, to: f * 0.8, d: 1.2, g: 0.05, a: 0.2, type: 'triangle', lp: 700, r: 0.5 });
      noise({ type: 'lowpass', f0: 900, f1: 300, d: 0.9, g: 0.025, a: 0.25 });
    },
    /* a heartbeat: lub-dub */
    beat: function () {
      tone({ f: 80, to: 48, d: 0.22, g: 0.14 });
      tone({ f: 72, to: 44, d: 0.24, g: 0.1, at: 0.17 });
    },
    /* a soft paper swish when turning the page */
    turn: function () {
      noise({ type: 'bandpass', f0: 2200, f1: 900, q: 0.8, d: 0.18, g: 0.022, a: 0.05 });
    },
    /* the counter during a rewind: gets higher with each step */
    tick: function (i) {
      tone({ f: 880 + (i || 0) * 48, d: 0.06, g: 0.04, r: 0.25 });
    },
    /* tape-rewind swoosh */
    rewind: function () {
      noise({ type: 'bandpass', f0: 4200, f1: 420, q: 1.2, d: 1.3, g: 0.06, a: 0.15, r: 0.2 });
      tone({ f: 1500, to: 220, d: 1.2, g: 0.025, a: 0.1, r: 0.3 });
    },
    /* quick screen-to-screen swoosh */
    whoosh: function () {
      noise({ type: 'bandpass', f0: 500, f1: 2600, q: 0.6, d: 0.36, g: 0.05, a: 0.14 });
      tone({ f: 300, to: 700, d: 0.3, g: 0.015, a: 0.12, r: 0.3 });
    },
    /* little bubble for menus and toggles */
    pop: function () {
      tone({ f: 500, to: 900, d: 0.1, g: 0.07, r: 0.3 });
    }
  };

  var GAPS = { hover: 90, type: 30, whoosh: 150, tick: 20, lineEnd: 120, turn: 120 };
  function play(name, arg) {
    if (muted || !ctx || !S[name]) return;
    var now = Date.now(), gap = GAPS[name] || 0;
    if (gap && lastPlay[name] && now - lastPlay[name] < gap) return;
    lastPlay[name] = now;
    resume();
    try { S[name](arg); } catch (e) {}
  }

  global.SFX = {
    init: init,
    resume: resume,
    play: play,
    setMood: setMood,
    ambient: ambient,
    setMuted: setMuted,
    setVolume: setVolume,
    isMuted: function () { return muted; }
  };
})(window);
