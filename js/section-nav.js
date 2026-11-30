/* Navigasi atas: tandai bagian yang sedang dilihat dan jaga tombolnya tetap terlihat. */
(function () {
  var nav = document.querySelector('.sitenav');
  if (!nav) return;

  // Bagian yang dihapus dari halaman (misalnya untuk klien tanpa GoFood) ikut hilang dari navigasi.
  var items = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')).filter(function (a) {
    var section = document.querySelector(a.getAttribute('href'));
    if (!section) { a.hidden = true; return false; }
    // data-from: tombol sudah menyala sejak bagian ini, misalnya Lokasi sejak Jam Buka.
    var from = a.getAttribute('data-from');
    a._section = (from && document.querySelector(from)) || section;
    return true;
  });
  if (!items.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = null;
  var pinned = null; // tombol yang baru diklik, dipertahankan sampai pengunjung menggulir sendiri
  var ticking = false;

  var pill = document.createElement('span');
  pill.className = 'navpill';
  pill.setAttribute('aria-hidden', 'true');
  nav.appendChild(pill);
  nav.classList.add('has-pill');

  // animate = false dipakai saat penempatan pertama atau saat ukuran layar berubah.
  function place(animate) {
    if (!current) return;
    pill.style.transition = animate ? '' : 'none';
    pill.style.top = current.offsetTop + 'px';
    pill.style.height = current.offsetHeight + 'px';
    pill.style.width = current.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + current.offsetLeft + 'px)';
  }

  function center(a, animate) {
    nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: animate && !reduce ? 'smooth' : 'auto' });
  }

  function setCurrent(a) {
    if (a === current) return;
    var animate = current !== null;
    current = a;
    items.forEach(function (x) {
      if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
    });
    place(animate);
    center(a, animate);
  }

  function update() {
    ticking = false;
    if (pinned) return setCurrent(pinned);
    var line = nav.offsetHeight + window.innerHeight * 0.25;
    var found = items[0];
    items.forEach(function (a) { if (a._section.getBoundingClientRect().top <= line) found = a; });
    var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    setCurrent(atBottom ? items[items.length - 1] : found);
  }

  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  nav.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    pinned = a;
    setCurrent(a);
  });

  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      if (!(e.target instanceof Node && nav.contains(e.target))) pinned = null;
    }, { passive: true });
  });

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { place(false); request(); });
  // Lebar tombol berubah setelah font selesai dimuat.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(false); });
  update();
})();
