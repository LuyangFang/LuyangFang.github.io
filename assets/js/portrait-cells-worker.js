/*
 * "Grow" under the homepage portrait (live-portrait.js): the cells side.
 *
 * A neural cellular automaton trained, offline, on the homepage photo. Each of the 40x50 cells holds
 * 16 numbers: red, green, blue, alpha and 12 hidden ones. Every step a cell looks at its 3x3
 * neighbourhood through three fixed filters (identity and two Sobel filters), one small network
 * shared by every cell (8,320 weights) proposes a change, and a random half of the cells take it.
 * A cell is alive while it or a neighbour has alpha above 0.1; the rest stay empty. Started from a
 * single seed cell, the cells settle into the portrait, and cells that are wiped out grow back.
 * The method follows Mordvintsev et al., "Growing Neural Cellular Automata", Distill (2020).
 * The weights are in assets/data/portrait-cells.json.
 *
 * Messages in:  {cmd: 'init', url}   {cmd: 'seed'}   {cmd: 'erase', x, y, r} in cells   {cmd: 'resume'}   {cmd: 'stop'}
 * Messages out: {frame: Uint8ClampedArray(W*H*4) RGBA, w, h, step, alive}   or   {error}
 */
'use strict';

var W, H, CH, HID, FIRE, W1, B1, W2;
var S, N, A0, A1, FEAT, HB;
var running = false, steps = 0, idle = 0, timer = 0;
var REST = 2500;   // steps after the last seed or wound before it rests (the picture stays); a new wound wakes it
var RATE = 30;     // steps a second at most, so growing (about 200 steps) and healing can be watched
var clock = 0, done = 0;

function f32(b64) {
  var bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Float32Array(u8.buffer);
}

function seed() {
  S.fill(0);
  var c = ((H >> 1) * W + (W >> 1)) * CH;
  for (var k = 3; k < CH; k++) S[c + k] = 1;
  steps = 0; idle = 0;
}

// a cell lives if it or one of its eight neighbours has alpha above 0.1
function aliveMask(src, out) {
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var m = 0;
    for (var dy = -1; dy <= 1; dy++) {
      var yy = y + dy;
      if (yy < 0 || yy >= H) continue;
      for (var dx = -1; dx <= 1; dx++) {
        var xx = x + dx;
        if (xx < 0 || xx >= W) continue;
        var a = src[(yy * W + xx) * CH + 3];
        if (a > m) m = a;
      }
    }
    out[y * W + x] = m > 0.1 ? 1 : 0;
  }
}

function at(y, x, c) { return (y < 0 || y >= H || x < 0 || x >= W) ? 0 : S[(y * W + x) * CH + c]; }

function step() {
  var y, x, c, h, f, ci, s, row, F3 = 3 * CH;
  aliveMask(S, A0);
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    ci = (y * W + x) * CH;
    for (c = 0; c < CH; c++) N[ci + c] = S[ci + c];
    if (!A0[y * W + x] || Math.random() > FIRE) continue;   // empty, or not its turn this step
    for (c = 0; c < CH; c++) {                              // perception: identity, Sobel x, Sobel y (cross-correlation, zero padding)
      var nw = at(y - 1, x - 1, c), n = at(y - 1, x, c), ne = at(y - 1, x + 1, c);
      var w = at(y, x - 1, c), e = at(y, x + 1, c);
      var sw = at(y + 1, x - 1, c), so = at(y + 1, x, c), se = at(y + 1, x + 1, c);
      FEAT[3 * c] = S[ci + c];
      FEAT[3 * c + 1] = (ne + 2 * e + se - nw - 2 * w - sw) / 8;
      FEAT[3 * c + 2] = (sw + 2 * so + se - nw - 2 * n - ne) / 8;
    }
    for (h = 0; h < HID; h++) {
      s = B1[h]; row = h * F3;
      for (f = 0; f < F3; f++) s += W1[row + f] * FEAT[f];
      HB[h] = s > 0 ? s : 0;
    }
    for (c = 0; c < CH; c++) {
      s = 0; row = c * HID;
      for (h = 0; h < HID; h++) s += W2[row + h] * HB[h];
      N[ci + c] += s;
    }
  }
  aliveMask(N, A1);
  var alive = 0;
  for (var k = 0; k < W * H; k++) {
    ci = k * CH;
    if (!(A0[k] && A1[k])) { for (c = 0; c < CH; c++) N[ci + c] = 0; }
    else alive++;
  }
  var t = S; S = N; N = t;
  steps++; idle++;
  return alive;
}

function frame(alive) {
  var px = new Uint8ClampedArray(W * H * 4);
  for (var k = 0; k < W * H; k++) {
    var ci = k * CH;
    px[4 * k] = S[ci] * 255; px[4 * k + 1] = S[ci + 1] * 255; px[4 * k + 2] = S[ci + 2] * 255;
    px[4 * k + 3] = Math.max(0, Math.min(1, S[ci + 3])) * 255;
  }
  self.postMessage({ frame: px, w: W, h: H, step: steps, alive: alive }, [px.buffer]);
}

function loop() {
  if (!running) return;
  var t0 = performance.now(), alive = -1;
  var due = Math.min(done + 4, (t0 - clock) / 1000 * RATE);    // never more than RATE a second, nor a backlog after a stall
  while (done < due && performance.now() - t0 < 14) { alive = step(); done++; }   // and at most a frame's worth of work
  if (alive >= 0) frame(alive);
  if (idle > REST) { running = false; return; }
  timer = setTimeout(loop, 4);
}
function start() { if (!running && S) { running = true; clock = performance.now(); done = 0; loop(); } }

self.onmessage = function (e) {
  var m = e.data;
  if (m.cmd === 'init') {
    fetch(m.url).then(function (r) { return r.json(); }).then(function (j) {
      W = j.w; H = j.h; CH = j.ch; HID = j.hid; FIRE = j.fire;
      W1 = f32(j.w1); B1 = f32(j.b1); W2 = f32(j.w2);
      S = new Float32Array(W * H * CH); N = new Float32Array(W * H * CH);
      A0 = new Uint8Array(W * H); A1 = new Uint8Array(W * H);
      FEAT = new Float32Array(3 * CH); HB = new Float32Array(HID);
      seed(); frame(1); start();
    }).catch(function (err) { self.postMessage({ error: String(err) }); });
  } else if (m.cmd === 'seed') {
    if (!S) return;
    seed(); frame(1); start();
  } else if (m.cmd === 'erase') {
    if (!S) return;
    for (var y = Math.max(0, Math.floor(m.y - m.r)); y <= Math.min(H - 1, Math.ceil(m.y + m.r)); y++)
      for (var x = Math.max(0, Math.floor(m.x - m.r)); x <= Math.min(W - 1, Math.ceil(m.x + m.r)); x++)
        if ((x - m.x) * (x - m.x) + (y - m.y) * (y - m.y) <= m.r * m.r) S.fill(0, (y * W + x) * CH, (y * W + x + 1) * CH);
    idle = 0;
    if (!running) { frame(0); start(); }
  } else if (m.cmd === 'resume') {
    if (!S) return;
    idle = 0; start();
  } else if (m.cmd === 'stop') {
    running = false; clearTimeout(timer);
  }
};
