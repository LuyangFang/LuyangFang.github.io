/* The 404 page "imputes" the page that was asked for.
   Every real page on the site (window.NF_PAGES, written by Jekyll into _pages/404.md) is scored by the
   Jaccard similarity of character trigrams between the missing address (whole, or any one word of it) and
   the page's address, title or a few everyday names for it (ALIASES), whichever is closest.
   A softmax with a small temperature turns the scores into weights, and the three heaviest pages are
   shown as imputations, with their weights renormalised to sum to one. */
(function () {
  'use strict';
  var pages = window.NF_PAGES, box = document.querySelector('.nf');
  if (!box || !pages || !pages.length) return;

  var asked = location.pathname;
  try { asked = decodeURIComponent(asked); } catch (e) {}
  var words = asked.replace(/\.html?$/i, '').replace(/[^A-Za-z0-9]+/g, ' ').trim();

  function grams(s) {
    var t = ' ' + String(s).toLowerCase().replace(/\.html?$/, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ', g = {};
    for (var i = 0; i + 3 <= t.length; i++) g[t.substr(i, 3)] = 1;
    return g;
  }
  function jaccard(a, b) {
    var both = 0, all = 0, k;
    for (k in a) { all++; if (b[k]) both++; }
    for (k in b) if (!a[k]) all++;
    return all ? both / all : 0;
  }

  var ALIASES = {                                 // what people type when they look for these pages
    '/': 'home about index bio',
    '/publication/': 'papers publications pubs articles research cv resume preprints',
    '/activities/': 'talks presentations awards service news reviewing',
    '/teaching/': 'teaching courses classes ta',
    '/software/': 'software code packages github tools',
    '/contact/': 'contact email address office',
    '/playground/': 'playground toys games demos fun',
    '/playground/calibration.html': 'calibration quiz calibrated confidence uncertainty brier',
    '/playground/rl-pet.html': 'pet rl agent reinforcement creature',
    '/playground/trial.html': 'trial clinical study satire',
    '/playground/live-rct.html': 'rct randomized ab test sequential'
  };
  var queries = [words].concat(words.split(' ').filter(function (w) { return w.length >= 2 && w !== words; })).map(grams);
  var seen = {};
  var scored = pages.filter(function (p) {        // one entry per address
    if (seen[p.url]) return false;
    seen[p.url] = true;
    return true;
  }).map(function (p) {
    var names = [p.url, p.title].concat((ALIASES[p.url] || '').split(' ')).filter(Boolean).map(grams);
    var s = 0;
    queries.forEach(function (q) { names.forEach(function (n) { s = Math.max(s, jaccard(q, n)); }); });
    return { p: p, s: s };
  });
  var T = 0.25, top = Math.max.apply(null, scored.map(function (x) { return x.s; }));
  scored.forEach(function (x) { x.w = Math.exp((x.s - top) / T); });
  scored.sort(function (a, b) { return b.w - a.w || a.p.title.length - b.p.title.length; });
  var imps = scored.slice(0, 3), z = 0;
  imps.forEach(function (x) { z += x.w; });

  var list = box.querySelector('.nf-imps');
  list.textContent = '';
  list.classList.add('is-weighted');
  imps.forEach(function (x) {
    var w = x.w / z, li = document.createElement('li');
    li.innerHTML = '<span class="nf-bar" aria-hidden="true"><span></span></span><span class="nf-w"></span><a></a><code></code>';
    li.querySelector('.nf-bar span').style.width = (w * 100).toFixed(1) + '%';
    li.querySelector('.nf-w').textContent = w.toFixed(2);
    var a = li.querySelector('a');
    a.href = x.p.url;
    a.textContent = x.p.title;
    li.querySelector('code').textContent = x.p.url;
    li.setAttribute('aria-label', x.p.title + ', weight ' + w.toFixed(2));
    list.appendChild(li);
  });

  if (words) {
    box.querySelector('.nf-path').textContent = asked;
    box.querySelector('.nf-ask').hidden = false;
  }
  box.querySelector('.nf-h').hidden = false;
  var note = box.querySelector('.nf-note');
  note.textContent = top < 0.12
    ? 'None of them is a confident match: with this little information the posterior is nearly flat.'
    : 'Weights: a softmax over trigram similarity between your address and every page on this site.';
  note.hidden = false;
})();
