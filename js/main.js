/* Sapa Stone — общий скрипт, без библиотек. Версия 3.
   Без него сайт тоже работает: ссылки WhatsApp готовы в HTML, все фото и все дома видны. */
(function () {
  var WA = '77080115050';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // меню на телефоне
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  }

  // было / проект
  document.querySelectorAll('.ba').forEach(function (box) {
    var r = box.querySelector('input');
    function set() { box.style.setProperty('--x', r.value + '%'); }
    r.addEventListener('input', set); set();
  });

  // схема фасада: пункт списка подсвечивает метку на фото и наоборот
  document.querySelectorAll('[data-anat]').forEach(function (sec) {
    var pins = sec.querySelectorAll('.pin'), items = sec.querySelectorAll('.parts li');
    function on(i) { pins.forEach(function (p, k) { p.classList.toggle('on', k === i); }); items.forEach(function (p, k) { p.classList.toggle('on', k === i); }); }
    items.forEach(function (li, i) { li.addEventListener('mouseenter', function () { on(i); }); li.addEventListener('mouseleave', function () { on(-1); }); });
    pins.forEach(function (p, i) { p.addEventListener('mouseenter', function () { on(i); }); p.addEventListener('mouseleave', function () { on(-1); }); });
  });

  // одно спокойное «проявление» фото при прокрутке; без поддержки или при reduced motion фото сразу видны
  var rev = document.querySelectorAll('.reveal');
  if (rev.length) {
    if (reduce || !('IntersectionObserver' in window)) rev.forEach(function (el) { el.classList.add('in'); });
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -10% 0px' });
      rev.forEach(function (el) { io.observe(el); });
      setTimeout(function () { rev.forEach(function (el) { el.classList.add('in'); }); }, 6000);
    }
  }

  // фильтр домов: тип работы или этажность
  var chips = document.querySelectorAll('.chip');
  if (chips.length) {
    var cards = document.querySelectorAll('.cards .card'), shown = document.querySelector('.shown');
    function apply(f) {
      var n = 0;
      cards.forEach(function (c) {
        var ok = f === 'all' || c.dataset.kind === f || (f === 'fl1' && c.dataset.fl === '1') || (f === 'fl2' && c.dataset.fl === '2');
        c.hidden = !ok; if (ok) n++;
      });
      chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false'); });
      if (shown) shown.textContent = shown.dataset.tpl.replace('{n}', n);
    }
    chips.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.f); }); });
    apply('all');
  }

  // увеличение фото с листанием внутри одной группы (одного дома)
  // окно создаётся при первом открытии из <template>: до этого на странице нет пустого <img>
  var lb = null, img, cap, list = [], idx = 0, lastFocus = null;
  function make() {
    var t = document.getElementById('lb-t');
    lb = t.content.firstElementChild.cloneNode(true);
    document.body.appendChild(lb);
    img = lb.querySelector('img'); cap = lb.querySelector('.lb__c');
    lb.querySelector('.lb__x').addEventListener('click', close);
    lb.querySelector('.lb__p').addEventListener('click', function () { go(-1); });
    lb.querySelector('.lb__n').addEventListener('click', function () { go(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
  }
  function altOf(a) { var i = a.querySelector('img'); return i ? i.alt : (a.dataset.alt || ''); }
  function show() {
    var a = list[idx];
    img.src = a.getAttribute('href'); img.alt = altOf(a);
    cap.textContent = (idx + 1) + ' / ' + list.length;
    lb.classList.toggle('single', list.length < 2);
  }
  function go(d) { if (list.length < 2) return; idx = (idx + d + list.length) % list.length; show(); }
  function close() {
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open'); document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') {   // фокус не уходит из окна
      var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  document.querySelectorAll('a[data-zoom]').forEach(function (a) {
    if (a.hidden) return;
    a.addEventListener('click', function (e) {
      e.preventDefault(); lastFocus = a;
      if (!lb) make();
      var g = a.dataset.gal;
      list = g ? Array.prototype.slice.call(document.querySelectorAll('a[data-zoom][data-gal="' + g + '"]')) : [a];
      idx = Math.max(0, list.indexOf(a));
      show();
      document.body.style.overflow = 'hidden';
      lb.offsetWidth; lb.classList.add('open');
      lb.querySelector(list.length > 1 ? '.lb__n' : '.lb__x').focus();
    });
  });

  // форма: ничего не отправляет на сервер, собирает текст и открывает WhatsApp
  document.querySelectorAll('form.f').forEach(function (f) {
    var err = f.querySelector('.err');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = f.elements.name, ph = f.elements.phone, c = f.elements.city;
      var badName = !n.value.trim(), badPhone = ph.value.replace(/\D/g, '').length < 10;
      n.setAttribute('aria-invalid', badName); ph.setAttribute('aria-invalid', badPhone);
      if (badName || badPhone) { err.textContent = badName ? f.dataset.eName : f.dataset.ePhone; (badName ? n : ph).focus(); return; }
      err.textContent = '';
      var L = f.dataset;
      var text = L.hello + '\n' + L.lName + ': ' + n.value.trim() + '\n' + L.lPhone + ': ' + ph.value.trim() +
        (c.value.trim() ? '\n' + L.lCity + ': ' + c.value.trim() : '') + (L.topic ? '\n' + L.topic : '');
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  });
})();
