/*
 * Live portrait: the training side. See live-portrait.js for the page side.
 *
 * A small MLP learns a 96x120 colour copy of the homepage photo. Its input is a pixel's
 * (x, y), mapped to 32 random Fourier features (64 sin/cos values); then two hidden layers
 * of 48 ReLUs and three outputs, the pixel's red, green and blue. 5,619 parameters.
 * Without the Fourier features a network this small can only learn a blur.
 *
 * Training: Adam on random batches of 192 pixels, hand-written backpropagation. It runs
 * here, in a Web Worker, so the page stays responsive. It stops after `steps` steps or
 * `budgetMs` milliseconds, whichever comes first. The learning rate decays from 1e-2 to
 * 1e-3 over that span, so slow devices still end with a settled picture.
 *
 * Messages in:  {job, target: Float32Array(96*120*3) of RGB in 0..1, seed, steps, budgetMs}
 * Messages out: {job, pixels: Uint8Array(96*120*3) of RGB in 0..255, step, done}
 */
'use strict';

var NX = 96, NY = 120, NPIX = NX * NY, C = 3;
var M = 32, H = 48, SIGMA = 4, BATCH = 192, LR0 = 1e-2;
var current = 0;   // id of the newest job; an older one stops at its next chunk

function rng(seed) {
  var s = seed >>> 0;
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    var t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()); }

function createNet(seed, T) {
  var r = rng(seed), I = 2 * M, B = new Float32Array(M * 2), i, x, y, m, c;
  for (i = 0; i < B.length; i++) B[i] = gauss(r) * SIGMA;
  var sizes = [I * H, H, H * H, H, H * C, C];
  var alloc = function () { return sizes.map(function (n) { return new Float32Array(n); }); };
  var P = alloc();
  var init = function (w, fan, gain) { var s = gain * Math.sqrt(2 / fan); for (var k = 0; k < w.length; k++) w[k] = gauss(r) * s; };
  init(P[0], I, 1); init(P[2], H, 1);
  init(P[4], H, 0.1);                    // a small last layer, so the first picture is a flat average colour
  for (c = 0; c < C; c++) {              // each output starts at the photo's average for its channel
    var sum = 0;
    for (i = c; i < T.length; i += C) sum += T[i];
    P[5][c] = sum / NPIX;
  }
  var net = {
    I: I, P: P, G: alloc(), Mo: alloc(), Vo: alloc(), t: 0, r: r,
    h1: new Float32Array(H), h2: new Float32Array(H), d1: new Float32Array(H),
    o: new Float32Array(C), e: new Float32Array(C),
    X: new Float32Array(NPIX * I)   // Fourier features of every pixel, computed once
  };
  for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) {
    var u = (x + 0.5) / NX, v = (y + 0.5) / NX, o = (y * NX + x) * I;
    for (m = 0; m < M; m++) {
      var p = 2 * Math.PI * (B[2 * m] * u + B[2 * m + 1] * v);
      net.X[o + 2 * m] = Math.sin(p);
      net.X[o + 2 * m + 1] = Math.cos(p);
    }
  }
  return net;
}

// fills net.h1, net.h2 and net.o for the pixel whose features start at X[xo]
function forward(net, xo) {
  var I = net.I, X = net.X, P = net.P, h1 = net.h1, h2 = net.h2, o = net.o;
  var W1 = P[0], b1 = P[1], W2 = P[2], b2 = P[3], W3 = P[4], b3 = P[5], c, j, k, i, s, w;
  for (j = 0; j < H; j++) {
    s = b1[j]; w = j * I;
    for (i = 0; i < I; i++) s += W1[w + i] * X[xo + i];
    h1[j] = s > 0 ? s : 0;
  }
  for (k = 0; k < H; k++) {
    s = b2[k]; w = k * H;
    for (j = 0; j < H; j++) s += W2[w + j] * h1[j];
    h2[k] = s > 0 ? s : 0;
  }
  for (c = 0; c < C; c++) {
    s = b3[c]; w = c * H;
    for (k = 0; k < H; k++) s += W3[w + k] * h2[k];
    o[c] = s;
  }
}

