/* Cari dan saring menu: kata kunci, kategori, dan label (panas, dingin, manis, pedas, best seller).
   Label per menu diatur lewat atribut data-attr di index.html, contoh data-attr="dingin manis". */
(function () {
  'use strict';
  var items = Array.prototype.slice.call(document.querySelectorAll('.item[data-item]'));
  var cats = Array.prototype.slice.call(document.querySelectorAll('.cat'));
  var input = document.getElementById('menu-q');
  if (!items.length || !input) return;
  var clearBtn = document.getElementById('menu-clear');
  var countEl = document.getElementById('menu-count');
  var emptyEl = document.getElementById('menu-empty');
  var emptyQ = document.getElementById('menu-empty-q');
  var resetBtn = document.getElementById('menu-reset');
  var resetInline = document.getElementById('menu-reset-inline');
  var catChips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-cat]'));
  var attrChips = Array.prototype.slice.call(document.querySelectorAll('.fchip[data-attr]'));
  var INFO = window.KST_INFO || {};

  var state = { q: '', cat: 'all', attrs: {} };

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  items.forEach(function (li) {
    var name = li.dataset.item;
    var info = INFO[name] || {};
    var cat = li.closest('.cat');
    var desc = li.querySelector('.item-desc');
    li._cat = cat ? cat.id : '';
    li._attrs = (li.dataset.attr || '').split(/\s+/).filter(Boolean);
    if (li.querySelector('.badge')) li._attrs.push('best');
    li._text = norm([name, desc ? desc.textContent : '', (info.tags || []).join(' '), info.long || '', cat ? cat.querySelector('h3').textContent : '', li._attrs.join(' ')].join(' '));
  });

  function matches(li, tokens) {
    if (state.cat !== 'all' && li._cat !== state.cat) return false;
    for (var a in state.attrs) { if (state.attrs[a] && li._attrs.indexOf(a) === -1) return false; }
    for (var i = 0; i < tokens.length; i++) { if (li._text.indexOf(tokens[i]) === -1) return false; }
    return true;
  }

  function apply() {
    var tokens = norm(state.q).split(/\s+/).filter(Boolean);
    var shown = 0;
    items.forEach(function (li) { var ok = matches(li, tokens); li.hidden = !ok; if (ok) shown++; });
    cats.forEach(function (c) { c.hidden = !c.querySelector('.item:not([hidden])'); });
    var filtered = state.q || state.cat !== 'all' || Object.keys(state.attrs).some(function (k) { return state.attrs[k]; });
    countEl.textContent = filtered ? shown + ' dari ' + items.length + ' menu' : items.length + ' menu';
    resetInline.hidden = !filtered;
    emptyEl.hidden = shown !== 0;
    emptyQ.textContent = state.q ? ' Tidak ada hasil untuk "' + state.q.trim() + '".' : '';
    clearBtn.hidden = !state.q;
  }

  input.addEventListener('input', function () { state.q = input.value; apply(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { input.value = ''; state.q = ''; apply(); }
    if (e.key === 'Enter') input.blur();
  });
  clearBtn.addEventListener('click', function () { input.value = ''; state.q = ''; apply(); input.focus(); });

  catChips.forEach(function (c) {
    c.addEventListener('click', function () {
      state.cat = c.dataset.cat;
      catChips.forEach(function (x) { var on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      apply();
    });
  });
  attrChips.forEach(function (c) {
    c.addEventListener('click', function () {
      var k = c.dataset.attr, on = !state.attrs[k];
      state.attrs[k] = on;
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      apply();
    });
  });
  function resetAll() {
    input.value = ''; state = { q: '', cat: 'all', attrs: {} };
    catChips.forEach(function (x) { var on = x.dataset.cat === 'all'; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    attrChips.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    apply();
  }
  resetBtn.addEventListener('click', resetAll);
  resetInline.addEventListener('click', resetAll);

  apply();
})();
