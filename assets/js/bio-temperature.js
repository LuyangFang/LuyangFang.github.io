/* The floating thermometer beside "About Me": sampling temperature T for the whole homepage.
   A word-level 4-gram language model is fit, in the browser, to the homepage's prose: the part of the bio
   wrapped in <span class="bio-t"> and the three research-card blurbs. Turned up, it rewrites those four
   passages, each word drawn from p(w | previous three words)^(1/T), renormalised; T = ∞ is uniform.
   Facts are never rewritten. The bio's first sentences, headings, tags, paper titles, venues, degrees,
   dates and news only move: from the first stop their accents take the mercury's colour and they tilt a little more
   at each stop; they bob from "boiling", glow at "plasma" and reorder at ∞. From "melting" their words also warp,
   from "boiling" they shiver, and at "plasma" they ghost and blur: each word of a fact is wrapped in a <t-w> tag
   while it is that hot, and the original text node is put back after.
   Nothing changes until a visitor touches it, every page load starts at T = 0, and T = 0 puts the
   original markup back exactly.
   Seven stops above 0 (1, 1.25, 1.5, 2, 3, 5, ∞), spaced so each one changes visibly more than the last. Tap the thermometer to step, drag it (right or up is
   hotter) or use the arrow keys. While the page is hot, a scale docks at the bottom of the window: tap
   or drag to any stop there, and 0 puts the text back. */