function trainStep(net, T, lr) {
  var I = net.I, X = net.X, P = net.P, G = net.G, Mo = net.Mo, Vo = net.Vo;
  var h1 = net.h1, h2 = net.h2, d1 = net.d1, o = net.o, e = net.e, r = net.r;
  var W2 = P[2], W3 = P[4], gW1 = G[0], gb1 = G[1], gW2 = G[2], gb2 = G[3], gW3 = G[4], gb3 = G[5];
  var n, c, j, k, i, a, g, w;
  for (a = 0; a < G.length; a++) G[a].fill(0);
  var sc = 2 / BATCH;
  for (n = 0; n < BATCH; n++) {
    var px = (r() * NPIX) | 0, xo = px * I;
    forward(net, xo);
    for (c = 0; c < C; c++) { e[c] = (o[c] - T[px * C + c]) * sc; gb3[c] += e[c]; }
    d1.fill(0);
    for (k = 0; k < H; k++) {
      if (h2[k] <= 0) continue;
      g = 0;
      for (c = 0; c < C; c++) { gW3[c * H + k] += e[c] * h2[k]; g += W3[c * H + k] * e[c]; }
      w = k * H; gb2[k] += g;
      for (j = 0; j < H; j++) { gW2[w + j] += g * h1[j]; d1[j] += W2[w + j] * g; }
    }
    for (j = 0; j < H; j++) {
      if (h1[j] <= 0) continue;
      g = d1[j]; w = j * I; gb1[j] += g;
      for (i = 0; i < I; i++) gW1[w + i] += g * X[xo + i];
    }
  }
  net.t++;
  var c1 = 1 - Math.pow(0.9, net.t), c2 = 1 - Math.pow(0.999, net.t);
  for (a = 0; a < P.length; a++) {
    var p = P[a], gr = G[a], m = Mo[a], v = Vo[a];
    for (i = 0; i < p.length; i++) {
      var gi = gr[i];
      m[i] = 0.9 * m[i] + 0.1 * gi;
      v[i] = 0.999 * v[i] + 0.001 * gi * gi;
      p[i] -= lr * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8);
    }
  }
}

// rows are refreshed in an interleaved order, so the picture changes everywhere at once
var ORDER = [];
for (var row = 0; row < NY; row++) ORDER.push((row * 37) % NY);

function renderRow(net, out, y) {
  for (var x = 0; x < NX; x++) {
    var p = y * NX + x;
    forward(net, p * net.I);
    for (var c = 0; c < C; c++) {
      var v = net.o[c] * 255;
      out[p * C + c] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }
}

function run(job) {
  var T = job.target, id = job.job, net = createNet(job.seed, T);
  var out = new Uint8Array(NPIX * C), cursor = 0, t0 = performance.now();
  var post = function (done) { self.postMessage({ job: id, pixels: out.slice(), step: net.t, done: done }); };
  for (var y = 0; y < NY; y++) renderRow(net, out, y);
  post(false);

  (function chunk() {
    if (id !== current) return;
    var c0 = performance.now();
    var progress = function () { return Math.max(net.t / job.steps, (performance.now() - t0) / job.budgetMs); };
    while (performance.now() - c0 < 30 && progress() < 1) trainStep(net, T, LR0 * Math.pow(0.1, Math.min(1, progress())));
    if (progress() >= 1) {
      for (var y = 0; y < NY; y++) renderRow(net, out, y);
      post(true);
      return;
    }
    var r0 = performance.now();
    do { renderRow(net, out, ORDER[cursor]); cursor = (cursor + 1) % NY; } while (performance.now() - r0 < 12);
    post(false);
    setTimeout(chunk, 0);
  })();
}

self.onmessage = function (e) {
  current = e.data.job;
  run(e.data);
};
