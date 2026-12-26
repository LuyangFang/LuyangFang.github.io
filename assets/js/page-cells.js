/* "Dissociate", beside "Research" on the homepage: the page read as a tissue sample, one cell at a time.
   One tap and every word on the page becomes a cell. The words leave their places (dissociation, as before
   single-cell sequencing), shrink to dots and gather into clusters by cell type: a single-cell map.
   "Spatial view" sends every cell back to where it came from, coloured by its type: a spatial map.
   "Back to page", Escape or a resize ends it.
   Cell types come from a hand-made list of marker words. A word on no list takes the commonest type among the
   typed words of its own block, the way spatial methods borrow from a cell's neighbours; those cells get a
   dashed edge. Function words are "housekeeping": like housekeeping genes, they turn up in every kind of cell.
   The page itself is never edited. The words in flight are copies laid over it, and it shows again as it was. */
(function () {
  'use strict';
  var home = document.querySelector('.home');
  if (!home || !document.createRange || !window.requestAnimationFrame || !window.Map) return;
  var heads = home.querySelectorAll('.home-h2'), research = null, i;
  for (i = 0; i < heads.length; i++) if (heads[i].textContent.trim() === 'Research') research = heads[i];
  if (!research) return;

  // ---------- cell types and their marker words ----------
  var TYPES = [
    { name: 'Statistics', color: '#4f74b8', content: true, words: 'statistics statistical statistically bayesian uncertainty uncertainty-aware quantification calibrated calibration principled grounded confidence-aware uncertain analysis analytics data optimal selection mathematics applied biostatistics interpretable noisy imbalanced inference' },
    { name: 'Machine learning', color: '#7d5a96', content: true, words: 'knowledge distillation knowledge-distilled models model ai large language llms machine learning efficient compute-efficient trustworthy reliable modern compresses cascade multi-task mixture-of-experts gpt-4 augmentation neuromas automated neural' },
    { name: 'Biology', color: '#278a86', content: true, words: 'bioinformatics spatial transcriptomics gene panel nucleic acids cell multi-omics biological high-dimensional spadiff multicop biosciences omics' },
    { name: 'Education', color: '#c98612', content: true, words: 'educational education assessment scoring scorer raters human student-drawn scientific measurement psychometrika eye-tracking students' },
    { name: 'Health', color: '#c2464e', content: true, words: 'health ehr electronic records biomedicine public high-stakes clinical' },
    { name: 'Career & places', color: '#56708f', content: true, words: 'postdoctoral associate professor university department school lab big ph.d m.s b.s received joined working advised advisors yale georgia wisconsin–madison nankai ping ma wenxuan zhong yize zhao' },
    { name: 'Publishing', color: '#8a6d4b', content: true, words: 'published publications journal review annual reports application perspective paper honorable mention news online research icml jmlr aaai aied stai-x playground' },
    { name: 'Dates', color: '#5f8f4e', content: false, words: '2019 2020 2021 2022 2023 2024 2025 2026 2027 jan feb mar apr may jun jul aug sep oct nov dec' },
    { name: 'Housekeeping', color: '#9aa5b4', content: false, words: 'a an the of and in at to for from with by on as that this these those such i me my our its their is am are was be into about while all see' }
  ];
  var LOOK = new Map();
  TYPES.forEach(function (t, k) {
    t.words.split(' ').forEach(function (w) { LOOK.set(w, k); });
    var v = parseInt(t.color.slice(1), 16);
    t.fill = 'rgba(' + (v >> 16) + ',' + (v >> 8 & 255) + ',' + (v & 255) + ',0.14)';   // a pale wash for the spatial view
  });
  function key(w) { return w.toLowerCase().replace(/^[^\w²]+|[^\w²]+$/g, ''); }

  // ---------- the pill, beside the heading ----------
  var row = document.createElement('div');
  row.className = 'home-head';
  research.parentNode.insertBefore(row, research);
  row.appendChild(research);
  var wrap = document.createElement('span');
  wrap.className = 'sc-wrap';
  var pill = document.createElement('button');
  pill.type = 'button';
  pill.className = 'sc-pill';
  pill.setAttribute('data-tip', 'Dissociate this page like a tissue sample: every word becomes a cell and joins its cell type. Then put the cells back in place, coloured: a spatial map.');
  pill.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="5" cy="6" r="2.2"/><circle cx="11" cy="5" r="1.7"/><circle cx="9" cy="11" r="2.4"/><circle cx="3.6" cy="11.6" r="1.3"/></svg><span>dissociate</span>';
  wrap.appendChild(pill);
  row.appendChild(wrap);

  // ---------- reading the page: every word, where it sits and how it looks ----------
  function collect() {
    var cells = [], range = document.createRange(), styles = new Map(), n;
    var walker = document.createTreeWalker(home, NodeFilter.SHOW_TEXT, {
      acceptNode: function (t) {
        var p = t.parentElement;
        if (!p || p.closest('.bio-knob-wrap, .sc-wrap, script, style, .pet, .pet-z')) return NodeFilter.FILTER_REJECT;
        return /\S/.test(t.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while ((n = walker.nextNode())) {
      var p = n.parentElement;
      if (!p.getClientRects().length) continue;   // not drawn, as inside a closed <details>
      var block = p.closest('p, li, h2, h3, .home-tags, .edu-note') || p;
      var st = styles.get(p);
      if (!st) {
        var cs = getComputedStyle(p);
        st = 'font:' + cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily + ';color:' + cs.color +
          ';text-transform:' + cs.textTransform + ';letter-spacing:' + cs.letterSpacing + ';';
        st = st.replace(/"/g, "'");               // it goes inside style="…"
        styles.set(p, st);
      }
      var re = /\S+/g, m;
      while ((m = re.exec(n.nodeValue))) {
        var k = key(m[0]);
        if (!k) continue;                         // arrows and dots are not cells
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        var rs = range.getClientRects();
        if (!rs.length || !rs[0].width) continue;
        cells.push({ text: m[0], key: k, x: rs[0].left, y: rs[0].top, h: rs[0].height, st: st, block: block });
      }
    }
    return cells;
  }

  // a marker word gives a cell its type; any other word takes the commonest content type in its block,
  // or failing that the type of the last typed word before it
  function annotate(cells) {
    var byBlock = new Map(), last = 0;
    cells.forEach(function (c) {
      c.t = LOOK.get(c.key);
      c.inferred = c.t === undefined;
      if (!c.inferred && TYPES[c.t].content) {
        var tally = byBlock.get(c.block) || {};
        tally[c.t] = (tally[c.t] || 0) + 1;
        byBlock.set(c.block, tally);
      }
    });
    cells.forEach(function (c) {
      if (!c.inferred) { if (TYPES[c.t].content) last = c.t; return; }
      var tally = byBlock.get(c.block), best = -1, most = 0;
      if (tally) for (var t in tally) if (tally[t] > most) { most = tally[t]; best = +t; }
      c.t = best >= 0 ? best : last;
    });
  }

  // clusters as discs whose area grows with their count, pushed apart until none overlap
  function layout(cells, W, H, top, bottom) {
    var counts = TYPES.map(function () { return 0; }), small = W < 600;
    cells.forEach(function (c) { counts[c.t]++; });
    var free = (W - 16) * (H - top - bottom), cx = W / 2, cy = top + (H - top - bottom) / 2;
    var gap = Math.max(7, Math.min(small ? 12 : 17, Math.sqrt(0.2 * free / (Math.PI * 0.36 * cells.length))));
    var ring = TYPES.map(function (t, k) { return k; }).filter(function (k) { return counts[k] > 0; });
    var hk = TYPES.length - 1, others = ring.filter(function (k) { return k !== hk; });
    var discs = ring.map(function (k) {
      var a = 2 * Math.PI * others.indexOf(k) / Math.max(1, others.length) - Math.PI / 2;
      var far = k === hk ? 0 : 1;
      return { k: k, r: Math.sqrt(counts[k]) * gap * 0.6 + 10,
               x: cx + far * Math.cos(a) * (W * 0.32), y: cy + far * Math.sin(a) * ((H - top - bottom) * 0.32) };
    });
    for (var it = 0; it < 300; it++) {
      for (var a = 0; a < discs.length; a++) for (var b = a + 1; b < discs.length; b++) {
        var p = discs[a], q = discs[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1, need = p.r + q.r + 26;
        if (d < need) { var push = (need - d) / 2; dx /= d; dy /= d; p.x -= dx * push; p.y -= dy * push; q.x += dx * push; q.y += dy * push; }
      }
      discs.forEach(function (o) {
        o.x += (cx - o.x) * 0.01; o.y += (cy - o.y) * 0.01;
        o.x = Math.min(W - o.r - 8, Math.max(o.r + 8, o.x));
        o.y = Math.min(H - bottom - o.r - 4, Math.max(top + o.r + 22, o.y));
      });
    }
    var at = {};
    discs.forEach(function (o) { at[o.k] = o; });
    var seen = TYPES.map(function () { return 0; });
    cells.slice().sort(function (u, v) { return u.key < v.key ? -1 : u.key > v.key ? 1 : 0; }).forEach(function (c) {
      var o = at[c.t], j = seen[c.t]++, ang = j * 2.39996, rr = o.r * Math.sqrt((j + 0.5) / counts[c.t]);
      c.cx = o.x + Math.cos(ang) * rr;
      c.cy = o.y + Math.sin(ang) * rr;
    });
    return { discs: discs, counts: counts, dot: Math.max(6, Math.min(10, gap * 0.62)) };
  }

  // ---------- the layer over the page ----------
  var layer = null, state = 'off', cells = [], counts = [], timer = 0, focusType = -1;
  function say(html) { layer.querySelector('.sc-say').innerHTML = html; }
  function markers(t) {
    var tally = new Map();
    cells.forEach(function (c) { if (c.t === t && !c.inferred) tally.set(c.key, (tally.get(c.key) || 0) + 1); });
    return Array.from(tally).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, 6).map(function (e) { return e[0]; });
  }
  function summary() {
    var types = counts.filter(function (n) { return n > 0; }).length;
    say('Dissociated: <b>' + cells.length + ' words</b>, now cells of <b>' + types + ' types</b>. Tap a type for its marker words.');
  }

  function open() {
    if (state !== 'off') return;
    cells = collect();
    if (cells.length < 20) return;
    annotate(cells);
    var W = document.documentElement.clientWidth, H = window.innerHeight, small = W < 600;
    var lay = layout(cells, W, H, small ? 64 : 76, small ? 118 : 86);
    counts = lay.counts;

    layer = document.createElement('div');
    layer.className = 'sc-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', 'This page as single cells');
    layer.style.setProperty('--dot', lay.dot.toFixed(1) + 'px');
    var html = '<div class="sc-bg"></div><div class="sc-cells" aria-hidden="true">';
    cells.forEach(function (c) {
      var col = TYPES[c.t].color, d = (Math.random() * 0.5).toFixed(3);
      html += '<span class="sc-cell' + (c.inferred ? ' is-inferred' : '') + '" style="--px:' + c.x.toFixed(1) + 'px;--py:' + c.y.toFixed(1) +
        'px;--cx:' + c.cx.toFixed(1) + 'px;--cy:' + c.cy.toFixed(1) + 'px;--c:' + col + ';--cb:' + TYPES[c.t].fill + ';--d:' + d + 's;' + c.st + 'height:' + c.h.toFixed(1) + 'px;line-height:' + c.h.toFixed(1) + 'px' +
        '"><b>' + c.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</b><i></i></span>';
    });
    html += '</div><div class="sc-labels">';
    lay.discs.forEach(function (o) {
      html += '<button type="button" class="sc-label" data-t="' + o.k + '" style="--x:' + o.x.toFixed(1) + 'px;--y:' + (o.y - o.r - 6).toFixed(1) + 'px;--c:' + TYPES[o.k].color + '">' +
        TYPES[o.k].name + ' <span>' + counts[o.k] + '</span></button>';
    });
    html += '</div><div class="sc-bar"><p class="sc-say" aria-live="polite"></p><div class="sc-btns"><button type="button" class="sc-spatial">Spatial view</button><button type="button" class="sc-close">Back to page</button></div></div>';
    layer.innerHTML = html;
    var mast = document.querySelector('.masthead');   // copies of words scrolled under the fixed masthead stay under it
    layer.style.setProperty('--mh', (mast ? Math.max(0, mast.getBoundingClientRect().bottom) : 0) + 'px');
    document.body.appendChild(layer);
    document.documentElement.classList.add('sc-lock');
    home.classList.add('sc-hidden');            // the copies now stand exactly where the words were
    layer.querySelector('.sc-spatial').addEventListener('click', toggleSpatial);
    layer.querySelector('.sc-close').addEventListener('click', close);
    layer.querySelector('.sc-labels').addEventListener('click', function (e) {
      var b = e.target.closest('.sc-label');
      if (b) focus(+b.getAttribute('data-t'));
    });
    state = 'page';
    void layer.offsetWidth;
    layer.classList.add('is-open', 'is-loose');  // the cells loosen first
    summary();
    clearTimeout(timer);
    timer = setTimeout(function () {
      layer.classList.remove('is-loose');
      layer.classList.add('is-cluster');
      state = 'cluster';
      layer.querySelector('.sc-spatial').focus({ preventScroll: true });
    }, 420);
  }
  function focus(t) {
    focusType = focusType === t ? -1 : t;
    layer.classList.toggle('is-focus', focusType >= 0);
    Array.prototype.forEach.call(layer.querySelectorAll('.sc-label'), function (b) { b.classList.toggle('is-on', +b.getAttribute('data-t') === focusType); });
    var all = layer.querySelectorAll('.sc-cell');
    cells.forEach(function (c, k) { all[k].classList.toggle('is-picked', c.t === focusType); });
    if (focusType < 0) { summary(); return; }
    var inferred = cells.filter(function (c) { return c.t === focusType && c.inferred; }).length;
    say('<b style="color:' + TYPES[focusType].color + '">' + TYPES[focusType].name + '</b>: ' + counts[focusType] + ' cells' +
      (inferred ? ', ' + inferred + ' typed by their neighbours' : '') + '. Markers: ' + markers(focusType).join(', ') +
      (focusType === TYPES.length - 1 ? '. Like housekeeping genes, these turn up in every kind of cell.' : '.'));
  }
  function toggleSpatial() {
    if (state === 'cluster') {
      layer.classList.remove('is-cluster');
      layer.classList.add('is-spatial');
      state = 'spatial';
      this.textContent = 'Single-cell view';
      say('Spatial view: every cell back where it came from, coloured by its type. A dashed edge means its neighbours typed it, not a marker word.');
    } else if (state === 'spatial') {
      layer.classList.remove('is-spatial');
      layer.classList.add('is-cluster');
      state = 'cluster';
      this.textContent = 'Spatial view';
      if (focusType >= 0) { var t = focusType; focusType = -1; focus(t); } else summary();
    }
  }
  function close() {
    if (state === 'off' || state === 'closing') return;
    var wasCluster = state === 'cluster' || state === 'page';
    state = 'closing';
    clearTimeout(timer);
    layer.classList.remove('is-cluster', 'is-spatial', 'is-loose', 'is-focus');
    layer.classList.add('is-leaving');
    timer = setTimeout(finish, wasCluster ? 1250 : 450);
  }
  function finish() {
    clearTimeout(timer);
    if (layer) layer.remove();
    layer = null;
    home.classList.remove('sc-hidden');
    document.documentElement.classList.remove('sc-lock');
    state = 'off';
    focusType = -1;
    cells = [];
    pill.focus({ preventScroll: true });
  }

  pill.addEventListener('click', open);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state !== 'off') close(); });
  window.addEventListener('resize', function () { if (state !== 'off') finish(); });
})();
