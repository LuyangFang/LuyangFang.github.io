/* The floating thermometer beside "About Me" on the homepage.
   A word-level 4-gram language model is fit, in the browser, to the part of the bio wrapped in
   <span class="bio-t"> and resamples it at sampling temperature T: every word is drawn from
   p(w | previous three words)^(1/T), renormalised. Nothing changes until a visitor touches it,
   every page load starts at T = 0, and T = 0 puts the original markup back exactly.
   The first sentence (position and advisor) sits outside the span, so it is never resampled.
   Tap to step through 1, 1.4, 2 and back to 0; drag (right or up is hotter) or use the arrow keys. */
(function () {
  'use strict';
  var head = document.querySelector('.home .home-head');
  var lead = document.querySelector('.home .home-lead');
  var span = lead && lead.querySelector('.bio-t');
  if (!head || !span || !window.Map || !document.createElementNS) return;

  var ORIGINAL = span.innerHTML;
  var TEXT = span.textContent.replace(/\s+/g, ' ').trim();
  if (TEXT.split(' ').length < 8) return;

  // ---------- the model: a 4-gram, Jelinek–Mercer interpolation ----------
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function buildLM(text) {
    var toks = ['<s>', '<s>', '<s>'].concat(text.split(' '), ['</s>']);
    var vocab = Array.from(new Set(toks.slice(3))), V = vocab.length;
    var cnt = [new Map(), new Map(), new Map(), new Map()];
    function add(m, k, w) { var d = m.get(k); if (!d) { d = new Map(); m.set(k, d); } d.set(w, (d.get(w) || 0) + 1); }
    for (var i = 3; i < toks.length; i++) for (var o = 0; o < 4; o++) add(cnt[o], toks.slice(i - o, i).join(' '), toks[i]);
    var LAM = [0.005, 0.015, 0.03, 0.05, 0.90];   // uniform, unigram, bigram, trigram, 4-gram
    function dist(ctx, T, allowEnd) {             // p(w | last 3 words)^(1/T), sorted, normalised
      var p = new Map(vocab.map(function (w) { return [w, LAM[0] / V]; })), carry = 0;
      for (var o = 3; o >= 0; o--) {
        var d = cnt[o].get(ctx.slice(3 - o).join(' ')), lam = LAM[o + 1] + carry;
        if (!d) { carry = lam; continue; }        // unseen context: its weight goes one order down
        carry = 0;
        var tot = 0; d.forEach(function (c) { tot += c; });
        d.forEach(function (c, w) { p.set(w, p.get(w) + lam * c / tot); });
      }
      if (!allowEnd) p.delete('</s>');
      var arr = Array.from(p); arr.sort(function (a, b) { return b[1] - a[1]; });
      if (T < 1e-6) return [[arr[0][0], 1]];
      var z = 0; arr.forEach(function (a) { a[1] = Math.pow(a[1], 1 / T); z += a[1]; });
      arr.forEach(function (a) { a[1] /= z; });
      return arr;
    }
    function sample(T, seed) {                    // common random numbers: the same seed at a new T drifts smoothly
      var r = rng(seed), L = toks.length - 4, out = [], ctx = ['<s>', '<s>', '<s>'];
      for (var i = 0; i < Math.round(L * 1.1); i++) {
        var d = dist(ctx, T, i >= Math.round(L * 0.6)), u = r(), c = 0, pick = d[d.length - 1];
        for (var j = 0; j < d.length; j++) { c += d[j][1]; if (u < c) { pick = d[j]; break; } }
        if (pick[0] === '</s>') return out;
        out.push({ w: pick[0], p: pick[1] }); ctx = [ctx[1], ctx[2], pick[0]];
      }
      out.cut = true;                             // stopped at the length cap, mid-sentence
      return out;
    }
    return { sample: sample };
  }
  var lm = buildLM(TEXT);

  // ---------- the thermometer: a glass pill that floats beside the heading ----------
  var NS = 'http://www.w3.org/2000/svg', MAXT = 2, STEPS = [0, 1, 1.4, 2];
  var COLD = [79, 142, 247], WARM = [245, 165, 36], HOT = [229, 72, 77];
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function heat(t) {                              // blue at 0, amber at 1, red at 2
    var u = Math.min(1, t / MAXT) * 2, a = u < 1 ? COLD : WARM, b = u < 1 ? WARM : HOT, f = u < 1 ? u : u - 1;
    return a.map(function (v, k) { return Math.round(v + (b[k] - v) * f); });
  }
  function mood(t) { return t < 0.6 ? 'cool' : t < 1.15 ? 'warm' : t < 1.65 ? 'hot' : 'melting'; }

  var wrap = document.createElement('span');
  wrap.className = 'bio-knob-wrap';
  var knob = document.createElement('span');
  knob.className = 'bio-knob';
  knob.tabIndex = 0;
  knob.setAttribute('role', 'slider');
  knob.setAttribute('aria-label', 'Sampling temperature for the About paragraph');
  knob.setAttribute('aria-valuemin', '0');
  knob.setAttribute('aria-valuemax', String(MAXT));
  knob.setAttribute('data-tip', 'Turn up the temperature: a 4-gram language model, fit in your browser to this paragraph, rewrites it. Tap to step, drag to adjust.');
  var steam = document.createElement('span');
  steam.className = 'bk-heat';
  steam.setAttribute('aria-hidden', 'true');
  steam.innerHTML = '<i></i><i></i><i></i>';
  var svg = el('svg', { class: 'bk-thermo', viewBox: '0 0 16 30', 'aria-hidden': 'true', focusable: 'false' });
  el('path', { class: 'bk-glass', d: 'M4.5 19.26V5a3.5 3.5 0 0 1 7 0v14.26a5.5 5.5 0 1 1-7 0z' }, svg);
  var merc = el('rect', { class: 'bk-merc', x: 6.5, y: 4, width: 3, height: 18, rx: 1.5 }, svg);
  var bulb = el('circle', { class: 'bk-bulb', cx: 8, cy: 23.5, r: 3.9 }, svg);
  [7, 11, 15].forEach(function (y) { el('line', { class: 'bk-tick', x1: 12.8, x2: 14.6, y1: y, y2: y }, svg); });
  var label = document.createElement('span');
  label.className = 'bk-t';
  label.innerHTML = '<i>T</i><span class="bk-v"></span><span class="bk-w"></span>';
  var value = label.children[1], word = label.children[2];
  knob.appendChild(steam);
  knob.appendChild(svg);
  knob.appendChild(label);
  wrap.appendChild(knob);
  head.appendChild(wrap);

  // ---------- rendering ----------
  var T = 0, seed = 1, hot = false, boingTimer = 0;
  var INKS = ['#5274ad', '#278a86', '#7d5a96'];
  var FONTS = ['Georgia, "Times New Roman", serif', '"Courier New", Courier, monospace'];

  function paint() {
    var c = heat(T), rgb = 'rgb(' + c.join(',') + ')';
    merc.style.transform = 'scaleY(' + (0.14 + 0.86 * T / MAXT).toFixed(3) + ')';
    merc.style.fill = rgb;
    bulb.style.fill = rgb;
    knob.style.setProperty('--glow', c.join(', '));
    value.textContent = T > 0.005 ? ' = ' + T.toFixed(1) : '';
    word.textContent = T > 0.005 ? mood(T) : '';
    knob.classList.toggle('is-hot', T > 0.005);
    knob.classList.toggle('is-steamy', T >= 1.2);
    knob.classList.toggle('is-melting', T >= 1.9);
    knob.setAttribute('aria-valuenow', T.toFixed(2));
    knob.setAttribute('aria-valuetext', T > 0.005 ? 'T = ' + T.toFixed(1) + ', ' + mood(T) : 'T = 0, the original text');
  }
  function boing() {
    knob.classList.remove('is-boing');
    void knob.offsetWidth;
    knob.classList.add('is-boing');
    clearTimeout(boingTimer);
    boingTimer = setTimeout(function () { knob.classList.remove('is-boing'); }, 520);
  }

  function chaos(s, i, c2) {                      // seeded per word, so the text drifts continuously as T changes
    var r = rng(seed * 31 + i * 977 + 7);
    var dy = (r() * 2 - 1) * c2 * 5, rot = (r() * 2 - 1) * c2 * 10, sc = 1 + (r() * 2 - 1) * c2 * 0.12;
    if (c2) s.style.transform = 'translateY(' + dy.toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(2) + ')';
    if (r() < c2 * 0.4) s.style.fontFamily = FONTS[(r() * FONTS.length) | 0];
    if (r() < c2 * 0.3) s.style.fontStyle = 'italic';
    if (r() < c2 * 0.12 && s.textContent.length <= 8) s.style.textTransform = 'uppercase';
    if (r() < c2 * 0.3) s.style.color = INKS[(r() * INKS.length) | 0];
  }

  function render() {
    paint();
    if (T <= 0.005) {
      if (hot) {
        span.innerHTML = ORIGINAL;
        lead.style.minHeight = '';
        lead.classList.remove('is-hot');
        hot = false;
      }
      return;
    }
    if (!hot) {                                   // keep what follows from jumping up when a sample comes out short
      lead.style.minHeight = lead.offsetHeight + 'px';
      lead.classList.add('is-hot');
      hot = true;
    }
    var c = Math.min(1, Math.max(0, (T - 0.7) / 1.3)), c2 = c * c;
    var toks = lm.sample(T, seed), frag = document.createDocumentFragment();
    toks.forEach(function (t, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = t.w + (toks.cut && i === toks.length - 1 ? ' …' : '');
      var a = Math.max(0, (0.55 - t.p) / 0.55) * 0.24;   // the less likely the word, the stronger the tint
      if (a > 0.005) s.style.backgroundColor = 'rgba(82, 116, 173, ' + a.toFixed(3) + ')';
      chaos(s, i, c2);
      frag.appendChild(s);
      if (i < toks.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    span.textContent = '';
    span.appendChild(frag);
    if (c2) {                                     // a tilted word that would poke out of the paragraph's clip box stays upright
      var box = lead.getBoundingClientRect(), lo = box.left + 1, hi = box.right - 1;
      Array.prototype.forEach.call(span.querySelectorAll('.w'), function (w) {
        var r = w.getBoundingClientRect();
        if (r.left < lo || r.right > hi) w.style.transform = w.style.transform.replace(/ rotate\([^)]*\) scale\([^)]*\)/, '');
      });
    }
  }

  function setT(t) {
    t = Math.round(Math.min(MAXT, Math.max(0, t)) * 20) / 20;
    if (t === T) return;
    if (T <= 0.005 && t > 0.005) seed = (Math.random() * 2147483647) | 0;   // a fresh sample each time it is turned up from 0
    T = t;
    render();
  }
  function next() {                               // 0 → 1 → 1.4 → 2 → back to the original
    boing();
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i] > T + 0.01) return setT(STEPS[i]);
    setT(0);
  }

  // tap to step, drag to adjust (right or up is hotter)
  var drag = null;
  knob.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY, t: T, moved: false, id: e.pointerId };
    try { knob.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  knob.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    drag.moved = true;
    setT(drag.t + (dx - dy) / 90);
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var tap = !drag.moved && e.type === 'pointerup';
    drag = null;
    if (tap) next();
  }
  knob.addEventListener('pointerup', end);
  knob.addEventListener('pointercancel', end);
  knob.addEventListener('keydown', function (e) {
    var k = e.key, d = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 0.5, PageDown: -0.5 }[k];
    if (d !== undefined) setT(T + d);
    else if (k === 'Home') setT(0);
    else if (k === 'End') setT(MAXT);
    else if (k === 'Enter' || k === ' ') next();
    else return;
    e.preventDefault();
  });

  render();
})();
