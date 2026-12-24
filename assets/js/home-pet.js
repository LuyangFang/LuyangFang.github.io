/* A small creature asleep on a cushion at the bottom of the homepage (in .pet-yard).
   Nothing moves until a visitor taps it. Awake, it leaves the page and floats above it, roaming the whole
   window and learning by tabular Q-learning to chase your cursor or finger. When it catches you it hops,
   throws a few hearts and sits beside you until you move. It goes back to bed when you tap it, press
   Bedtime on its little status pill or Escape, or after 30 s with nothing to chase.
   State: where the target is relative to its heading (12 directions) and how far (3 bands).
   Actions: turn left, go straight, turn right. Reward: how much closer a step brings it, +2 for a catch.
   Its memory (the 108-number Q-table, localStorage 'rl-pet-v1') is shared with /playground/rl-pet.html,
   so both pages show one creature. Each browser raises its own: a static site has nowhere to pool them. */
(function () {
  'use strict';
  var yard = document.querySelector('.pet-yard');
  if (!yard || !window.requestAnimationFrame || !window.Float32Array || !document.createElementNS) return;
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- the agent: same settings as the playground page ----------
  var NB = 12, ND = 3, NA = 3;
  var SPEED = 2.4, TURN = 0.16, CATCH = 14;
  var ALPHA = 0.2, GAMMA = 0.85, EPS_STEPS = 2000, EPS_MIN = 0.05, BUCKET = 200;
  var IDLE_MS = 30000, HOME_MS = 12000, SIT_GAP = 22, PARTY_MS = 1800;
  var KEY = 'rl-pet-v1';
  var Q = new Float32Array(NB * ND * NA), steps = 0, catches = 0, visits = 0, curve = [], acc = 0, accN = 0;

  var mode = 'sleep';                              // sleep, chase, sit or home
  var vw = 360, vh = 640;
  var agent = { x: 0, y: 0, th: Math.PI }, target = { x: 0, y: 0 };
  var pointer = { x: 0, y: 0, t: 0, real: false };
  var sitAt = { x: 0, y: 0 }, homeSince = 0, homeByUser = false, joyUntil = 0, lastParty = 0, met = 0;
  var raf = 0, last = 0, lag = 0, lastSay = 0, lastSave = 0, fading = false;

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function epsNow() { return Math.max(EPS_MIN, 1 - steps / EPS_STEPS); }
  function observe() {
    var dx = target.x - agent.x, dy = target.y - agent.y, d = Math.hypot(dx, dy);
    var b = Math.atan2(dy, dx) - agent.th; b = Math.atan2(Math.sin(b), Math.cos(b));
    var bi = ((Math.round(b / (2 * Math.PI / NB)) % NB) + NB) % NB, di = d < 45 ? 0 : d < 130 ? 1 : 2;
    return { s: bi * ND + di, d: d };
  }
  function best(s) { var a = 0; for (var k = 1; k < NA; k++) if (Q[s * NA + k] > Q[s * NA + a]) a = k; return a; }
  function step() {                                // one Q-learning step towards the current target; true on arrival
    var s0 = observe();
    var a = Math.random() < epsNow() ? (Math.random() * NA) | 0 : best(s0.s);
    agent.th += (a - 1) * TURN;
    agent.x = clamp(agent.x + Math.cos(agent.th) * SPEED, 12, vw - 12);
    agent.y = clamp(agent.y + Math.sin(agent.th) * SPEED, 12, vh - 12);
    var n = observe(), r = clamp((s0.d - n.d) / SPEED, -1.5, 1.5), hit = n.d < CATCH;
    if (hit) r += 2;
    var mx = Q[n.s * NA]; for (var k = 1; k < NA; k++) mx = Math.max(mx, Q[n.s * NA + k]);
    Q[s0.s * NA + a] += ALPHA * (r + GAMMA * mx - Q[s0.s * NA + a]);
    steps++; acc += r;
    if (++accN === BUCKET) { curve.push(acc / BUCKET); acc = 0; accN = 0; if (curve.length > 100) curve.shift(); }
    return hit;
  }

  // ---------- memory: this browser only ----------
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        q: Array.from(Q, function (v) { return +v.toFixed(4); }), steps: steps, catches: catches, visits: visits,
        curve: curve.map(function (v) { return +v.toFixed(3); })
      }));
    } catch (e) {}
  }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!d || !Array.isArray(d.q) || d.q.length !== Q.length) return;
      Q.set(d.q); steps = d.steps | 0; catches = d.catches | 0; visits = d.visits | 0;
      curve = Array.isArray(d.curve) ? d.curve.slice(-100) : [];
    } catch (e) {}
  }

  // ---------- the creature ----------
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var bed = document.createElement('span');
  bed.className = 'pet-bed';
  bed.setAttribute('aria-hidden', 'true');
  var zz = document.createElement('span');
  zz.className = 'pet-z';
  zz.setAttribute('aria-hidden', 'true');
  zz.textContent = 'z';
  var pet = document.createElement('button');
  pet.type = 'button';
  pet.className = 'pet';
  pet.title = 'A small Q-learning agent lives here. Tap it: it wakes up and learns to chase your cursor or finger around the screen.';
  var svg = el('svg', { viewBox: '-24 -24 48 48', 'aria-hidden': 'true', focusable: 'false' }, pet);
  var body = el('g', {}, svg);
  var tail = el('path', { class: 'pet-body', d: 'M-10 0L-19 -5.5L-19 5.5Z' }, body);
  el('ellipse', { class: 'pet-body', cx: -2, cy: 0, rx: 11, ry: 8.5 }, body);
  var open = el('g', {}, body), shut = el('g', {}, body), joy = el('g', {}, body), pupils = [];
  [-4, 4].forEach(function (ey) {
    el('circle', { class: 'pet-eye', cx: 4.2, cy: ey, r: 3.2 }, open);
    pupils.push(el('circle', { class: 'pet-pupil', cx: 4.2, cy: ey, r: 1.5 }, open));
    el('path', { class: 'pet-lid', d: 'M2.4 ' + ey + 'Q4.2 ' + (ey + 1.8) + ' 6 ' + ey }, shut);
    el('path', { class: 'pet-joy', d: 'M3 ' + (ey - 1.8) + 'L5.4 ' + ey + 'L3 ' + (ey + 1.8) }, joy);
  });
  var chip = document.createElement('div');
  chip.className = 'pet-chip';
  chip.hidden = true;
  chip.innerHTML = '<span class="pet-chip-dot" aria-hidden="true"></span><span class="pet-chip-text"></span><button type="button" class="pet-chip-bed">Bedtime</button>';
  var chipText = chip.children[1], chipBed = chip.children[2];

  function measure() {
    var de = document.documentElement;
    vw = de.clientWidth || window.innerWidth;
    vh = Math.min(de.clientHeight || window.innerHeight, window.innerHeight || 1e9);
  }
  function bedSpot() {                             // where it sleeps, in window coordinates
    var r = yard.getBoundingClientRect();
    return { x: r.left + r.width - 30, y: r.top + r.height - 20 };
  }
  function place(x, y) { pet.style.transform = 'translate(' + (x - 24).toFixed(1) + 'px,' + (y - 24).toFixed(1) + 'px)'; }
  function eyes(which) {
    open.style.display = which === 'open' ? '' : 'none';
    shut.style.display = which === 'shut' ? '' : 'none';
    joy.style.display = which === 'joy' ? '' : 'none';
  }
  function tuckIn() {                              // put it back on its cushion inside the yard
    var w = yard.clientWidth, h = yard.clientHeight, x = w - 30, y = h - 20;
    pet.classList.remove('is-free', 'is-fading', 'is-hop');
    if (pet.parentNode !== yard) yard.appendChild(pet);
    agent.th = Math.PI;
    place(x, y);
    body.setAttribute('transform', 'rotate(180)');
    tail.removeAttribute('transform');
    eyes('shut');
    bed.style.left = (x - 23) + 'px'; bed.style.top = (y + 3) + 'px';
    zz.style.left = (x - 26) + 'px'; zz.style.top = (y - 30) + 'px';
  }
  function draw(now) {
    place(agent.x, agent.y);
    body.setAttribute('transform', 'rotate(' + (agent.th * 57.29578).toFixed(1) + ')');
    var look = Math.atan2(target.y - agent.y, target.x - agent.x) - agent.th;
    pupils.forEach(function (p, i) {
      p.setAttribute('cx', (4.2 + Math.cos(look) * 1.4).toFixed(2));
      p.setAttribute('cy', ((i ? 4 : -4) + Math.sin(look) * 1.4).toFixed(2));
    });
    var sitting = mode === 'sit';
    tail.setAttribute('transform', 'rotate(' + (Math.sin(now / (sitting ? 240 : 85)) * (sitting ? 11 : 17)).toFixed(1) + ' -10 0)');
    eyes(now < joyUntil ? 'joy' : sitting && now % 3600 < 140 ? 'shut' : 'open');
  }
  function hop() {
    if (calm) return;
    pet.classList.remove('is-hop');
    void pet.offsetWidth;
    pet.classList.add('is-hop');
  }
  function party(x, y, now) {                      // a few hearts where it caught you
    if (now - lastParty < PARTY_MS) return;
    lastParty = now;
    hop();
    if (calm) return;
    var ring = document.createElement('span');     // a ripple where it caught you
    ring.className = 'pet-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    document.body.appendChild(ring);
    setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 800);
    var bits = ['\u2665\uFE0E', '\u2726', '\u2665\uFE0E', '\u2665\uFE0E', '\u2726', '\u2665\uFE0E'], cols = ['#e5689a', '#278a86', '#f2a33a'];
    bits.forEach(function (ch, i) {
      var s = document.createElement('span');
      s.className = 'pet-heart';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      var a = -Math.PI / 2 + (i / (bits.length - 1) - 0.5) * 2.4 + (Math.random() - 0.5) * 0.3, r = 34 + Math.random() * 26;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.color = cols[i % cols.length];
      s.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * r).toFixed(1) + 'px');
      s.style.animationDelay = (i * 30) + 'ms';
      document.body.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1300);
    });
  }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function say() {
    var e = epsNow();
    chipText.textContent = (e > EPS_MIN ? 'Learning to follow you · ε ' : 'Trained · ε ') + e.toFixed(2) +
      (met ? ' · caught you ' + met + '\u00d7' : ' · ' + fmt(steps) + ' steps');
  }

  // ---------- life ----------
  function frame(now) {
    raf = 0;
    if (mode === 'sleep') return;
    raf = requestAnimationFrame(frame);
    var dt = clamp(now - last, 0, 100); last = now;

    if (mode !== 'home' && now - pointer.t > IDLE_MS) { mode = 'home'; homeSince = now; homeByUser = false; }
    var onScreen = true;
    if (mode === 'home') {
      var b = bedSpot();
      onScreen = b.x > 12 && b.x < vw - 12 && b.y > 12 && b.y < vh - 12;
      target.x = clamp(b.x, 12, vw - 12); target.y = clamp(b.y, 12, vh - 12);
    } else { target.x = pointer.x; target.y = pointer.y; }

    if (mode === 'sit') {                          // settle a little to one side of you and watch
      agent.x += (sitAt.x - agent.x) * 0.2; agent.y += (sitAt.y - agent.y) * 0.2;
      var want = Math.atan2(target.y - agent.y, target.x - agent.x);
      agent.th += Math.atan2(Math.sin(want - agent.th), Math.cos(want - agent.th)) * 0.2;
      if (Math.hypot(target.x - agent.x, target.y - agent.y) > 42) mode = 'chase';
      lag = 0;
    } else {
      lag += dt;
      var n = 0, hit = false;
      while (lag >= 16.67 && n < 4 && !hit) {
        var far = Math.hypot(target.x - agent.x, target.y - agent.y) > 130;
        for (var i = 0; i < (far ? 2 : 1) && !hit; i++) hit = step();   // it runs when you are far away
        lag -= 16.67; n++;
      }
      if (n === 4) lag = 0;
      if (hit && mode === 'chase') {
        var d = Math.hypot(agent.x - target.x, agent.y - target.y) || 1;
        sitAt.x = clamp(target.x + (agent.x - target.x) / d * SIT_GAP, 12, vw - 12);
        sitAt.y = clamp(target.y + (agent.y - target.y) / d * SIT_GAP, 12, vh - 12);
        mode = 'sit';
        if (pointer.real) {
          catches++; met++;
          if (now - lastParty >= PARTY_MS) joyUntil = now + 900;
          party(target.x, target.y, now);
          say();
        }
      } else if (hit && mode === 'home') {
        if (onScreen) { sleep(); return; }
        fadeHome();
      } else if (mode === 'home' && now - homeSince > HOME_MS) fadeHome();
    }
    draw(now);
    if (now - lastSay > 250) { say(); lastSay = now; }
    if (now - lastSave > 3000) { save(); lastSave = now; }
  }

  function wake(e) {
    measure();
    var b = bedSpot();
    agent.x = clamp(b.x, 12, vw - 12); agent.y = clamp(b.y, 12, vh - 12); agent.th = Math.PI;
    pointer.x = clamp(agent.x - 110, 20, vw - 20);   // a first stretch into the page, until it sees you move
    pointer.y = clamp(agent.y - 80, 20, vh - 20);
    pointer.real = false;
    pointer.t = performance.now();
    met = 0;
    document.body.appendChild(pet);
    pet.classList.add('is-free');
    yard.classList.add('is-out');
    pet.setAttribute('aria-label', 'Send the creature back to bed');
    mode = 'chase';
    if (!chip.parentNode) document.body.appendChild(chip);
    chip.hidden = false;
    say();
    hop();
    draw(performance.now());
    last = performance.now(); lag = 0; lastSave = last;
    if (!raf) raf = requestAnimationFrame(frame);
    if (e && !e.detail) chipBed.focus();            // opened from the keyboard: put focus where it can send it back
  }
  function goHome(byUser) {
    if (mode === 'sleep') return;
    mode = 'home'; homeSince = performance.now(); homeByUser = byUser;
  }
  function sleep() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    mode = 'sleep';
    fading = false;
    chip.hidden = true;
    yard.classList.remove('is-out');
    pet.setAttribute('aria-label', 'Wake the creature, a Q-learning agent that learns to chase your pointer');
    tuckIn();
    save();
  }
  function fadeHome() {
    if (fading) return;
    fading = true;
    pet.classList.add('is-fading');
    setTimeout(function () { if (mode !== 'sleep') sleep(); }, 320);
  }

  function track(e) {
    if (mode === 'sleep' || e.target === chipBed) return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.real = true; pointer.t = performance.now();
    if (mode === 'home' && !homeByUser) mode = 'chase';   // bored on its way to bed, but you moved: game on
  }
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerdown', track, { passive: true });
  pet.addEventListener('click', function (e) { if (mode === 'sleep') wake(e); else goHome(true); });
  chipBed.addEventListener('click', function () { goHome(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') goHome(true); });
  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { measure(); if (mode === 'sleep') tuckIn(); }, 120);
  });
  window.addEventListener('pagehide', function () { if (mode !== 'sleep') save(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && mode !== 'sleep') save(); });

  load();
  yard.classList.add('is-ready');
  yard.appendChild(bed);
  yard.appendChild(zz);
  yard.appendChild(pet);
  pet.setAttribute('aria-label', 'Wake the creature, a Q-learning agent that learns to chase your pointer');
  measure();
  tuckIn();
})();
