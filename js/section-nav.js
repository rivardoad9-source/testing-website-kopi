/* Navigasi atas: tandai bagian yang sedang dilihat dan jaga tombolnya tetap terlihat. */
(function () {
  var nav = document.querySelector('.sitenav');
  if (!nav) return;

  // Bagian yang dihapus dari halaman (misalnya untuk klien tanpa GoFood) ikut hilang dari navigasi.
  var items = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')).filter(function (a) {
    var section = document.querySelector(a.getAttribute('href'));
    if (!section) { a.hidden = true; return false; }
    a._section = section;
    return true;
  });
  if (!items.length) return;

  var current = null;
  var pinned = null; // tombol yang baru diklik, dipertahankan sampai pengunjung menggulir sendiri
  var ticking = false;

  function setCurrent(a) {
    if (a === current) return;
    current = a;
    items.forEach(function (x) {
      if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
    });
    nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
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
  window.addEventListener('resize', request);
  update();
})();
