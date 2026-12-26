/* Paper cards on the Publications page.
   Cite: copies the card's BibTeX to the clipboard and opens it underneath, so it can also be selected by hand.
   Figure: opens a larger copy that floats above the page; a click, a tap or Escape puts it away. */
(function () {
  'use strict';
  var cards = document.querySelector('.paper-cards');
  if (!cards) return;

  // ---------- Cite ----------
  function flash(btn, text) {
    btn.textContent = text;
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = 'Cite'; }, 1800);
  }
  function selectText(el) {
    var r = document.createRange();
    r.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }
  cards.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.pc-cite');
    if (!btn) return;
    var pre = document.getElementById(btn.getAttribute('aria-controls'));
    if (!pre) return;
    if (!pre.hidden && btn.textContent === 'Cite') {        // a second click folds it away again
      pre.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      return;
    }
    pre.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    var text = pre.textContent.trim();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { flash(btn, 'Copied ✓'); }, function () { selectText(pre); flash(btn, 'Select & copy'); });
    } else {
      selectText(pre);
      flash(btn, 'Select & copy');
    }
  });

  // ---------- figure, enlarged ----------
  var zoom = null, lastFig = null;
  function close() {
    if (!zoom) return;
    zoom.classList.remove('is-open');
    var z = zoom;
    zoom = null;
    setTimeout(function () { if (z.parentNode) z.parentNode.removeChild(z); }, 220);
    document.removeEventListener('keydown', onKey);
    if (lastFig) lastFig.focus();
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  cards.addEventListener('click', function (e) {
    var fig = e.target.closest && e.target.closest('button.pc-fig');
    if (!fig) return;
    var img = fig.querySelector('img');
    if (!img) return;
    lastFig = fig;
    zoom = document.createElement('div');
    zoom.className = 'pc-zoom';
    zoom.setAttribute('role', 'dialog');
    zoom.setAttribute('aria-modal', 'true');
    zoom.setAttribute('aria-label', 'Figure');
    zoom.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="pc-zoom-x" aria-label="Close">×</button>';
    zoom.querySelector('img').src = img.currentSrc || img.src;
    zoom.querySelector('img').alt = img.alt;
    var title = fig.closest('.paper-card').querySelector('.pc-title').textContent;
    zoom.querySelector('figcaption').textContent = fig.getAttribute('data-caption') || title;
    zoom.addEventListener('click', close);
    document.body.appendChild(zoom);
    requestAnimationFrame(function () { if (zoom) zoom.classList.add('is-open'); });
    zoom.querySelector('.pc-zoom-x').focus();
    document.addEventListener('keydown', onKey);
  });
})();
