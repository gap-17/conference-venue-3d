/* 会场实例图集：分类浏览 + 大图查看 */
(function () {
  'use strict';

  var DATA = window.VenueGallery;
  if (!DATA) return;

  var overlay = document.getElementById('gallery');
  var tabsEl = document.getElementById('galleryTabs');
  var gridEl = document.getElementById('galleryGrid');
  var scrollEl = document.getElementById('galleryScroll');
  var closeBtn = document.getElementById('galleryClose');
  var stripEl = document.getElementById('galleryStrip');
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbTitle = document.getElementById('lbTitle');
  var lbDesc = document.getElementById('lbDesc');
  var lbCat = document.getElementById('lbCat');
  var lbCount = document.getElementById('lbCount');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbClose = document.getElementById('lbClose');
  if (!overlay || !tabsEl || !gridEl) return;

  var catName = {};
  DATA.categories.forEach(function (c) { catName[c.id] = c.name; });

  var activeCat = 'all';
  var list = [];
  var lbIndex = -1;
  var lastFocus = null;

  function thumb(n) { return 'assets/gallery/thumb/' + ('0' + n).slice(-2) + '.webp'; }
  function full(n) { return 'assets/gallery/full/' + ('0' + n).slice(-2) + '.webp'; }
  function pad(n) { return ('0' + n).slice(-2); }

  function filtered() {
    return DATA.items.filter(function (it) {
      return activeCat === 'all' || it.cat === activeCat;
    });
  }

  function renderTabs() {
    var html = '<button type="button" class="' + (activeCat === 'all' ? 'active' : '') +
      '" data-cat="all">全部 <em>' + DATA.items.length + '</em></button>';
    DATA.categories.forEach(function (c) {
      html += '<button type="button" class="' + (activeCat === c.id ? 'active' : '') +
        '" data-cat="' + c.id + '">' + c.name + ' <em>' + c.count + '</em></button>';
    });
    tabsEl.innerHTML = html;
  }

  function renderGrid() {
    list = filtered();
    var html = '';
    list.forEach(function (it) {
      html += '<button type="button" class="g-card' + (it.wide ? ' wide' : '') + '" data-n="' + it.n + '">' +
        '<span class="g-thumb"' + (it.bg ? ' style="background:' + it.bg + '"' : '') +
        '><img src="' + thumb(it.n) + '" alt="' + esc(it.title) +
        '" loading="lazy" decoding="async"><span class="g-no">' + pad(it.n) + '</span>' +
        '<span class="g-zoom" aria-hidden="true">查看大图</span></span>' +
        '<span class="g-meta"><span class="g-cat">' + esc(catName[it.cat] || '') + '</span>' +
        '<strong>' + esc(it.title) + '</strong><span class="g-desc">' + esc(it.desc) + '</span></span>' +
        '</button>';
    });
    gridEl.innerHTML = html;
    gridEl.classList.toggle('single-row', list.length <= 3);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function open(cat) {
    activeCat = cat && (cat === 'all' || catName[cat]) ? cat : 'all';
    renderTabs();
    renderGrid();
    if (scrollEl) scrollEl.scrollTop = 0;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-open');
    document.dispatchEvent(new CustomEvent('venue:gallery-open'));
    lastFocus = document.activeElement;
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    hideLightbox();
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gallery-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  function isOpen() { return overlay.classList.contains('open'); }

  function indexOfN(n) {
    for (var i = 0; i < list.length; i++) if (list[i].n === n) return i;
    return -1;
  }

  function showLightbox(i) {
    if (!list.length) return;
    if (i < 0) i = list.length - 1;
    if (i >= list.length) i = 0;
    lbIndex = i;
    var it = list[i];
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    lbImg.classList.add('loading');
    lbImg.src = full(it.n);
    lbImg.alt = it.title;
    lbTitle.textContent = it.title;
    lbDesc.textContent = it.desc;
    lbCat.textContent = catName[it.cat] || '设计实例';
    lbCount.textContent = pad(i + 1) + ' / ' + pad(list.length);
    [list[(i + 1) % list.length], list[(i - 1 + list.length) % list.length]].forEach(function (nIt) {
      if (!nIt) return;
      var pre = new Image();
      pre.src = full(nIt.n);
    });
  }

  function hideLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lbIndex = -1;
  }

  function step(d) {
    if (lbIndex < 0) return;
    showLightbox(lbIndex + d);
  }

  /* ---------------- 事件 ---------------- */
  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cat]');
    if (!b) return;
    activeCat = b.getAttribute('data-cat');
    renderTabs();
    renderGrid();
    if (scrollEl) scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
  });

  gridEl.addEventListener('click', function (e) {
    var card = e.target.closest('.g-card');
    if (!card) return;
    showLightbox(indexOfN(parseInt(card.getAttribute('data-n'), 10)));
  });

  lbImg.addEventListener('load', function () { lbImg.classList.remove('loading'); });
  lbImg.addEventListener('error', function () { lbImg.classList.remove('loading'); });
  lbPrev.addEventListener('click', function () { step(-1); });
  lbNext.addEventListener('click', function () { step(1); });
  lbClose.addEventListener('click', hideLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) hideLightbox();
  });
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (lightbox.classList.contains('open')) hideLightbox();
      else close();
      return;
    }
    if (lightbox.classList.contains('open')) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    }
  });

  /* ---------------- 入口页精选条 ---------------- */
  if (stripEl) {
    var html = '';
    DATA.featured.forEach(function (n) {
      var it = DATA.items.filter(function (x) { return x.n === n; })[0];
      if (!it) return;
      html += '<button type="button" class="g-feature" data-n="' + it.n + '" data-cat="' + it.cat + '">' +
        '<img src="' + thumb(it.n) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async">' +
        '<span class="g-feature-meta"><em>' + esc(catName[it.cat]) + '</em><strong>' +
        esc(it.title) + '</strong></span></button>';
    });
    stripEl.innerHTML = html;
    stripEl.addEventListener('click', function (e) {
      var b = e.target.closest('.g-feature');
      if (!b) return;
      var cat = b.getAttribute('data-cat');
      var n = parseInt(b.getAttribute('data-n'), 10);
      open(cat);
      var i = indexOfN(n);
      if (i >= 0) showLightbox(i);
    });
  }

  /* ---------------- 入口按钮 ---------------- */
  var openAllBtn = document.getElementById('galleryLink');
  var openAllBtn2 = document.getElementById('galleryOpen2');
  if (openAllBtn) openAllBtn.addEventListener('click', function () { open('all'); });
  if (openAllBtn2) openAllBtn2.addEventListener('click', function () { open('all'); });

  /* ---------------- 暴露接口 ---------------- */
  window.Venue = window.Venue || {};
  window.Venue.gallery = {
    open: open,
    close: close,
    isOpen: isOpen,
    show: function (n) {
      var it = DATA.items.filter(function (x) { return x.n === n; })[0];
      if (!it) return;
      open(it.cat);
      var i = indexOfN(n);
      if (i >= 0) showLightbox(i);
    }
  };
})();
