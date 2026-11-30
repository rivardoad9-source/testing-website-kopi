/* Kerumunan kecil yang berjalan di hero. Terinspirasi teknik "walking crowd": lapisan kedalaman,
   arah dan kecepatan acak, daur ulang di tepi layar, dan parallax mengikuti pointer. */
(function () {
  'use strict';
  var band = document.querySelector('.walkers');
  if (!band) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var SKIN = ['#F3CDB0', '#E0AC86', '#C38A62', '#9A6644', '#6E4630'];
  var HAIR = ['#1F1A17', '#3B2A20', '#5B3A24', '#1F1A17', '#2B2B2B', '#8A6A4A'];
  var TOP = ['#1E6FB8', '#7CC4FA', '#FFFFFF', '#0F3B66', '#3B9BE8', '#BFE0FA', '#F2B84B', '#E8846C', '#FFFFFF'];
  var BOTTOM = ['#0E2A47', '#3A5573', '#1E3A5F', '#C9D7E6', '#264B73'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function person(kind) {
    var skin = pick(SKIN), hair = pick(HAIR), top = pick(TOP), bottom = pick(BOTTOM);
    var sleeve = top === '#FFFFFF' ? '#E3EEF8' : top;
    var legs =
      '<g class="lg lg1"><path d="M20 44v32" stroke="' + bottom + '" stroke-width="6.5" stroke-linecap="round"/><ellipse cx="22.5" cy="78.5" rx="5" ry="2.6" fill="#0B2A4A"/></g>' +
      '<g class="lg lg2"><path d="M20 44v32" stroke="' + bottom + '" stroke-width="6.5" stroke-linecap="round"/><ellipse cx="22.5" cy="78.5" rx="5" ry="2.6" fill="#16324F"/></g>';
    var backArm = '<g class="arm arm-b"><path d="M20 24v19" stroke="' + sleeve + '" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="44" r="2.6" fill="' + skin + '"/></g>';
    var frontArm = '<g class="arm arm-f"><path d="M20 24v19" stroke="' + sleeve + '" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="44" r="2.6" fill="' + skin + '"/></g>';
    var extra = '', w = 40, dog = '';
    if (kind === 'cup') {
      frontArm = '<g><path d="M20 24l6 11 6-4" stroke="' + sleeve + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<path d="M29 22h9l-1.4 11h-6.2z" fill="#8B5A2B"/><rect x="28.4" y="20" width="10.2" height="3" rx="1.2" fill="#FFFFFF"/><rect x="29.6" y="26" width="7.6" height="3" fill="#F4F9FF" opacity=".8"/><circle cx="32" cy="32" r="2.6" fill="' + skin + '"/></g>';
    } else if (kind === 'bag') {
      extra = '<path d="M14 22l12 22" stroke="#0B2A4A" stroke-width="1.6"/><rect x="22" y="40" width="13" height="10" rx="2" fill="#0F3B66"/><rect x="22" y="40" width="13" height="3" rx="1" fill="#1E3A5F"/>';
    } else if (kind === 'tote') {
      backArm = '<g class="arm arm-b"><path d="M20 24v19" stroke="' + sleeve + '" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="44" r="2.6" fill="' + skin + '"/>' +
        '<path d="M16 42c0-5 8-5 8 0" stroke="#C9A36B" stroke-width="1.4" fill="none"/><rect x="13" y="42" width="14" height="14" rx="2" fill="#F1E6D2"/><path d="M16 48h8" stroke="#1E6FB8" stroke-width="1.6"/></g>';
    } else if (kind === 'phone') {
      frontArm = '<g><path d="M20 24l7 9-2-11" stroke="' + sleeve + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="23" y="14" width="5" height="8" rx="1.2" fill="#0B2A4A"/><circle cx="25" cy="23" r="2.4" fill="' + skin + '"/></g>';
    } else if (kind === 'dog') {
      w = 74;
      var fur = pick(['#C8955E', '#F1E6D2', '#5B3A24', '#E3C29A']);
      frontArm = '<g><path d="M20 24l7 14" stroke="' + sleeve + '" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="27.5" cy="39.5" r="2.6" fill="' + skin + '"/></g>';
      dog = '<path d="M28 40C40 46 46 52 52 58" stroke="#1E6FB8" stroke-width="1.3" fill="none"/>' +
        '<g class="dog"><g class="dl dl1"><path d="M52 66v11M68 66v11" stroke="' + fur + '" stroke-width="3.4" stroke-linecap="round"/></g>' +
        '<g class="dl dl2"><path d="M56 66v11M64 66v11" stroke="' + fur + '" stroke-width="3.4" stroke-linecap="round" opacity=".85"/></g>' +
        '<ellipse cx="60" cy="64" rx="12" ry="6.5" fill="' + fur + '"/><circle cx="71" cy="57" r="5.5" fill="' + fur + '"/><path d="M68 53l-2-5 5 3z" fill="#3B2A20"/>' +
        '<circle cx="73" cy="56" r="1" fill="#0B2A4A"/><path class="tail" d="M48 62c-4-2-5-6-4-9" stroke="' + fur + '" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>';
    }
    var hairShape = Math.random() < 0.5
      ? '<path d="M12.6 12a7.4 7.4 0 0 1 14.8 0c-3-3-11-3-14.8 0z" fill="' + hair + '"/>'
      : '<path d="M12.4 13a7.6 7.6 0 0 1 15.2-1c0 0-1 4-2 5 0-3-2-5-5-5s-6 1-8 1z" fill="' + hair + '"/><path d="M13 12c-2 6-1 12 1 14" stroke="' + hair + '" stroke-width="3" stroke-linecap="round" fill="none"/>';
    var svg = '<svg viewBox="0 0 ' + w + ' 84" width="' + w + '" height="84">' +
      '<ellipse class="shadow" cx="21" cy="81" rx="11" ry="2.4" fill="#0B2A4A" opacity=".12"/>' +
      '<g class="body">' + legs.replace('lg lg2', 'lg lg2 back') + backArm +
      '<rect x="12.5" y="20" width="15" height="27" rx="6.5" fill="' + top + '"' + (top === '#FFFFFF' ? ' stroke="#CFE5F8" stroke-width="1"' : '') + '/>' +
      extra + '<rect x="17.5" y="16" width="5" height="5" fill="' + skin + '"/><circle cx="20" cy="12" r="7" fill="' + skin + '"/>' + hairShape +
      frontArm + '</g>' + dog + '</svg>';
    return { svg: svg, ratio: w / 40 };
  }


  /* ---------- Pohon di garis horizon: bulat (trembesi), cemara, dan kelapa ---------- */
  var PAL = [['#4DAA86', '#2F8A69', '#8FD3B5'], ['#6BBF9B', '#3F9A78', '#A5E0C6'], ['#3E9B87', '#25795F', '#7FCBB5'], ['#5FA8D9', '#3B83B8', '#A3D0F0']];
  var TRUNK = '#8A6A52';
  function tree(kind, pal) {
    var c1 = pal[0], c2 = pal[1], c3 = pal[2], inner;
    if (kind === 'round') {
      inner = '<rect x="27" y="58" width="6" height="42" rx="2" fill="' + TRUNK + '"/>' +
        '<circle cx="30" cy="36" r="25" fill="' + c1 + '"/><circle cx="16" cy="48" r="14" fill="' + c2 + '"/><circle cx="45" cy="47" r="15" fill="' + c2 + '"/>' +
        '<circle cx="30" cy="50" r="15" fill="' + c1 + '"/><circle cx="23" cy="28" r="10" fill="' + c3 + '" opacity=".55"/>';
    } else if (kind === 'pine') {
      inner = '<rect x="28" y="84" width="4" height="16" fill="' + TRUNK + '"/>' +
        '<path d="M30 40L54 88H6z" fill="' + c2 + '"/><path d="M30 22L50 62H10z" fill="' + c1 + '"/><path d="M30 4L45 36H15z" fill="' + c3 + '"/>';
    } else {
      var leaf = function (d, col) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="4.2" stroke-linecap="round" fill="none"/>'; };
      inner = '<path d="M29 100C32 82 27 62 34 40" stroke="' + TRUNK + '" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
        leaf('M34 40C22 28 10 31 3 42', c2) + leaf('M34 40C46 28 57 32 59 44', c2) + leaf('M34 40C26 24 18 20 10 22', c1) +
        leaf('M34 40C44 24 52 20 58 24', c1) + leaf('M34 40C34 28 34 18 31 8', c3) +
        '<circle cx="33" cy="42" r="2.6" fill="#7A5A44"/><circle cx="37" cy="44" r="2.4" fill="#7A5A44"/>';
    }
    return '<svg viewBox="0 0 60 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + inner + '</svg>';
  }
  var trees = [];
  function buildTrees() {
    band.querySelectorAll('.tree').forEach(function (n) { n.remove(); });
    trees = [];
    var horizon = H * HORIZON, perRow = Math.max(6, Math.round(W / 80));
    [{ row: 0, hs: 0.62, op: 0.6, par: 6, z: 2, blur: 0.6 }, { row: 1, hs: 0.95, op: 0.95, par: 14, z: 4, blur: 0 }].forEach(function (r) {
      for (var i = 0; i < perRow; i++) {
        var kind = pick(['round', 'round', 'pine', 'palm', 'round', 'pine']);
        var h = Math.min(120, horizon * r.hs * (0.78 + Math.random() * 0.22));
        var w = h * 0.6, el = document.createElement('div');
        el.className = 'tree';
        el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px';
        el.style.zIndex = String(r.z); el.style.opacity = r.op;
        if (r.blur) el.style.filter = 'blur(' + r.blur + 'px)';
        el.innerHTML = tree(kind, pick(PAL));
        var svg = el.firstChild;
        svg.style.setProperty('--sw', (5 + Math.random() * 4).toFixed(1) + 's');
        svg.style.setProperty('--sd', (-Math.random() * 6).toFixed(1) + 's');
        band.appendChild(el);
        var x = (i + 0.1 + Math.random() * 0.8) / perRow * (W + 40) - 30 + (r.row ? 18 : -14);
        trees.push({ el: el, x: x, y: horizon + (r.row ? 4 : -3) - h, par: r.par });
      }
    });
  }

  var KINDS = ['cup', 'cup', 'cup', 'bag', 'tote', 'phone', 'plain', 'dog'];
  var HORIZON = 0.30, walkers = [], W = 0, H = 0, mx = 0, smx = 0, running = false, last = performance.now(), raf = 0;

  function place(wk, initial) {
    wk.t = Math.random();                         // 0 = jauh, 1 = dekat
    var size = 30 + wk.t * 46;                     // tinggi relatif ke lebar band
    wk.dir = Math.random() < 0.5 ? 1 : -1;
    wk.speed = (2.2 + Math.random() * 5.5) * (0.55 + 0.45 * wk.t);   // persen lebar per detik
    wk.x = initial ? -6 + Math.random() * 112 : (wk.dir > 0 ? -10 : 110);
    var p = person(pick(KINDS));
    wk.el.innerHTML = '<div class="wk-in">' + p.svg + '</div>';
    var h = size * (H / 230 > 1 ? 1 : Math.max(0.72, H / 230));
    wk.el.style.width = (h / 84 * 40 * p.ratio).toFixed(1) + 'px';
    wk.el.style.height = h.toFixed(1) + 'px';
    wk.el.style.top = (HORIZON * 100 + 2 + wk.t * 52) + '%';
    wk.el.style.zIndex = String(10 + Math.round(wk.t * 90));
    wk.el.style.filter = wk.t < 0.25 ? 'blur(' + ((0.25 - wk.t) * 3).toFixed(2) + 'px)' : '';
    wk.el.style.opacity = (0.55 + wk.t * 0.45).toFixed(2);
    wk.el.style.setProperty('--d', Math.max(0.32, Math.min(0.85, 2.4 / wk.speed)).toFixed(2) + 's');
    wk.el.firstChild.style.transform = 'scaleX(' + wk.dir + ')';
  }

  function measure() { W = band.clientWidth; H = band.clientHeight; }
  function build() {
    measure();
    band.querySelectorAll('.walker').forEach(function (n) { n.remove(); });
    walkers = [];
    buildTrees();
    var n = Math.max(14, Math.min(34, Math.round(W / 22)));
    for (var i = 0; i < n; i++) {
      var el = document.createElement('div');
      el.className = 'walker';
      band.appendChild(el);
      var wk = { el: el };
      place(wk, true);
      walkers.push(wk);
    }
    draw();
  }
  function draw() {
    trees.forEach(function (t) { t.el.style.transform = 'translate3d(' + (t.x - smx * t.par).toFixed(1) + 'px,' + t.y.toFixed(1) + 'px,0)'; });
    walkers.forEach(function (wk) {
      var px = wk.x / 100 * W - smx * wk.t * 26;
      wk.el.style.transform = 'translate3d(' + px.toFixed(1) + 'px,-100%,0)';
    });
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    smx += (mx - smx) * 0.06;
    walkers.forEach(function (wk) {
      wk.x += wk.dir * wk.speed * dt;
      if (wk.x > 112 || wk.x < -12) place(wk, false);
    });
    draw();
    if (running) raf = requestAnimationFrame(frame);
  }
  function setRunning(on) {
    if (reduce) return;
    if (on && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); band.classList.remove('paused'); }
    else if (!on && running) { running = false; cancelAnimationFrame(raf); band.classList.add('paused'); }
  }

  build();
  if (reduce) { band.classList.add('paused'); return; }
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; setRunning(visible && !document.hidden); }).observe(band);
  }
  document.addEventListener('visibilitychange', function () { setRunning(visible && !document.hidden); });
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; }, { passive: true });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var oldW = W; measure(); if (Math.abs(W - oldW) > 60) build(); }, 200); });
  setRunning(true);
})();
