/* Wi-Fi interaktif: tap pengunjung atau cangkir kopinya, lalu dia menjawab langkah demi langkah.
   Nama jaringan dan password diambil dari data-ssid dan data-pass di section #wifi. */
(function () {
  'use strict';
  var sec = document.getElementById('wifi');
  if (!sec) return;
  var ssid = sec.dataset.ssid || 'WiFi-Kedai', pass = sec.dataset.pass || '';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var stage = document.getElementById('wifi-stage');
  var chat = sec.querySelector('.wifi-chat');
  var textEl = document.getElementById('wifi-text');
  var srEl = document.getElementById('wifi-sr');
  var sig = sec.querySelector('.wifi-sig');
  var hint = document.getElementById('wifi-hint');
  document.getElementById('wifi-ssid').textContent = ssid;
  document.getElementById('wifi-pass').textContent = pass;

  function track(name) { try { window.va && window.va('event', { name: name }); } catch (e) {} }

  /* Tiap jawaban berupa potongan teks: { t: teks, b: tebal } */
  var LINES = [
    [{ t: 'Halo! Cari Wi-Fi ya? Nama jaringannya ' }, { t: ssid, b: 1 }, { t: '.' }],
    [{ t: 'Password-nya ' }, { t: pass, b: 1 }, { t: '. Huruf kecil semua ya.' }],
    [{ t: 'Sudah nyambung? Kalau belum, matikan lalu nyalakan lagi Wi-Fi di HP-mu.' }],
    [{ t: 'Masih belum bisa? Tanya barista di kasir, mereka siap bantu.' }],
    [{ t: 'Oke, selamat kerja atau santai! Jangan lupa kopinya diminum.' }]
  ];
  var idx = -1, typing = null, timers = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function flash(cls, ms) {
    if (reduce) return;
    stage.classList.remove(cls); void stage.offsetWidth; stage.classList.add(cls);
    later(function () { stage.classList.remove(cls); }, ms);
  }

  function render(segs) {
    textEl.textContent = '';
    var chars = [];
    segs.forEach(function (sg) {
      var wrap = sg.b ? document.createElement('b') : (sg.i ? document.createElement('i') : textEl);
      if (wrap !== textEl) textEl.appendChild(wrap);
      sg.t.split('').forEach(function (c) {
        var s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
        wrap.appendChild(s); chars.push(s);
      });
    });
    return chars;
  }

  function finish() {
    if (!typing) return;
    typing.chars.forEach(function (c) { c.classList.add('on'); });
    typing = null; clearTimers();
    stage.classList.remove('talk');
  }

  function say(segs) {
    var plain = segs.map(function (s) { return s.t; }).join('');
    srEl.textContent = plain;
    var chars = render(segs);
    sig.classList.remove('on');
    chat.classList.remove('pop'); void chat.offsetWidth; if (!reduce) chat.classList.add('pop');
    if (reduce) { chars.forEach(function (c) { c.classList.add('on'); }); sig.classList.add('on'); return; }
    typing = { chars: chars };
    stage.classList.add('talk');
    var i = 0;
    (function step() {
      if (!typing) return;
      if (i < chars.length) { chars[i++].classList.add('on'); typing.t = later(step, 24); }
      else { typing = null; stage.classList.remove('talk'); sig.classList.add('on'); }
    })();
    later(function () { sig.classList.add('on'); }, Math.min(900, chars.length * 24));
  }

  function ask(fromCup) {
    if (hint) hint.classList.add('gone');
    if (typing) { finish(); sig.classList.add('on'); return; }
    idx = (idx + 1) % LINES.length;
    var segs = LINES[idx].slice();
    if (fromCup) segs.unshift({ t: 'Sruput... ahh. ', i: 1 });
    flash('sip', 1100);
    if (fromCup) flash('wob', 750);
    say(segs);
    track('wifi_ask');
  }

  document.getElementById('wifi-person').addEventListener('click', function () { ask(false); });
  document.getElementById('wifi-cup').addEventListener('click', function () { ask(true); });

  sec.querySelectorAll('.wifi-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.dataset.copy === 'ssid' ? ssid : pass;
      function ok() {
        var label = btn.querySelector('span'), old = 'Salin';
        btn.classList.add('done'); label.textContent = 'Tersalin';
        setTimeout(function () { btn.classList.remove('done'); label.textContent = old; }, 1600);
        track('wifi_copy');
      }
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(value).then(ok, function () { fallback(value) && ok(); }); }
      else if (fallback(value)) ok();
    });
  });
  function fallback(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var done = document.execCommand('copy'); ta.remove(); return done;
    } catch (e) { return false; }
  }
})();
