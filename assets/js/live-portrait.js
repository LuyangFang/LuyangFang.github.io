/*
 * Live portrait for the homepage sidebar.
 *
 * For the first few seconds a tiny neural network learns the photo in the visitor's
 * browser: live-portrait-worker.js trains it, and this file paints its current guess.
 * Then the photo itself fades in. Without JavaScript, or with "reduce motion" turned on,
 * the photo simply shows.
 *
 * Markup: _includes/live-portrait.html, turned on by `live_portrait: true` in a page's
 * front matter. Styles: "Homepage live portrait" in assets/css/main.scss.
 * Photo: images/portrait.jpg, already cropped to 4:5.
 */
(function () {
  'use strict';

  var box = document.querySelector('.live-portrait');
  if (!box) return;
  var root = document.documentElement;
  var img = box.querySelector('img');
  var still = box.querySelector('.lp-still'), bloom = box.querySelector('.lp-bloom');
  var caption = document.querySelector('.lp-caption');
  var status = caption && caption.querySelector('.lp-status');
  var replay = caption && caption.querySelector('.lp-replay');

  var NX = 96, NY = 120, NPIX = NX * NY;
  var STEPS = 3000, BUDGET_MS = 7000;                         // stop at 3,000 steps or 7 seconds, whichever comes first
  var PARAMS = (64 * 48 + 48) + (48 * 48 + 48) + (48 * 3 + 3);   // 5,619 weights and biases, as in the worker

  function showPhoto() {                // give up on the effect and show the photo
    root.classList.remove('lp-js');
    box.classList.remove('is-live', 'is-done');
    if (caption) caption.hidden = true;
  }
  if (!root.classList.contains('lp-js') || typeof Worker === 'undefined') { showPhoto(); return; }

  // the photo's colours at w x h, 0..1 per channel; halving step by step so the small copy is not aliased
  function colours(src, w, h) {
    var cur = src, sw = src.naturalWidth, sh = src.naturalHeight;
    while (sw / 2 >= w) {
      var half = document.createElement('canvas');
      half.width = Math.round(sw / 2); half.height = Math.round(sh / 2);
      half.getContext('2d').drawImage(cur, 0, 0, sw, sh, 0, 0, half.width, half.height);
      cur = half; sw = half.width; sh = half.height;
    }
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.drawImage(cur, 0, 0, sw, sh, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data, n = w * h, t = new Float32Array(n * 3);
    for (var p = 0; p < n; p++) {
      t[3 * p] = d[4 * p] / 255; t[3 * p + 1] = d[4 * p + 1] / 255; t[3 * p + 2] = d[4 * p + 2] / 255;
    }
    return t;
  }

  var fmt = function (n) { return n.toLocaleString('en-US'); };
  function say(text, done, detail) {
    if (!caption) return;
    status.textContent = text;
    caption.title = detail || '';
    replay.hidden = !done;
    caption.hidden = false;
  }

  var target, worker, job = 0, t0 = 0, latest = null, queued = false;
  var sg = still.getContext('2d'), frame = sg.createImageData(NX, NY), bg = bloom.getContext('2d');

  function start() {
    job++; latest = null;
    box.classList.add('is-live');
    box.classList.remove('is-done');
    box.style.setProperty('--lp-p', '0');
    box.style.setProperty('--lp-push', '1.06');
    say('Your browser is training a ' + fmt(PARAMS) + '-parameter neural network on this photo\u2026', false);
    t0 = performance.now();
    worker.postMessage({ job: job, target: target, seed: (Math.random() * 2147483647) | 0, steps: STEPS, budgetMs: BUDGET_MS });
  }

  function draw() {
    queued = false;
    var m = latest;
    if (!m || m.job !== job) return;
    var px = m.pixels, d = frame.data;
    for (var p = 0; p < NPIX; p++) {
      d[4 * p] = px[3 * p]; d[4 * p + 1] = px[3 * p + 1]; d[4 * p + 2] = px[3 * p + 2]; d[4 * p + 3] = 255;
    }
    sg.putImageData(frame, 0, 0);
    bg.drawImage(still, 0, 0, bloom.width, bloom.height);
    var prog = Math.min(1, Math.max(m.step / STEPS, (performance.now() - t0) / BUDGET_MS));
    box.style.setProperty('--lp-p', prog.toFixed(3));
    box.style.setProperty('--lp-push', (1.06 - 0.06 * prog).toFixed(3));
    if (m.done) {
      box.classList.add('is-done');
      say('Your browser just trained a ' + fmt(PARAMS) + '-parameter neural network on this photo.', true,
        'What you saw first was the network\u2019s own picture, after ' + fmt(m.step) + ' training steps; then the photo faded in.');
    }
  }

  function prepare() {
    img.style.animation = 'none';       // the photo stays hidden until the network has had its turn
    target = colours(img, NX, NY);

    // film grain over the network's picture: one small tile of still noise
    var gc = document.createElement('canvas'); gc.width = gc.height = 120;
    var gg = gc.getContext('2d'), gd = gg.createImageData(120, 120);
    for (var i = 0; i < gd.data.length; i += 4) {
      gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = Math.random() < 0.5 ? 255 : 0;
      gd.data[i + 3] = Math.random() * 30;
    }
    gg.putImageData(gd, 0, 0);
    box.querySelector('.lp-grain').style.backgroundImage = 'url(' + gc.toDataURL() + ')';

    worker = new Worker(box.getAttribute('data-worker'));
    worker.onmessage = function (e) {
      latest = e.data;
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    };
    worker.onerror = showPhoto;
    if (replay) replay.addEventListener('click', start);
    start();
  }

  function begin() {
    if (document.visibilityState === 'hidden') {   // wait until someone can see it
      document.addEventListener('visibilitychange', function again() {
        if (document.visibilityState === 'hidden') return;
        document.removeEventListener('visibilitychange', again);
        begin();
      });
      return;
    }
    try { prepare(); } catch (err) { showPhoto(); }
  }

  if (img.complete && img.naturalWidth) begin();
  else {
    img.addEventListener('load', begin);
    img.addEventListener('error', showPhoto);
  }
})();