(function () {
  'use strict';
  var home = document.querySelector('.home');
  var head = home && home.querySelector('.home-head');
  var bio = home && home.querySelector('.home-lead .bio-t');
  if (!head || !bio || !window.Map || !window.Float64Array || !window.requestAnimationFrame || !document.createElementNS) return;

  // ---------- what is rewritten, and what only moves ----------
  var zones = [bio].concat(Array.prototype.slice.call(home.querySelectorAll('.research-card .rc-body > p'))).map(function (el) {
    var hold = el === bio ? bio.parentNode : el;   // the block whose height is held, so what follows never jumps up
    return { el: el, html: el.innerHTML, style: el.getAttribute('style'), hold: hold, holdStyle: hold.getAttribute('style'),
             words: el.textContent.replace(/\s+/g, ' ').trim().split(' ') };
  });
  var movers = Array.prototype.slice.call(home.querySelectorAll(
    '.home-h2, .home-tags > span, .research-card, .home-edu > li, .news-list > li, .home-more, .news-more > summary'));
  var moverStyles = movers.map(function (el) { return el.getAttribute('style'); });
  var homeStyle = home.getAttribute('style');
  var lead = bio.parentNode;
  if (zones.reduce(function (n, z) { return n + z.words.length; }, 0) < 12) return;

  // ---------- the model: a word 4-gram with Jelinek–Mercer interpolation, on integer ids ----------
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var BOS = 0, EOS = 1, vocab = ['<s>', '</s>'], index = new Map();
  function idOf(w) { var k = index.get(w); if (k === undefined) { k = vocab.length; vocab.push(w); index.set(w, k); } return k; }
  zones.forEach(function (z) { z.ids = z.words.map(idOf); });
  var V = vocab.length, cnt = [new Map(), new Map(), new Map(), new Map()];
  zones.forEach(function (z) {
    var seq = [BOS, BOS, BOS].concat(z.ids, [EOS]);
    for (var i = 3; i < seq.length; i++) for (var o = 0; o < 4; o++) {
      var key = seq.slice(i - o, i).join(','), m = cnt[o].get(key);
      if (!m) { m = new Map(); cnt[o].set(key, m); }
      m.set(seq[i], (m.get(seq[i]) || 0) + 1);
    }
  });
  var LAM = [0.01, 0.04, 0.10, 0.20, 0.65];       // uniform, unigram, bigram, trigram, 4-gram
  var P = new Float64Array(V), W = new Float64Array(V);
  function probs(a, b, c) {                       // P[w] = p(w | a b c); an unseen context passes its weight one order down
    var ctx = [a, b, c], carry = 0;
    P.fill(LAM[0] / (V - 1));
    P[BOS] = 0;
    for (var o = 3; o >= 0; o--) {
      var d = cnt[o].get(ctx.slice(3 - o).join(',')), lam = LAM[o + 1] + carry;
      if (!d) { carry = lam; continue; }
      carry = 0;
      var tot = 0;
      d.forEach(function (n) { tot += n; });
      d.forEach(function (n, w) { P[w] += lam * n / tot; });
    }
  }
  function sample(z, invT, sd) {                  // the first word is kept, so each passage stays itself at low T
    var r = rng(sd), L = z.ids.length, out = [{ id: z.ids[0], p: 1 }];
    var a = BOS, b = BOS, c = z.ids[0], cap = Math.max(2, Math.round(L * 1.1)), minEnd = Math.round(L * 0.6);
    for (var i = 1; i < cap; i++) {
      probs(a, b, c);
      if (i < minEnd) P[EOS] = 0;
      var top = 1, k, Z = 0;
      for (k = 2; k < V; k++) if (P[k] > P[top]) top = k;
      for (k = 1; k < V; k++) { W[k] = P[k] > 0 ? Math.pow(P[k], invT) : 0; Z += W[k]; }
      // the likeliest word takes the first slice of [0, Z): with common random numbers, a small change in T changes few words
      var u = r() * Z, pick = top;
      if (u >= W[top]) {
        u -= W[top];
        for (k = 1; k < V; k++) {
          if (k === top || !W[k]) continue;
          if (u < W[k]) { pick = k; break; }
          u -= W[k];
        }
      }
      if (pick === EOS) return out;
      out.push({ id: pick, p: W[pick] / Z });
      a = b; b = c; c = pick;
    }
    out.cut = true;                               // stopped at the length cap, mid-sentence
    return out;
  }

  // ---------- the scale: seven stops above 0, walked through as a position 0..7 ----------
  // on this text, the share of words that leave the likeliest path is about 8% at 1, 23% at 1.25, 40% at 1.5, 67% at 2, 87% at 3, 94% at 5
  var STOPS = [0, 1, 1.25, 1.5, 2, 3, 5, Infinity], TOP = STOPS.length - 1;
  var MOODS = ['original', 'mild', 'warm', 'hot', 'melting', 'boiling', 'plasma', 'uniform'];
  var LABELS = ['0', '1', '1.25', '1.5', '2', '3', '5', '∞'];
  var HEAT = [[79, 142, 247], [72, 172, 196], [245, 165, 36], [240, 118, 40], [229, 72, 77], [196, 36, 64], [214, 58, 164], [139, 92, 246]];
  function tAt(p) {                               // linear between stops; from 5 to ∞, linear in 1/T
    var k = Math.min(TOP - 1, Math.floor(p)), f = p - k;
    if (k === TOP - 1) { var inv = (1 - f) / STOPS[k]; return inv > 1e-9 ? 1 / inv : Infinity; }
    return STOPS[k] + (STOPS[k + 1] - STOPS[k]) * f;
  }
  function fmt(t) { return t === Infinity ? '∞' : t >= 10 ? String(Math.round(t)) : String(Math.round(t * 100) / 100); }
  function mood(p) { return p <= 0 ? MOODS[0] : MOODS[Math.max(1, Math.floor(p + 1e-9))]; }
  function heat(p) {
    var k = Math.min(TOP - 1, Math.floor(p)), f = p - k;
    return HEAT[k].map(function (v, i) { return Math.round(v + (HEAT[k + 1][i] - v) * f); });
  }

  // ---------- the thermometer: a glass pill that floats beside the heading ----------
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var wrap = document.createElement('span');
  wrap.className = 'bio-knob-wrap';
  var knob = document.createElement('span');
  knob.className = 'bio-knob';
  knob.tabIndex = 0;
  knob.setAttribute('role', 'slider');
  knob.setAttribute('aria-label', 'Sampling temperature for this page');
  knob.setAttribute('aria-valuemin', '0');
  knob.setAttribute('aria-valuemax', String(TOP));
  knob.setAttribute('data-tip', 'Turn up the temperature: a 4-gram language model, fit in your browser to the writing on this page, rewrites it, and the page heats up. Tap to step through seven levels, or drag.');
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

  // ---------- the dock: every stop at once, at the bottom of the window while the page is hot ----------
  var dock = document.createElement('div');
  dock.className = 't-dock';
  dock.hidden = true;
  dock.setAttribute('role', 'group');
  dock.setAttribute('aria-label', 'Temperature of this page');
  dock.innerHTML = '<div class="t-dock-read"><span class="t-dock-t"></span><span class="t-dock-note">4-gram model rewriting · 0 = original</span></div><div class="t-scale"></div>';
  var dockT = dock.querySelector('.t-dock-t'), scale = dock.querySelector('.t-scale');
  var stops = STOPS.map(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 't-stop';
    b.textContent = LABELS[i];
    b.setAttribute('aria-label', 'T = ' + (i === TOP ? 'infinity' : s) + ', ' + MOODS[i]);
    b.addEventListener('click', function (e) { if (!e.detail) setPos(i); });   // keys; taps and drags are read on the scale
    scale.appendChild(b);
    return b;
  });
  document.body.appendChild(dock);

  // ---------- rendering ----------
  var pos = 0, seed = 1, hot = false, pending = false, boingTimer = 0;
  var TILT = [0, 0.4, 0.8, 1.3, 2, 2.6, 3.2, 3.6];   // degrees of tilt for the moving blocks, at each stop
  // the facts' words, from "melting" (stop 4) up: skew in degrees, stretch, shiver in px, ghost offset in px
  var WARP = { k: [0, 0, 0, 0, 2, 5, 9, 14], y: [0, 0, 0, 0, 0.03, 0.06, 0.1, 0.18], s: [0, 0, 0, 0, 0, 1.2, 2, 3], g: [0, 0, 0, 0, 0, 0, 1.2, 2.4] };
  function at(a, p) { var k = Math.min(TOP - 1, Math.floor(p)); return a[k] + (a[k + 1] - a[k]) * (p - k); }
  var INKS = ['#5274ad', '#278a86', '#7d5a96'];
  var FONTS = ['Georgia, "Times New Roman", serif', '"Courier New", Courier, monospace'];

  function paint() {
    var on = pos > 0, t = tAt(pos), rgb = heat(pos).join(', ');
    merc.style.transform = 'scaleY(' + (0.14 + 0.86 * pos / TOP).toFixed(3) + ')';
    merc.style.fill = bulb.style.fill = 'rgb(' + rgb + ')';
    knob.style.setProperty('--glow', rgb);
    dock.style.setProperty('--glow', rgb);
    value.textContent = on ? ' = ' + fmt(t) : '';
    word.textContent = on ? mood(pos) : '';
    knob.classList.toggle('is-hot', on);
    knob.classList.toggle('is-steamy', pos >= 3);
    knob.classList.toggle('is-melting', pos >= 4);
    knob.classList.toggle('is-plasma', pos >= 6);
    knob.setAttribute('aria-valuenow', pos.toFixed(2));
    knob.setAttribute('aria-valuetext', on ? 'T = ' + fmt(t) + ', ' + mood(pos) : 'T = 0, the original text');
    dock.hidden = !on;
    dockT.innerHTML = '<i>T</i> = ' + fmt(t) + ' · ' + mood(pos);
    var near = Math.round(pos);
    stops.forEach(function (b, i) {
      b.classList.toggle('is-on', i === near);
      b.classList.toggle('is-past', i > 0 && i < near);
      b.setAttribute('aria-pressed', String(i === near));
    });
  }
  function boing() {
    knob.classList.remove('is-boing');
    void knob.offsetWidth;
    knob.classList.add('is-boing');
    clearTimeout(boingTimer);
    boingTimer = setTimeout(function () { knob.classList.remove('is-boing'); }, 520);
  }
  function restore(e, s) {
    e.getAttribute('style');                      // Chrome writes a script-edited style attribute back lazily; reading it first makes the removal stick
    if (s === null) e.removeAttribute('style'); else e.setAttribute('style', s);
  }

  function heatUp() {
    var r = rng(seed ^ 0x5bd1e995);
    zones.forEach(function (z) { z.hold.style.minHeight = z.hold.offsetHeight + 'px'; });   // what follows does not jump up when a sample comes out short
    movers.forEach(function (e) {
      e.style.setProperty('--j1', (r() * 2 - 1).toFixed(3));
      e.style.setProperty('--j2', (r() * 2 - 1).toFixed(3));
      e.style.setProperty('--j3', (r() * 2 - 1).toFixed(3));
      e.style.setProperty('--o', String((r() * 100) | 0));
    });
    home.classList.add('t-hot');
    hot = true;
  }
  // a fact's text is never changed: while it is hot, each of its text nodes is swapped for a <t-x> of <t-w> words,
  // and the very same text node goes back afterwards
  var facts = null;
  function wrapFacts() {
    if (facts) return;
    facts = [];
    var r = rng(seed ^ 0x27d4eb2f);
    movers.concat([lead]).forEach(function (root) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (t) {
          var e = t.parentElement;
          if (!e || e.closest('.bio-t, .rc-body > p, .bio-knob-wrap, .sc-wrap')) return NodeFilter.FILTER_REJECT;
          return /\S/.test(t.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (t) {
        if (!t.parentElement.getClientRects().length) return;   // not drawn, as inside a closed <details>
        var wrap = document.createElement('t-x');        // custom tags, so no theme rule for "span" ever touches them
        t.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { wrap.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement('t-w');
          if (r() < 0.25) w.className = 'fz';            // a quarter of them also blur, at plasma
          w.textContent = part;
          w.style.cssText = '--fa:' + (r() * 2 - 1).toFixed(2) + ';--fb:' + (r() * 2 - 1).toFixed(2) + ';--fc:' + (r() * 2 - 1).toFixed(2) + ';--fd:' + r().toFixed(2);
          wrap.appendChild(w);
        });
        t.parentNode.replaceChild(wrap, t);
        facts.push({ node: t, wrap: wrap });
      });
    });
  }
  function unwrapFacts() {
    if (!facts) return;
    facts.forEach(function (f) { if (f.wrap.parentNode) f.wrap.parentNode.replaceChild(f.node, f.wrap); });
    facts = null;
  }

  function coolDown() {
    unwrapFacts();
    zones.forEach(function (z) { z.el.innerHTML = z.html; restore(z.el, z.style); if (z.hold !== z.el) restore(z.hold, z.holdStyle); });
    movers.forEach(function (e, i) { restore(e, moverStyles[i]); });
    home.classList.remove('t-hot', 't-wob', 't-melt', 't-boil', 't-plasma', 't-inf');
    restore(home, homeStyle);
    hot = false;
  }

  function chaos(s, key, c2, wild) {              // seeded per word, so the text drifts continuously as T changes
    var r = rng(seed * 31 + key * 977 + 7);
    var dy = (r() * 2 - 1) * c2 * 5, rot = (r() * 2 - 1) * c2 * 10, sc = 1 + (r() * 2 - 1) * c2 * (wild ? 0.3 : 0.12);
    s.style.setProperty('--r1', r().toFixed(3));
    s.style.setProperty('--r2', r().toFixed(3));
    if (c2) s.style.transform = 'translateY(' + dy.toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(2) + ')';
    if (r() < c2 * 0.4) s.style.fontFamily = FONTS[(r() * FONTS.length) | 0];
    if (r() < c2 * 0.3) s.style.fontStyle = 'italic';
    if (r() < c2 * 0.12 && s.textContent.length <= 8) s.style.textTransform = 'uppercase';
    if (r() < c2 * 0.3) s.style.color = INKS[(r() * INKS.length) | 0];
  }

  function render() {
    paint();
    if (pos <= 0) { if (hot) coolDown(); return; }
    if (!hot) heatUp();
    var t = tAt(pos), invT = t === Infinity ? 0 : 1 / t, wild = pos >= TOP;
    var k = Math.min(TOP - 1, Math.floor(pos)), tw = TILT[k] + (TILT[k + 1] - TILT[k]) * (pos - k);
    var c = Math.min(1, Math.max(0, (pos - 1.5) / 2.8)), c2 = c * c;
    home.classList.add('t-wob');
    home.style.setProperty('--heat', heat(pos).join(', '));        // the mercury's colour, for the page's accents
    home.classList.toggle('t-melt', pos >= 4);
    if (pos >= 4) wrapFacts(); else unwrapFacts();
    home.style.setProperty('--fk', at(WARP.k, pos).toFixed(2));
    home.style.setProperty('--fy', at(WARP.y, pos).toFixed(3));
    home.style.setProperty('--fs', at(WARP.s, pos).toFixed(2));
    home.style.setProperty('--fg', at(WARP.g, pos).toFixed(2));
    home.classList.toggle('t-boil', pos >= 5);
    home.classList.toggle('t-plasma', pos >= 6);
    home.classList.toggle('t-inf', wild);
    home.style.setProperty('--tw', tw.toFixed(2));                 // tilt, in degrees
    home.style.setProperty('--tt', (tw * 1.6).toFixed(2));         // shift, in px
    home.style.setProperty('--tb', pos >= 5 ? (1.5 + (pos - 5) * 1.25).toFixed(2) : '0');   // bob, in px
    home.style.setProperty('--tg', pos >= 6 ? (4 + (pos - 6) * 4).toFixed(1) : '0');        // glow, in px
    zones.forEach(function (z, zi) {
      var toks = sample(z, invT, seed * 31 + zi * 7919 + 1), frag = document.createDocumentFragment();
      toks.forEach(function (tk, i) {
        var s = document.createElement('span');
        s.className = 'w';
        s.textContent = vocab[tk.id] + (toks.cut && i === toks.length - 1 ? ' …' : '');
        var a = Math.max(0, (0.55 - tk.p) / 0.55) * 0.24;   // the less likely the word, the stronger the tint
        if (a > 0.005) s.style.backgroundColor = 'rgba(82, 116, 173, ' + a.toFixed(3) + ')';
        chaos(s, zi * 1000 + i, c2, wild);
        frag.appendChild(s);
        if (i < toks.length - 1) frag.appendChild(document.createTextNode(' '));
      });
      z.el.textContent = '';
      z.el.appendChild(frag);
    });
    if (c2) {                                     // a tilted word that would poke out of the page's clip box stays upright
      var box = home.getBoundingClientRect(), lo = box.left + 1, hi = box.right - 1;
      Array.prototype.forEach.call(home.querySelectorAll('.w'), function (w) {
        var r = w.getBoundingClientRect();
        if (r.left < lo || r.right > hi) w.style.transform = w.style.transform.replace(/ rotate\([^)]*\) scale\([^)]*\)/, '');
      });
    }
  }
  function setPos(p) {                            // at most one render a frame, however fast the drag
    p = Math.round(Math.min(TOP, Math.max(0, p)) * 20) / 20;
    if (p === pos) return;
    if (pos <= 0 && p > 0) seed = (Math.random() * 2147483647) | 0;   // a fresh sample each time it is turned up from 0
    pos = p;
    if (!pending) { pending = true; requestAnimationFrame(function () { pending = false; render(); }); }
  }
  function next() {                               // 0 → 1 → 1.25 → 1.5 → 2 → 3 → 5 → ∞ → back to the original
    boing();
    var k = Math.floor(pos + 1e-9) + 1;
    setPos(k > TOP ? 0 : k);
  }

  // the thermometer: tap to step, drag to adjust (right or up is hotter)
  var drag = null;
  knob.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY, p: pos, moved: false, id: e.pointerId };
    try { knob.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  knob.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    drag.moved = true;
    setPos(drag.p + (dx - dy) / 36);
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
    var k = e.key, d = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 1, PageDown: -1 }[k];
    if (d !== undefined) setPos(pos + d);
    else if (k === 'Home') setPos(0);
    else if (k === 'End') setPos(TOP);
    else if (k === 'Enter' || k === ' ') next();
    else return;
    e.preventDefault();
  });

  // the dock's scale: tap a stop, or drag along it
  var sdrag = null;
  function posAt(x) {
    var a = stops[0].getBoundingClientRect(), b = stops[TOP].getBoundingClientRect();
    var x0 = a.left + a.width / 2, x1 = b.left + b.width / 2;
    return (x - x0) / (x1 - x0) * TOP;
  }
  scale.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    sdrag = { x: e.clientX, id: e.pointerId, moved: false };
    try { scale.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  scale.addEventListener('pointermove', function (e) {
    if (!sdrag || e.pointerId !== sdrag.id) return;
    if (!sdrag.moved && Math.abs(e.clientX - sdrag.x) < 4) return;
    sdrag.moved = true;
    setPos(posAt(e.clientX));
  });
  function sEnd(e) {
    if (!sdrag || e.pointerId !== sdrag.id) return;
    var tap = !sdrag.moved && e.type === 'pointerup';
    sdrag = null;
    if (tap) setPos(Math.round(posAt(e.clientX)));
  }
  scale.addEventListener('pointerup', sEnd);
  scale.addEventListener('pointercancel', sEnd);

  render();
})();
