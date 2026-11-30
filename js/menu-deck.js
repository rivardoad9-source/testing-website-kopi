/* Kartu menu bergilir: tumpukan kartu dari semua menu, berganti otomatis, bisa digeser dan ditap.
   Kartu dibuat dari daftar menu di halaman, jadi otomatis ikut kalau menu ditambah atau diganti. */
(function () {
  'use strict';
  var stage = document.getElementById('deck-stage');
  if (!stage) return;
  var deck = document.getElementById('deck');
  var countEl = document.getElementById('dk-count');
  var pauseBtn = document.getElementById('dk-pause');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTERVAL = 3800;

  /* Urutan diselang-seling antar kategori supaya kartu terasa bervariasi */
  var groups = Array.prototype.slice.call(document.querySelectorAll('.cat')).map(function (c) {
    return Array.prototype.slice.call(c.querySelectorAll('.item[data-item][data-img]'));
  });
  var list = [], longest = Math.max.apply(null, groups.map(function (g) { return g.length; }).concat(0));
  for (var r = 0; r < longest; r++) groups.forEach(function (g) { if (g[r]) list.push(g[r]); });
  var n = list.length;
  if (!n) { deck.hidden = true; return; }

  function rp(v) { return 'Rp ' + Number(v).toLocaleString('id-ID'); }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  var cards = list.map(function (li) {
    var name = li.dataset.item, price = li.dataset.price;
    var desc = li.querySelector('.item-desc'), cat = li.closest('.cat');
    var catLabel = cat && cat.querySelector('h3 span') ? cat.querySelector('h3 span').textContent : '';
    var best = !!li.querySelector('.badge');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dcard';
    b.setAttribute('aria-label', 'Lihat detail ' + name + ', ' + rp(price));
    b.innerHTML = '<img alt="" decoding="async" width="960" height="720" data-src="' + esc(li.dataset.img) + '">' +
      (catLabel ? '<span class="dc-tag">' + esc(catLabel) + '</span>' : '') +
      (best ? '<span class="dc-badge">Best Seller</span>' : '') +
      '<span class="dc-info"><span><span class="dc-name">' + esc(name) + '</span>' +
      (desc ? '<span class="dc-desc">' + esc(desc.textContent) + '</span>' : '') + '</span>' +
      '<span class="dc-price">' + rp(price) + '</span></span>';
    b.addEventListener('click', function () {
      if (moved) return;
      var open = li.querySelector('.item-open');
      if (open) open.click();
    });
    stage.appendChild(b);
    return b;
  });

  var cur = 0;
  function layout() {
    cards.forEach(function (c, i) {
      var d = (i - cur + n) % n;
      var pos = d === 0 ? '0' : d === 1 ? '1' : d === 2 ? '2' : (d === n - 1 && n > 3) ? 'out' : 'hide';
      c.dataset.pos = pos;
      var img = c.querySelector('img');
      if (pos !== 'hide' && !img.getAttribute('src')) img.src = img.dataset.src;
      var front = pos === '0';
      c.tabIndex = front ? 0 : -1;
      if (front) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    });
    /* Muat lebih dulu satu kartu setelah yang terlihat */
    var ahead = cards[(cur + 3) % n].querySelector('img');
    if (!ahead.getAttribute('src')) ahead.src = ahead.dataset.src;
    countEl.textContent = (cur + 1) + ' / ' + n;
  }
  function go(step) {
    var hadFocus = stage.contains(document.activeElement);
    cur = (cur + step + n) % n;
    layout();
    if (hadFocus) cards[cur].focus({ preventScroll: true });
  }

  /* Putar otomatis: berhenti saat dijeda, disentuh, di-hover, difokus, atau tidak terlihat */
  var userPaused = reduce, hover = false, inView = false, timer = null;
  function running() { return !userPaused && !hover && inView && !document.hidden && !dragging; }
  function schedule() {
    clearTimeout(timer);
    if (running()) timer = setTimeout(function () { go(1); schedule(); }, INTERVAL);
    stage.setAttribute('aria-live', running() ? 'off' : 'polite');
  }
  function setPaused(p) {
    userPaused = p;
    pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
    pauseBtn.setAttribute('aria-label', p ? 'Putar otomatis' : 'Jeda putar otomatis');
    schedule();
  }
  pauseBtn.addEventListener('click', function () { setPaused(!userPaused); });
  document.getElementById('dk-prev').addEventListener('click', function () { go(-1); schedule(); });
  document.getElementById('dk-next').addEventListener('click', function () { go(1); schedule(); });
  stage.addEventListener('mouseenter', function () { hover = true; schedule(); });
  stage.addEventListener('mouseleave', function () { hover = false; schedule(); });
  deck.addEventListener('focusin', function () { hover = true; schedule(); });
  deck.addEventListener('focusout', function () { hover = false; schedule(); });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { go(1); schedule(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { go(-1); schedule(); e.preventDefault(); }
  });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(stage);
  } else { inView = true; }

  /* Geser kartu depan ke kiri atau kanan */
  var dragging = false, moved = false, sx = 0, sy = 0, dx = 0, pid = null;
  stage.addEventListener('pointerdown', function (e) {
    var c = cards[cur];
    if (e.button !== 0 || !c.contains(e.target)) return;
    dragging = true; moved = false; sx = e.clientX; sy = e.clientY; dx = 0; pid = e.pointerId;
    schedule();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerId !== pid) return;
    dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) {
      moved = true; cards[cur].classList.add('dragging');
      try { stage.setPointerCapture(pid); } catch (er) {}
    }
    if (moved) cards[cur].style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)';
  });
  function end(e) {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false;
    var c = cards[cur];
    c.classList.remove('dragging'); c.style.transform = '';
    if (moved && Math.abs(dx) > 70) go(dx < 0 ? 1 : -1);
    setTimeout(function () { moved = false; }, 0);
    schedule();
  }
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  if (reduce) setPaused(true);
  layout();
  schedule();
})();
