/*
 * Live portrait for the homepage sidebar.
 *
 * For the first few seconds a tiny neural network learns the photo in the visitor's
 * browser: live-portrait-worker.js trains it, and this file paints its current guess.
 * Then the photo itself fades in. Without JavaScript, or with "reduce motion" turned on,
 * the photo simply shows.
 *
 * Afterwards "Distill" (beside "Replay") distils that network, the teacher, into a student
 * with about 9.5 times fewer parameters. The photo fades back to the teacher's own picture,
 * and the student learns it in a corner inset, from the teacher alone and never from the photo.
 * When it is done the photo returns, and the student stays in its corner.
 *
 * "Grow" hands the portrait to a neural cellular automaton trained offline on the photo
 * (portrait-cells-worker.js, weights in assets/data/portrait-cells.json): 2,000 cells that all run
 * one small rule and see only their neighbours grow the picture from a single cell. Drag across it
 * to wound it, and the cells grow the missing part back. "Photo" brings the photo back.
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
  var SPARAMS = (32 * 12 + 12) + (12 * 12 + 12) + (12 * 3 + 3);  // the student's 591, as in the worker
  var DSTEPS = 40000, DBUDGET_MS = 6000;   // the student is small and fast: let it run about 6 seconds, so the lesson can be watched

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
    if (distillBtn) distillBtn.hidden = !done || !taught;
    if (growBtn) { growBtn.hidden = !done || !taught; regrowBtn.hidden = photoBtn.hidden = true; }
    caption.hidden = false;
  }

  var target, worker, job = 0, t0 = 0, latest = null, queued = false;
  var sg = still.getContext('2d'), frame = sg.createImageData(NX, NY), bg = bloom.getContext('2d');
  var taught = false, distillBtn = null, student = null, stg = null, sframe = null, t1 = 0, slatest = null, squeued = false;
  var growBtn = null, regrowBtn = null, photoBtn = null, grower = null, gcan = null, gctx = null, glatest = null, gqueued = false, growing = false;
  var CELL_PARAMS = 8320;                                       // the rule every cell runs, as in portrait-cells.json

  function start() {
    job++; latest = null;
    stopGrowing();
    box.classList.add('is-live');
    box.classList.remove('is-done', 'is-distill');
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
      taught = true;
      if (distillBtn) distillBtn.textContent = 'Distill';
      say('Your browser just trained a ' + fmt(PARAMS) + '-parameter neural network on this photo.', true,
        'What you saw first was the network\u2019s own picture, after ' + fmt(m.step) + ' training steps; then the photo faded in.');
    }
  }

  // distillation: the student learns the teacher's picture in a corner inset
  function distill() {
    if (!taught) return;
    job++; slatest = null;
    box.classList.remove('is-done');             // the photo fades out; under it is the teacher's own picture
    box.classList.add('is-distill');
    box.style.setProperty('--lp-p', '0');
    stg.clearRect(0, 0, NX, NY);
    say('Distilling: a ' + fmt(SPARAMS) + '-parameter student is learning from the teacher\u2019s picture, never the photo\u2026', false);
    t1 = performance.now();
    worker.postMessage({ kind: 'distill', job: job, seed: (Math.random() * 2147483647) | 0, steps: DSTEPS, budgetMs: DBUDGET_MS });
  }
  function sdraw() {
    squeued = false;
    var m = slatest;
    if (!m || m.job !== job) return;
    var px = m.pixels, d = sframe.data;
    for (var p = 0; p < NPIX; p++) {
      d[4 * p] = px[3 * p]; d[4 * p + 1] = px[3 * p + 1]; d[4 * p + 2] = px[3 * p + 2]; d[4 * p + 3] = 255;
    }
    stg.putImageData(sframe, 0, 0);
    var prog = Math.min(1, Math.max(m.step / DSTEPS, (performance.now() - t1) / DBUDGET_MS));
    box.style.setProperty('--lp-p', prog.toFixed(3));
    var r2 = Math.max(0, m.r2).toFixed(2);
    if (m.done) {
      box.classList.add('is-done');              // the photo comes back; the student stays in its corner
      distillBtn.textContent = 'Distill again';
      say('Distilled: the student has ' + fmt(SPARAMS) + ' parameters, ' + (PARAMS / SPARAMS).toFixed(1) +
        '\u00d7 fewer than its teacher, and matches the teacher\u2019s picture with R\u00b2 = ' + r2 + '.', true,
        'Knowledge distillation: the student never saw the photo. It was trained for ' + fmt(m.step) + ' steps on the teacher\u2019s picture alone.');
    } else {
      say('Distilling: a ' + fmt(SPARAMS) + '-parameter student is learning from the teacher\u2019s picture, never the photo. R\u00b2 = ' + r2 + '\u2026', false);
    }
  }

  // growing: a cellular automaton grows the portrait from one cell, and heals where it is wounded
  function sayGrow(text) {
    status.textContent = text;
    caption.title = 'A neural cellular automaton trained on this photo. Every cell runs the same ' + fmt(CELL_PARAMS) + '-weight rule, sees only its eight neighbours, and grows back what is lost.';
    replay.hidden = distillBtn.hidden = growBtn.hidden = true;
    regrowBtn.hidden = photoBtn.hidden = false;
  }
  function grow() {
    if (!taught) return;
    job++;                                     // any distillation in flight stops drawing
    growing = true;
    box.classList.remove('is-done', 'is-distill');
    box.classList.add('is-grow');
    sayGrow('Growing from one cell: each of these 2,000 cells runs the same ' + fmt(CELL_PARAMS) + '-weight rule and sees only its eight neighbours. Drag across it to wound it; it heals.');
    if (!grower) {
      var src = box.getAttribute('data-worker');
      grower = new Worker(src.replace('live-portrait-worker.js', 'portrait-cells-worker.js'));
      grower.onmessage = function (e) {
        if (e.data.error) { stopGrowing(); box.classList.add('is-done'); return; }
        glatest = e.data;
        if (!gqueued) { gqueued = true; requestAnimationFrame(gdraw); }
      };
      grower.onerror = function () { stopGrowing(); box.classList.add('is-done'); };
      grower.postMessage({ cmd: 'init', url: src.replace('js/live-portrait-worker.js', 'data/portrait-cells.json') });
    } else grower.postMessage({ cmd: 'seed' });
  }
  function gdraw() {
    gqueued = false;
    var m = glatest;
    if (!m || !growing) return;
    if (gcan.width !== m.w) { gcan.width = m.w; gcan.height = m.h; }
    gctx.putImageData(new ImageData(m.frame, m.w, m.h), 0, 0);
  }
  function stopGrowing() {
    if (!growing) return;
    growing = false;
    box.classList.remove('is-grow');
    if (grower) grower.postMessage({ cmd: 'stop' });
  }
  function backToPhoto() {
    stopGrowing();
    box.classList.add('is-done');
    say('Your browser just trained a ' + fmt(PARAMS) + '-parameter neural network on this photo.', true);
  }
  function wound(e) {                          // a drag across the cells wipes them out under the pointer
    var r = box.getBoundingClientRect(), W = gcan.width, H = gcan.height;
    grower.postMessage({ cmd: 'erase', x: (e.clientX - r.left) / r.width * W - 0.5, y: (e.clientY - r.top) / r.height * H - 0.5,
      r: e.pointerType === 'touch' ? 5 : 3.5 });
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

    // the student's corner inset and the two name tags; the caption explains them
    student = document.createElement('span');
    student.className = 'lp-student';
    student.setAttribute('aria-hidden', 'true');
    student.innerHTML = '<canvas width="' + NX + '" height="' + NY + '"></canvas><span class="lp-tag">student \u00b7 ' + fmt(SPARAMS) + '</span>';
    box.appendChild(student);
    var tag = document.createElement('span');
    tag.className = 'lp-tag lp-tag-teacher';
    tag.setAttribute('aria-hidden', 'true');
    tag.textContent = 'teacher \u00b7 ' + fmt(PARAMS);
    box.appendChild(tag);
    stg = student.firstChild.getContext('2d');
    sframe = stg.createImageData(NX, NY);
    if (replay) {
      distillBtn = document.createElement('button');
      distillBtn.type = 'button';
      distillBtn.className = 'lp-replay lp-distill';
      distillBtn.textContent = 'Distill';
      distillBtn.hidden = true;
      replay.parentNode.insertBefore(distillBtn, replay.nextSibling);
      distillBtn.addEventListener('click', distill);

      var mk = function (label, cls, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = cls; b.textContent = label; b.hidden = true;
        b.addEventListener('click', fn);
        return b;
      };
      growBtn = mk('Grow', 'lp-replay lp-distill', grow);
      regrowBtn = mk('Regrow', 'lp-replay', function () { if (grower) grower.postMessage({ cmd: 'seed' }); });
      photoBtn = mk('Photo', 'lp-replay lp-distill', backToPhoto);
      distillBtn.parentNode.insertBefore(growBtn, distillBtn.nextSibling);
      growBtn.parentNode.insertBefore(regrowBtn, growBtn.nextSibling);
      regrowBtn.parentNode.insertBefore(photoBtn, regrowBtn.nextSibling);

      gcan = document.createElement('canvas');
      gcan.className = 'lp-grow';
      gcan.width = 40; gcan.height = 50;
      gcan.setAttribute('aria-hidden', 'true');
      box.appendChild(gcan);
      gctx = gcan.getContext('2d');
      var down = false;
      box.addEventListener('pointerdown', function (e) {
        if (!growing || e.button) return;
        down = true;
        try { box.setPointerCapture(e.pointerId); } catch (err) {}
        wound(e);
        e.preventDefault();
      });
      box.addEventListener('pointermove', function (e) { if (growing && down) wound(e); });
      var up = function () { down = false; };
      box.addEventListener('pointerup', up);
      box.addEventListener('pointercancel', up);
      document.addEventListener('visibilitychange', function () {
        if (grower && growing) grower.postMessage({ cmd: document.visibilityState === 'hidden' ? 'stop' : 'resume' });
      });
    }

    worker = new Worker(box.getAttribute('data-worker'));
    worker.onmessage = function (e) {
      if (e.data.kind === 'distill') {
        slatest = e.data;
        if (!squeued) { squeued = true; requestAnimationFrame(sdraw); }
        return;
      }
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
