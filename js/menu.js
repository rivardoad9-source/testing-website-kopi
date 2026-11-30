/* Kopi Senja Teduh: smooth scroll (Lenis), preview menu, keranjang, dan checkout WhatsApp. */
(function () {
  'use strict';
  var WA_NUMBER = '6281298723887';
  var STORE = 'kst-cart-v1';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var katalog = root.classList.contains('mode-katalog');
  function track(name, data) { try { window.va && window.va('event', { name: name, data: data || {} }); } catch (e) {} }
  function rp(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      // Sisakan ruang untuk navigasi atas yang menempel.
      var offset = el.classList.contains('cat') ? -76 : (el.tagName === 'SECTION' ? -36 : 0);
      // Mulai dan berhenti lembut; jarak jauh diberi waktu sedikit lebih lama.
      var distance = Math.abs(el.getBoundingClientRect().top + offset);
      lenis.scrollTo(el, {
        offset: offset,
        duration: Math.min(1.5, 0.7 + distance / 7000),
        easing: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
      });
      history.replaceState(null, '', id);
    });
  }
  function lockScroll(on) { if (lenis) { on ? lenis.stop() : lenis.start(); } }

  /* ---------- Judul section muncul per kata ---------- */
  var heads = document.querySelectorAll('.sec-head h2, .promo h2');
  heads.forEach(function (h) {
    var text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(/\s+/).map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
  });
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('split');
    var ho = new IntersectionObserver(function (es) {
      // Cukup sekali, supaya judul tidak hilang saat pengunjung bolak-balik lewat navigasi.
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('split-in'); ho.unobserve(e.target); } });
    }, { threshold: 0.4 });
    heads.forEach(function (h) { ho.observe(h); });
  }

  /* ---------- Data detail menu ---------- */
  var INFO = {
    'Kopi Senja': { art: 'iced', c: ['#E8C9A0', '#B07A4B', '#5A2D0C'], tags: ['Dingin', 'Manis sedang', '16 oz'], long: 'Espresso dua shot, susu segar, dan gula aren cair. Disajikan dingin dengan es batu besar supaya rasanya tidak cepat encer. Pilihan aman untuk yang baru mulai minum kopi.' },
    'Americano': { art: 'hot', c: ['#2B1408'], tags: ['Panas atau dingin', 'Tanpa gula', '12 oz'], long: 'Dua shot espresso yang dipanjangkan dengan air panas. Rasanya bersih, sedikit pahit cokelat di akhir. Bisa minta versi dingin tanpa biaya tambahan.' },
    'Flat White': { art: 'hot', c: ['#B5784A'], latte: true, tags: ['Panas', 'Creamy', '8 oz'], long: 'Espresso dengan susu steam bertekstur halus dan lapisan foam tipis. Lebih pekat dari latte, cocok untuk yang suka rasa kopi tetap terasa.' },
    'V60 Manual Brew': { art: 'pour', c: ['#7A3E12'], tags: ['Panas', 'Single origin', 'Seduh 4 menit'], long: 'Biji pilihan barista hari ini, diseduh manual per cangkir. Tanyakan ke barista asal biji dan catatan rasanya, biasanya buah, cokelat, atau floral.' },
    'Matcha Latte': { art: 'iced', c: ['#F3EAD3', '#A3C47A', '#7FA65A'], tags: ['Dingin', 'Tanpa kopi', 'Manis ringan'], long: 'Matcha bubuk dikocok dengan air panas, lalu dituang di atas susu dingin. Manisnya ringan sehingga rasa teh hijaunya tetap menonjol.' },
    'Teduh Chocolate': { art: 'hot', c: ['#4A2412'], marsh: true, tags: ['Panas', 'Cokelat pekat', 'Sedikit garam'], long: 'Cokelat pekat dengan susu hangat dan sejumput garam laut yang membuat rasa cokelatnya lebih dalam. Teman yang pas untuk sore hujan.' },
    'Spiced Tea Tarik': { art: 'hot', c: ['#C68B59'], foam: true, tags: ['Panas', 'Kayu manis', 'Jahe'], long: 'Teh hitam pekat dan susu yang ditarik sampai berbusa, dengan kayu manis dan jahe. Hangat di tenggorokan tanpa terlalu manis.' },
    'Lemongrass Soda': { art: 'soda', c: ['#F4E9A8'], tags: ['Dingin', 'Tanpa susu', 'Segar'], long: 'Sirup sereh buatan sendiri, perasan lemon, dan soda dingin. Ringan dan segar, cocok untuk siang yang terik.' },
    'Choco Cheese Toast': { art: 'toast', tags: ['Manis', '2 potong', 'Hangat'], long: 'Roti bakar tebal dengan mentega, cokelat leleh, dan keju parut. Renyah di luar, lembut di dalam.' },
    'Nasi Goreng Kampung': { art: 'rice', tags: ['Pedas sedang', 'Telur mata sapi', 'Kerupuk'], long: 'Nasi goreng bumbu rumahan dengan terasi dan cabai, telur mata sapi, dan kerupuk. Porsi mengenyangkan untuk makan siang.' },
    'Honey Banana Fritters': { art: 'fritters', tags: ['Manis', 'Hangat', 'Untuk berbagi'], long: 'Pisang kepok goreng tepung yang renyah, disiram madu hutan. Enak dimakan selagi hangat bersama kopi hitam.' },
    'Almond Croissant': { art: 'croissant', tags: ['Panggang harian', 'Krim almond'], long: 'Croissant mentega berlapis dengan isian krim almond dan taburan almond panggang. Stok terbatas setiap hari.' },
    'Cappuccino': { art: 'hot', c: ['#B5784A'], latte: true, tags: ['Panas', 'Foam tebal', '8 oz'], long: 'Espresso dengan susu steam dan foam yang tebal dan lembut. Lebih ringan dari flat white, cocok untuk pagi hari.' },
    'Caffe Latte': { art: 'iced', c: ['#F0DEC4', '#C69A6B', '#7A4A24'], tags: ['Dingin', 'Creamy', '16 oz'], long: 'Espresso dua shot dengan susu segar dalam jumlah banyak, disajikan dingin di gelas tinggi. Rasa kopinya lembut, cocok untuk yang tidak suka pahit.' },
    'Cold Brew': { art: 'iced', c: ['#C9A27A', '#5A2D0C', '#2B1408'], tags: ['Dingin', 'Tanpa susu', 'Seduh 16 jam'], long: 'Bubuk kopi direndam dalam air dingin selama 16 jam, lalu disaring. Hasilnya bersih, rendah asam, dan manis alami tanpa gula.' },
    'Affogato': { art: 'iced', c: ['#F3EAD3', '#C69A6B', '#5A2D0C'], tags: ['Dessert', 'Manis', 'Dingin'], long: 'Satu scoop es krim vanila disiram espresso panas. Dingin dan panas bertemu dalam satu gelas, enak sebagai penutup makan.' },
    'Lychee Tea': { art: 'iced', c: ['#F6E3A8', '#E8C26A', '#9CC98A'], tags: ['Dingin', 'Tanpa kopi', 'Segar'], long: 'Teh dingin dengan buah leci, irisan lemon, dan daun mint. Wangi dan segar dengan manis yang ringan.' },
    'Thai Tea': { art: 'iced', c: ['#F3D9B1', '#E08A2E', '#8A4A12'], tags: ['Dingin', 'Tanpa kopi', 'Manis'], long: 'Teh Thailand pekat dengan susu dan es batu. Manis, creamy, dan berwarna oranye khas.' },
    'Strawberry Smoothie': { art: 'iced', c: ['#F9D6DC', '#E8707F', '#C23B52'], tags: ['Dingin', 'Tanpa kopi', 'Mengandung susu'], long: 'Stroberi segar diblender dengan yogurt dan es. Kental dan segar.' },
    'Fresh Orange Juice': { art: 'soda', c: ['#FFD27A'], tags: ['Dingin', 'Tanpa kopi', 'Tanpa gula tambahan'], long: 'Jeruk diperas saat dipesan, tanpa gula tambahan. Asam manis alami dan segar.' },
    'French Fries': { art: 'fritters', tags: ['Gurih', 'Untuk berbagi', 'Saus sambal'], long: 'Kentang goreng potong tebal, renyah di luar dan lembut di dalam, disajikan dengan saus sambal dan mayones.' },
    'Chicken Katsu Rice': { art: 'rice', tags: ['Gurih', 'Mengenyangkan', 'Nasi hangat'], long: 'Dada ayam berbalut tepung panko yang digoreng renyah, disajikan dengan nasi hangat, saus katsu, dan salad wortel.' },
    'Mie Goreng Jawa': { art: 'rice', tags: ['Pedas sedang', 'Telur', 'Kerupuk'], long: 'Mie kuning digoreng dengan bumbu Jawa yang manis gurih, dilengkapi telur, kerupuk, dan acar timun. Tingkat pedas bisa diatur.' },
    'Cheesecake': { art: 'croissant', tags: ['Manis', 'Dessert', 'Disajikan dingin'], long: 'Cheesecake panggang bertekstur lembut dengan dasar biskuit renyah dan saus cokelat. Satu potong cukup untuk berdua.' }
  };
  window.KST_INFO = INFO;

  /* ---------- Ilustrasi (SVG) ---------- */
  function art(name, big) {
    var d = INFO[name] || { art: 'hot', c: ['#6F3B1C'] }, c = d.c || [], k = big ? ' class="anim"' : '';
    var steam = '<g class="steam-g"><path class="st s1" d="M84 40c-8-10 8-16 0-28"/><path class="st s2" d="M100 36c-8-10 8-16 0-28"/><path class="st s3" d="M116 40c-8-10 8-16 0-28"/></g>';
    var plate = '<ellipse cx="100" cy="140" rx="78" ry="12" fill="#F3E4C6"/><ellipse cx="100" cy="137" rx="66" ry="9" fill="#FFF8EA"/>';
    var s = '';
    if (d.art === 'iced') {
      s = '<defs><clipPath id="g' + (big ? 'b' : 's') + slug(name) + '"><path d="M62 30h76l-8 108a8 8 0 0 1-8 7H78a8 8 0 0 1-8-7z"/></clipPath></defs>' +
        '<g clip-path="url(#g' + (big ? 'b' : 's') + slug(name) + ')"><rect x="50" y="58" width="100" height="95" fill="' + c[0] + '"/>' +
        '<rect class="layer" x="50" y="88" width="100" height="70" fill="' + c[1] + '" opacity=".9"/>' +
        '<rect x="50" y="122" width="100" height="40" fill="' + c[2] + '" opacity=".85"/>' +
        '<g class="ice"><rect class="cube c1" x="74" y="60" width="20" height="20" rx="4" fill="#fff" opacity=".55"/><rect class="cube c2" x="102" y="68" width="18" height="18" rx="4" fill="#fff" opacity=".45"/><rect class="cube c3" x="86" y="84" width="16" height="16" rx="4" fill="#fff" opacity=".4"/></g></g>' +
        '<path d="M62 30h76l-8 108a8 8 0 0 1-8 7H78a8 8 0 0 1-8-7z" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="3"/>' +
        '<rect x="112" y="6" width="7" height="70" rx="3" transform="rotate(14 115 40)" fill="#92400E"/>' +
        '<path d="M70 40h6l-5 80" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (d.art === 'soda') {
      s = '<path d="M68 26h64v110a8 8 0 0 1-8 8H76a8 8 0 0 1-8-8z" fill="' + c[0] + '" opacity=".75"/>' +
        '<g class="bubbles"><circle class="bb b1" cx="84" cy="120" r="3" fill="#fff"/><circle class="bb b2" cx="100" cy="128" r="2.5" fill="#fff"/><circle class="bb b3" cx="114" cy="118" r="3.5" fill="#fff"/><circle class="bb b4" cx="92" cy="132" r="2" fill="#fff"/></g>' +
        '<circle cx="124" cy="30" r="17" fill="#FDE047" stroke="#CA8A04" stroke-width="3"/><path d="M124 15v30M109 30h30M113 19l22 22M135 19l-22 22" stroke="#CA8A04" stroke-width="1.5"/>' +
        '<path d="M80 6c10 12 2 24 10 38" stroke="#65A30D" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M68 26h64v110a8 8 0 0 1-8 8H76a8 8 0 0 1-8-8z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>';
    } else if (d.art === 'pour') {
      s = steam + '<path d="M60 48h80l-26 34H86z" fill="#F5F5F4" stroke="#D6D3D1" stroke-width="2"/><rect x="84" y="80" width="32" height="6" rx="2" fill="#D6D3D1"/>' +
        '<g class="drops"><circle class="dp d1" cx="100" cy="92" r="3" fill="' + c[0] + '"/><circle class="dp d2" cx="100" cy="92" r="2.5" fill="' + c[0] + '"/></g>' +
        '<path d="M66 100h68v28a18 18 0 0 1-18 18H84a18 18 0 0 1-18-18z" fill="#E7E5E4" opacity=".85" stroke="#fff" stroke-width="2"/>' +
        '<path class="level" d="M68 118h64v10a16 16 0 0 1-16 16H84a16 16 0 0 1-16-16z" fill="' + c[0] + '"/><path d="M134 108h6a8 8 0 0 1 0 16h-6" fill="none" stroke="#D6D3D1" stroke-width="5"/>';
    } else if (d.art === 'toast') {
      s = plate + '<g class="bob"><path d="M52 118c-6-30 4-56 28-56s34 26 28 56z" fill="#E9B872" stroke="#B7791F" stroke-width="3"/><path d="M60 112c-3-20 4-38 20-38s23 18 20 38z" fill="#FBE3B0"/>' +
        '<path d="M96 124c-6-30 4-56 28-56s34 26 28 56z" fill="#E9B872" stroke="#B7791F" stroke-width="3"/><path d="M104 118c-3-20 4-38 20-38s23 18 20 38z" fill="#FBE3B0"/>' +
        '<path d="M66 86c8 6 16-4 24 4M110 92c8 6 16-4 24 4M112 104c8 6 16-4 24 4" stroke="#5B2A0F" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<g fill="#FACC15"><rect x="70" y="96" width="8" height="3" rx="1"/><rect x="118" y="84" width="8" height="3" rx="1"/><rect x="128" y="112" width="8" height="3" rx="1"/><rect x="84" y="104" width="7" height="3" rx="1"/></g></g>';
    } else if (d.art === 'rice') {
      s = steam + '<path d="M40 92h120a60 50 0 0 1-120 0z" fill="#92400E"/><path d="M48 92h104a52 42 0 0 1-104 0z" fill="#B45309" opacity=".4"/>' +
        '<g class="bob"><path d="M50 92c4-26 30-38 50-38s46 12 50 38z" fill="#D97706"/><g fill="#FDE68A" opacity=".7"><circle cx="70" cy="80" r="2"/><circle cx="90" cy="70" r="2"/><circle cx="120" cy="76" r="2"/><circle cx="132" cy="86" r="2"/><circle cx="80" cy="88" r="2"/></g>' +
        '<ellipse cx="104" cy="66" rx="26" ry="16" fill="#FFFBF0"/><circle cx="104" cy="66" r="9" fill="#F59E0B"/>' +
        '<path d="M60 84l8-4M140 80l-6 6" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/></g>';
    } else if (d.art === 'fritters') {
      s = plate + '<g class="bob"><g fill="#D97706" stroke="#92400E" stroke-width="2.5"><path d="M50 122c4-22 26-30 40-24s8 26-8 30-34 6-32-6z"/><path d="M94 116c4-22 26-30 40-24s8 26-8 30-34 6-32-6z"/><path d="M72 100c4-22 26-30 40-24s8 26-8 30-34 6-32-6z"/></g>' +
        '<path class="honey" d="M64 104c10 6 20-6 30 2s22-8 34 0" stroke="#FBBF24" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/></g>';
    } else if (d.art === 'croissant') {
      s = plate + '<g class="bob"><path d="M40 118c6-36 34-56 60-56s54 20 60 56c-12-8-22-10-30-6-8-14-18-20-30-20s-22 6-30 20c-8-4-18-2-30 6z" fill="#E59A3C" stroke="#9A5B13" stroke-width="3"/>' +
        '<path d="M70 98c6-14 18-22 30-22s24 8 30 22M84 88c4-6 10-9 16-9s12 3 16 9" stroke="#9A5B13" stroke-width="2.5" fill="none"/>' +
        '<g fill="#FDF2DF" stroke="#D6B98A" stroke-width="1"><ellipse cx="88" cy="72" rx="5" ry="2.5" transform="rotate(-20 88 72)"/><ellipse cx="104" cy="66" rx="5" ry="2.5" transform="rotate(10 104 66)"/><ellipse cx="118" cy="74" rx="5" ry="2.5" transform="rotate(30 118 74)"/></g></g>';
    } else {
      var top = d.latte ? '<path class="art" d="M100 92c-14-2-18 8-10 12 6 3 12-2 10-8M100 92c14-2 18 8 10 12-6 3-12-2-10-8M100 96v12" stroke="#FFF7E6" stroke-width="3" fill="none" stroke-linecap="round"/>' :
        d.foam ? '<ellipse cx="100" cy="94" rx="40" ry="8" fill="#F1DDC2"/>' :
        d.marsh ? '<g class="bob"><rect x="84" y="86" width="12" height="10" rx="3" fill="#FFF"/><rect x="100" y="88" width="12" height="10" rx="3" fill="#FCE7F3"/><rect x="92" y="82" width="11" height="9" rx="3" fill="#FFF"/></g>' : '';
      s = steam + '<ellipse cx="100" cy="140" rx="70" ry="11" fill="#F3E4C6"/>' +
        '<path d="M52 90h96v20a40 34 0 0 1-96 0z" fill="#FFFFFF" stroke="#E7D3B0" stroke-width="3"/>' +
        '<path d="M146 98h8a14 14 0 0 1 0 28h-12" fill="none" stroke="#E7D3B0" stroke-width="7"/>' +
        '<ellipse cx="100" cy="91" rx="46" ry="9" fill="' + (c[0] || '#6F3B1C') + '"/>' + top;
    }
    return '<svg viewBox="0 0 200 160"' + k + ' role="img" aria-label="Ilustrasi ' + name + '">' + s + '</svg>';
  }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

  /* ---------- Skeleton shimmer: tampil sampai gambar selesai dimuat ---------- */
  function skeleton(box) {
    var im = box && box.querySelector('img');
    if (!im) return;
    if (im.complete && im.naturalWidth) { box.classList.add('img-ready'); return; }
    box.classList.add('skel');
    var done = function () { box.classList.remove('skel'); box.classList.add('img-ready'); };
    im.addEventListener('load', done, { once: true });
    im.addEventListener('error', function () { box.classList.remove('skel'); }, { once: true });
  }
  document.querySelectorAll('.banner, .ig-tiles').forEach(function (b) {
    b.querySelectorAll('img').forEach(function (im) {
      var w = document.createElement('span'); w.className = 'img-box';
      im.parentNode.insertBefore(w, im); w.appendChild(im); skeleton(w);
    });
  });

  /* ---------- Toast kecil dengan aksi ---------- */
  var toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastT;
  function toast(msg, actionLabel, action) {
    clearTimeout(toastT);
    toastEl.innerHTML = '<span class="toast-msg"></span>';
    toastEl.querySelector('.toast-msg').textContent = msg;
    if (actionLabel) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'toast-act'; b.textContent = actionLabel;
      b.onclick = function () { action(); hideToast(); };
      toastEl.appendChild(b);
    }
    toastEl.classList.remove('show'); void toastEl.offsetWidth; toastEl.classList.add('show');
    toastT = setTimeout(hideToast, 3200);
  }
  function hideToast() { toastEl.classList.remove('show'); }

  /* ---------- Salin alamat ---------- */
  var addr = document.querySelector('.addr');
  if (addr && navigator.clipboard) {
    var cp = document.createElement('button');
    cp.type = 'button'; cp.className = 'copy-btn';
    cp.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg><span>Salin alamat</span>';
    addr.appendChild(cp);
    cp.addEventListener('click', function () {
      var text = addr.querySelector('strong').textContent + ', ' + addr.querySelector('span').textContent;
      navigator.clipboard.writeText(text).then(function () {
        cp.classList.add('copied'); cp.querySelector('span').textContent = 'Tersalin';
        toast('Alamat disalin');
        setTimeout(function () { cp.classList.remove('copied'); cp.querySelector('span').textContent = 'Salin alamat'; }, 1800);
      });
    });
  }

  /* ---------- Tombol utama sedikit "tertarik" ke kursor (desktop) ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.hero .btn, .promo .btn, .pv-add, #c-checkout').forEach(function (b) {
      b.classList.add('magnet');
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.setProperty('--mx', (x * 8).toFixed(1) + 'px'); b.style.setProperty('--my', (y * 6).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  /* ---------- State keranjang ---------- */
  var state = { items: {}, name: '', mode: 'pickup', addr: '', note: '' };
  try { if (!katalog) { var saved = JSON.parse(localStorage.getItem(STORE) || 'null'); if (saved && saved.items) state = Object.assign(state, saved); } } catch (e) {}
  function save() { if (katalog) return; try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  /* ---------- Mode katalog: ganti ajakan pesan jadi petunjuk arah ---------- */
  if (katalog) (function () {
    var mapsEl = document.querySelector('#location [data-track="maps"]');
    var mapsHref = mapsEl ? mapsEl.href : '#location';
    var PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    function toMaps(a, label, ev) {
      if (!a) return;
      a.removeAttribute('data-wa'); a.setAttribute('data-track', ev);
      a.href = mapsHref; a.target = '_blank'; a.rel = 'noopener';
      a.classList.remove('btn-wa'); a.classList.add('btn-solid');
      a.innerHTML = PIN + label;
    }
    /* Tombol WhatsApp tetap ada, tapi hanya untuk menghubungi kedai (bukan memesan) */
    var WA_HREF = 'https://wa.me/6281298723887?text=' + encodeURIComponent('Halo Kopi Senja Teduh, saya mau bertanya.');
    var heroWa = document.querySelector('[data-wa="hero"]'), stickyWa = document.querySelector('[data-wa="sticky"]');
    var waIcon = heroWa && heroWa.querySelector('svg') ? heroWa.querySelector('svg').outerHTML : '';
    function contactBtn(ev, cls) {
      var a = document.createElement('a');
      a.className = 'btn btn-wa ' + (cls || ''); a.href = WA_HREF; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('data-track', ev); a.innerHTML = waIcon + 'Hubungi via WhatsApp';
      return a;
    }
    if (heroWa) { var hc = contactBtn('wa_contact_hero', 'wa-mini hero-wa'); var acts = heroWa.parentNode; acts.appendChild(hc); }
    if (mapsEl && mapsEl.parentNode) mapsEl.parentNode.insertBefore(contactBtn('wa_contact_location', 'wa-mini loc-wa'), mapsEl.nextSibling);
    if (heroWa) heroWa.remove(); /* Petunjuk arah sudah ada di chip lokasi dan section Find Us */
    if (stickyWa) {
      stickyWa.removeAttribute('data-wa'); stickyWa.setAttribute('data-track', 'wa_contact_sticky');
      stickyWa.href = WA_HREF; stickyWa.innerHTML = waIcon + 'Hubungi via WhatsApp';
    }
    var promoBtn = document.querySelector('[data-wa="promo"]');
    if (promoBtn) { var pn = document.createElement('p'); pn.className = 'promo-note'; pn.textContent = 'Sebutkan promo ini saat memesan di kedai.'; promoBtn.replaceWith(pn); }
    var hint = document.querySelector('.menu-hint');
    if (hint) { var ad = hint.querySelector('.add'); if (ad) ad.remove(); hint.textContent = 'Tap menu untuk melihat foto dan deskripsinya.'; }
    var sk = document.querySelector('.sticky'); if (sk) sk.setAttribute('aria-label', 'Hubungi via WhatsApp');
  })();

  var rows = {};
  document.querySelectorAll('.item[data-item]').forEach(function (li) {
    var name = li.dataset.item;
    rows[name] = li;
    var thumb = li.querySelector('.thumb');
    var img = li.dataset.thumb || li.dataset.img;
    if (thumb) { thumb.innerHTML = img ? '<img src="' + img + '" alt="" loading="lazy" decoding="async" width="160" height="160">' : art(name, false); skeleton(thumb); }
  });
  Object.keys(state.items).forEach(function (k) { if (!rows[k] || !(state.items[k] > 0)) delete state.items[k]; });
  function price(name) { return parseInt(rows[name].dataset.price, 10); }

  var sticky = document.querySelector('.sticky');
  var bar = document.getElementById('cart-open');
  var heroOut = true, count = 0;
  function updateSticky() {
    sticky.classList.toggle('show', heroOut || count > 0);
    sticky.classList.toggle('has-cart', count > 0);
  }
  var heroCta = document.querySelector('.hero-actions');
  if ('IntersectionObserver' in window && heroCta) {
    new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; updateSticky(); }).observe(heroCta);
  }

  function tick(el) { if (reduce || !el) return; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }

  function setQty(name, q, fromEl, opts) {
    opts = opts || {};
    q = Math.max(0, Math.min(99, q));
    var prev = state.items[name] || 0;
    if (q) state.items[name] = q; else delete state.items[name];
    save();
    if (q > prev) { track('add_to_cart', { item: name }); }
    render();
    if (q > prev && !opts.silent) {
      toast((q - prev) + 'x ' + name + ' masuk keranjang', 'Batal', function () { setQty(name, prev, null, { silent: true }); });
    }
    if (q > prev) {
      tick(rows[name].querySelector('.q-num'));
      if (fromEl) fly(fromEl);
      bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump');
    } else if (q < prev) tick(rows[name].querySelector('.q-num'));
  }

  // Titik kecil terbang dari tombol ke keranjang
  function fly(fromEl) {
    if (reduce || !fromEl.getBoundingClientRect || !bar.animate) return;
    requestAnimationFrame(function () {
      var a = fromEl.getBoundingClientRect(), target = bar.querySelector('.cart-ico') || bar, b = target.getBoundingClientRect();
      if (!b.width) return;
      var dot = document.createElement('span');
      dot.className = 'fly-dot';
      dot.style.left = (a.left + a.width / 2 - 9) + 'px';
      dot.style.top = (a.top + a.height / 2 - 9) + 'px';
      document.body.appendChild(dot);
      var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      dot.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 90) + 'px) scale(1.15)', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.4)', opacity: 0.2 }
      ], { duration: 650, easing: 'cubic-bezier(.3,.6,.4,1)' }).onfinish = function () { dot.remove(); };
    });
  }

  var list = document.getElementById('cart-list');
  function render() {
    var total = 0; count = 0;
    Object.keys(rows).forEach(function (name) {
      var q = state.items[name] || 0, li = rows[name];
      li.classList.toggle('in-cart', q > 0);
      li.querySelector('.q-num').textContent = q;
      li.querySelector('.inc').setAttribute('aria-label', q ? 'Tambah ' + name + ', sekarang ' + q + ' di keranjang' : 'Tambah ' + name + ' ke keranjang');
      count += q; total += q * price(name);
    });
    updateSticky();
    bar.hidden = count === 0;
    document.getElementById('cb-count').textContent = count;
    document.getElementById('cb-items').textContent = count + ' item';
    document.getElementById('cb-total').textContent = rp(total);
    document.getElementById('c-total').textContent = rp(total);
    list.innerHTML = '';
    Object.keys(state.items).forEach(function (name) {
      var q = state.items[name], el = document.createElement('li');
      el.className = 'c-row';
      el.dataset.name = name;
      var photo = rows[name].dataset.thumb || rows[name].dataset.img;
      el.innerHTML = '<span class="c-thumb" aria-hidden="true">' + (photo ? '<img src="' + photo + '" alt="">' : art(name, false)) + '</span>' +
        '<div class="c-info"><p class="c-name"></p><p class="c-unit"></p></div>' +
        '<div class="qty-ctl on"><button type="button" class="q-btn dec"></button><span class="q-num" aria-hidden="true"></span><button type="button" class="q-btn inc"></button></div>';
      el.querySelector('.c-name').textContent = name;
      el.querySelector('.c-unit').textContent = q + ' x ' + rp(price(name)) + ' = ' + rp(q * price(name));
      el.querySelector('.q-num').textContent = q;
      var dec = el.querySelector('.dec'), inc = el.querySelector('.inc');
      dec.innerHTML = rows[name].querySelector('.dec').innerHTML;
      inc.innerHTML = rows[name].querySelector('.inc').innerHTML;
      dec.setAttribute('aria-label', 'Kurangi ' + name + ', sekarang ' + q);
      inc.setAttribute('aria-label', 'Tambah ' + name + ', sekarang ' + q);
      dec.onclick = function () { setQty(name, q - 1); refocus(name, '.dec'); };
      inc.onclick = function () { setQty(name, q + 1); refocus(name, '.inc'); };
      list.appendChild(el);
    });
    var empty = count === 0;
    document.getElementById('cart-empty').hidden = !empty;
    document.getElementById('cart-fields').hidden = empty;
    document.getElementById('c-checkout').disabled = empty;
    document.getElementById('c-clear').hidden = empty;
  }
  function refocus(name, sel) {
    var r = list.querySelector('[data-name="' + (window.CSS && CSS.escape ? CSS.escape(name) : name) + '"] ' + sel);
    if (r) { r.focus(); tick(r.parentNode.querySelector('.q-num')); } else document.getElementById('cart-close').focus();
  }

  /* ---------- Dialog dengan animasi masuk dan keluar ---------- */
  var opener = null;
  function openDialog(dlg, from) {
    opener = from || document.activeElement;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    dlg.classList.remove('closing');
    root.classList.add('sheet-open');
    lockScroll(true);
  }
  function closeDialog(dlg) {
    if (!dlg.open) return;
    if (reduce) return finish();
    dlg.classList.add('closing');
    setTimeout(finish, 260);
    function finish() {
      dlg.classList.remove('closing');
      if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    }
  }
  [document.getElementById('cart-sheet'), document.getElementById('item-sheet')].forEach(function (dlg) {
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeDialog(dlg); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(dlg); });
    dlg.addEventListener('close', function () {
      if (!document.querySelector('dialog[open]')) { root.classList.remove('sheet-open'); lockScroll(false); }
      if (opener && opener.focus && document.contains(opener)) opener.focus();
    });
    dlg.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeDialog(dlg); }); });
  });

  /* ---------- Panel detail menu ---------- */
  var itemSheet = document.getElementById('item-sheet');
  var current = null, pickQty = 1;
  function openItem(name, from) {
    current = name;
    var li = rows[name], info = INFO[name] || {};
    var inCart = state.items[name] || 0;
    pickQty = inCart || 1;
    var vis = itemSheet.querySelector('.pv-visual');
    vis.innerHTML = li.dataset.img ? '<img src="' + li.dataset.img + '" alt="Foto ' + name + '" width="960" height="720" decoding="async">' : art(name, true);
    vis.className = 'pv-visual pv-' + (info.art || 'hot') + (li.dataset.img ? ' has-photo' : '');
    skeleton(vis);
    itemSheet.querySelector('.pv-name').textContent = name;
    var badge = li.querySelector('.badge');
    itemSheet.querySelector('.pv-badge').hidden = !badge;
    itemSheet.querySelector('.pv-cat').textContent = li.closest('.cat').querySelector('h3').firstChild.textContent.trim();
    itemSheet.querySelector('.pv-price').textContent = rp(price(name));
    itemSheet.querySelector('.pv-long').textContent = info.long || li.querySelector('.item-desc').textContent;
    var tags = itemSheet.querySelector('.pv-tags');
    tags.innerHTML = '';
    (info.tags || []).forEach(function (t) { var s = document.createElement('li'); s.textContent = t; tags.appendChild(s); });
    updatePick();
    openDialog(itemSheet, from);
    track('view_item', { item: name });
  }
  function updatePick() {
    itemSheet.querySelector('.pv-qty').textContent = pickQty;
    itemSheet.querySelector('.pv-dec').disabled = pickQty <= (state.items[current] ? 0 : 1);
    var inCart = state.items[current] || 0;
    var btn = itemSheet.querySelector('.pv-add-label');
    if (inCart && pickQty === 0) btn.textContent = 'Hapus dari keranjang';
    else if (inCart) btn.textContent = 'Perbarui · ' + rp(pickQty * price(current));
    else btn.textContent = 'Tambah · ' + rp(pickQty * price(current));
  }
  itemSheet.querySelector('.pv-dec').addEventListener('click', function () { pickQty = Math.max(0, pickQty - 1); updatePick(); tick(itemSheet.querySelector('.pv-qty')); });
  itemSheet.querySelector('.pv-inc').addEventListener('click', function () { pickQty = Math.min(99, pickQty + 1); updatePick(); tick(itemSheet.querySelector('.pv-qty')); });
  itemSheet.querySelector('.pv-add').addEventListener('click', function () {
    var name = current, btn = this;
    closeDialog(itemSheet);
    setTimeout(function () { setQty(name, pickQty, reduce ? null : rows[name].querySelector('.inc')); }, reduce ? 0 : 270);
  });

  Object.keys(rows).forEach(function (name) {
    var li = rows[name];
    li.querySelector('.inc').addEventListener('click', function (e) { e.stopPropagation(); setQty(name, (state.items[name] || 0) + 1, this); });
    li.querySelector('.dec').addEventListener('click', function (e) {
      e.stopPropagation(); setQty(name, (state.items[name] || 0) - 1);
      if (!state.items[name]) li.querySelector('.inc').focus();
    });
    li.querySelector('.item-open').addEventListener('click', function () { openItem(name, this); });
  });

  /* ---------- Panel keranjang dan checkout ---------- */
  var cartSheet = document.getElementById('cart-sheet');
  bar.addEventListener('click', function () { openDialog(cartSheet, bar); track('open_cart'); });
  var fName = document.getElementById('c-name'), fAddr = document.getElementById('c-addr'), fNote = document.getElementById('c-note');
  var addrWrap = document.getElementById('c-addr-wrap');
  fName.value = state.name; fAddr.value = state.addr; fNote.value = state.note;
  document.querySelectorAll('input[name="c-mode"]').forEach(function (r) {
    r.checked = r.value === state.mode;
    r.addEventListener('change', function () {
      state.mode = r.value; save();
      addrWrap.hidden = state.mode !== 'delivery';
      if (!addrWrap.hidden) fAddr.focus();
    });
  });
  addrWrap.hidden = state.mode !== 'delivery';
  [[fName, 'name', 'c-name-err'], [fAddr, 'addr', 'c-addr-err'], [fNote, 'note']].forEach(function (x) {
    x[0].addEventListener('input', function () {
      state[x[1]] = x[0].value; save();
      if (x[2] && x[0].value.trim()) { document.getElementById(x[2]).hidden = true; x[0].removeAttribute('aria-invalid'); }
    });
  });
  document.getElementById('c-clear').addEventListener('click', function () { state.items = {}; save(); render(); document.getElementById('cart-close').focus(); });
  document.getElementById('c-checkout').addEventListener('click', function () {
    var bad = null;
    if (!fName.value.trim()) { document.getElementById('c-name-err').hidden = false; fName.setAttribute('aria-invalid', 'true'); bad = fName; }
    if (state.mode === 'delivery' && !fAddr.value.trim()) { document.getElementById('c-addr-err').hidden = false; fAddr.setAttribute('aria-invalid', 'true'); bad = bad || fAddr; }
    if (bad) { bad.focus(); return; }
    var lines = [], total = 0, i = 1;
    Object.keys(state.items).forEach(function (name) {
      var q = state.items[name], sub = q * price(name); total += sub;
      lines.push((i++) + '. ' + q + 'x ' + name + ' (@' + rp(price(name)) + ') = ' + rp(sub));
    });
    var text = 'Halo Kopi Senja Teduh, saya mau pesan:\n\n' + lines.join('\n') +
      '\n\nTotal: ' + rp(total) +
      '\n\nNama: ' + fName.value.trim() +
      '\n' + (state.mode === 'delivery' ? 'Antar ke: ' + fAddr.value.trim() : 'Ambil di kedai') +
      (fNote.value.trim() ? '\nCatatan: ' + fNote.value.trim() : '') +
      '\n\n(dikirim dari website)';
    var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) {} } else { location.href = url; }
    track('checkout', { items: String(count) });
  });

  /* ---------- Coretan tangan di bawah kata ---------- */
  var SCRIBBLE = '<svg class="scr" viewBox="0 0 223 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1.1 10.4C39.8 5 75.9 2.7 114.9 2c28.8-.5 60.8-1.7 89.3 1.3 5.7.3 10.9 1.3 17.3 2.4"/></svg>';
  document.querySelectorAll('h2[data-scribble]').forEach(function (h) {
    var word = h.dataset.scribble;
    var spans = h.querySelectorAll('.w > span');
    var target = null;
    spans.forEach(function (sp) { if (sp.textContent === word) target = sp; });
    if (!target) {
      // judul belum dipecah per kata
      h.innerHTML = h.innerHTML.replace(word, '<span class="scribble">' + word + '</span>');
      target = h.querySelector('.scribble');
    } else target.classList.add('scribble');
    target.insertAdjacentHTML('beforeend', SCRIBBLE);
  });
  var heroScr = document.querySelector('.scribble[data-draw]');
  if (heroScr) {
    heroScr.insertAdjacentHTML('beforeend', SCRIBBLE);
    setTimeout(function () { heroScr.classList.add('drawn'); }, reduce ? 0 : 900);
  }
  if (reduce || !('IntersectionObserver' in window)) document.querySelectorAll('.scribble').forEach(function (x) { x.classList.add('drawn'); });

  /* ---------- Galeri: marquee + lightbox ---------- */
  var gal = document.querySelector('.gallery');
  if (gal) {
    var gTrack = gal.querySelector('.g-track');
    var originals = Array.prototype.slice.call(gTrack.children);
    originals.forEach(function (b) { skeleton(b.querySelector('.g-item')); });
    // Duplikat untuk loop tanpa ujung (kedua arah)
    originals.forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      c.querySelector('button').tabIndex = -1;
      gTrack.appendChild(c); skeleton(c.querySelector('.g-item'));
    });
    gal.setAttribute('data-lenis-prevent-touch', '');
    var pos = 0, paused = false, resumeT, visibleG = false, lastT = performance.now(), lastSet = -999;
    function half() { return gTrack.scrollWidth / 2; }
    // Posisi dijaga di rentang [off, off + half) supaya selalu ada ruang geser ke kiri dan kanan.
    function off() { return Math.max(0, Math.min(400, half() - gal.clientWidth)); }
    function setPos(x) {
      var h = half(), o = off();
      if (h > 0) { while (x >= o + h) x -= h; while (x < o) x += h; }
      pos = x; gal.scrollLeft = x; lastSet = gal.scrollLeft;
    }
    requestAnimationFrame(function () { setPos(off()); });
    addEventListener('resize', function () { setPos(pos); });
    function pause() { paused = true; clearTimeout(resumeT); }
    function resumeSoon(ms) { clearTimeout(resumeT); resumeT = setTimeout(function () { paused = false; }, ms || 2500); }
    gal.addEventListener('scroll', function () {
      if (Math.abs(gal.scrollLeft - lastSet) < 1.5) return;   // scroll dari script sendiri
      pos = gal.scrollLeft;
      var h = half(), o = off();
      if (h > 0 && (pos < o || pos >= o + h)) setPos(pos);
    }, { passive: true });
    (function loop(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      if (!reduce && !paused && visibleG && !document.hidden) setPos(pos + 28 * dt);
      requestAnimationFrame(loop);
    })(lastT);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visibleG = es[0].isIntersecting; }).observe(gal);
    gal.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pause(); });
    gal.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') resumeSoon(1200); });
    gal.addEventListener('touchstart', function () { pause(); }, { passive: true });
    gal.addEventListener('touchend', function () { resumeSoon(3000); }, { passive: true });
    gal.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { pause(); resumeSoon(2500); } }, { passive: true });
    gal.addEventListener('focusin', pause);
    gal.addEventListener('focusout', function () { resumeSoon(); });
    // Drag dengan mouse
    var dragX = null, dragStart = 0, dragged = false;
    gal.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragX = e.clientX; dragStart = pos; dragged = false; pause();
    });
    window.addEventListener('pointermove', function (e) {
      if (dragX === null) return;
      var dx = e.clientX - dragX;
      if (!dragged && Math.abs(dx) > 5) { dragged = true; gal.classList.add('dragging'); }
      if (dragged) setPos(dragStart - dx);
    });
    window.addEventListener('pointerup', function () {
      if (dragX === null) return;
      dragX = null;
      setTimeout(function () { gal.classList.remove('dragging'); }, 0);
      if (!gal.matches(':hover')) resumeSoon(1500);
    });
    gal.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    // Tombol panah: geser halus satu-dua foto
    function nudge(dir) {
      pause();
      var step = (gTrack.querySelector('li').offsetWidth + 14) * (innerWidth >= 1024 ? 2 : 1) * dir;
      var from = pos, t0 = performance.now(), dur = reduce ? 1 : 520;
      (function anim(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        setPos(from + step * e);
        if (k < 1) requestAnimationFrame(anim); else resumeSoon(3500);
      })(t0);
    }
    var gp = document.querySelector('.g-prev'), gn = document.querySelector('.g-next');
    if (gp) gp.addEventListener('click', function () { nudge(-1); });
    if (gn) gn.addEventListener('click', function () { nudge(1); });
    gal.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1); } });
    var shots = originals.map(function (li) { var im = li.querySelector('img'); return { src: im.getAttribute('src'), alt: im.alt }; });
    var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lb-img'), lbCount = document.getElementById('lb-count'), cur = 0, lbOpener = null;
    function show(i, dir) {
      cur = (i + shots.length) % shots.length;
      lbImg.classList.remove('slide-l', 'slide-r'); void lbImg.offsetWidth;
      lbImg.src = shots[cur].src; lbImg.alt = shots[cur].alt;
      if (dir && !reduce) lbImg.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
      lbCount.textContent = (cur + 1) + ' / ' + shots.length;
    }
    gTrack.addEventListener('click', function (e) {
      var b = e.target.closest('.g-item'); if (!b) return;
      lbOpener = b; show(+b.dataset.i);
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      root.classList.add('sheet-open'); lockScroll(true); track('open_gallery');
    });
    function closeLb() {
      if (!lb.open) return;
      lb.classList.add('closing');
      setTimeout(function () { lb.classList.remove('closing'); if (lb.close) lb.close(); else lb.removeAttribute('open'); }, reduce ? 0 : 200);
    }
    lb.addEventListener('close', function () { root.classList.remove('sheet-open'); lockScroll(false); if (lbOpener) lbOpener.focus(); });
    lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    lb.querySelector('.lb-close').addEventListener('click', closeLb);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1, -1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1, 1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(cur + 1, 1); if (e.key === 'ArrowLeft') show(cur - 1, -1); });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    lb.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  }

  render();
  window.__kst = { state: state, lenis: lenis };
})();
