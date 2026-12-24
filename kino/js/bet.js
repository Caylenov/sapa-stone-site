(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, B = root.dataset.base || '', ru = root.lang === 'ru', calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  var film = $('.film'), cv = $('.stage canvas'), beats = $$('.beat'), go = $$('.go button'), q = $('.qalaq'), t = 0, cur = 0, u = null;
  var seg = function (a, b) { var x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x; };
  function paint() {
    if (u) { u.p.a = seg(.03, .30); u.p.b = seg(.42, .63); u.p.k = seg(.74, .95); u.p.x = t; u.touch(); }
    var n = t < .19 ? 0 : t < .51 ? 1 : t < .80 ? 2 : 3;
    if (n !== cur) { cur = n; beats.forEach(function (b, i) { b.classList.toggle('on', (i >> 1) === n); }); go.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n); }); }
    dark();
  }
  var zone = '', plain = '';
  function dark() { root.classList.toggle('dark', zone ? zone === 'd' : t > .80); }
  function set(v) { t = v; paint(); }
  var st = null;
  if (!calm) st = ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', animation: gsap.fromTo({ v: 0 }, { v: 0 }, { v: 1, ease: 'none', onUpdate: function () { set(this.targets()[0].v); } }), scrub: .5 });
  go.forEach(function (b) { b.addEventListener('click', function () { var v = +b.dataset.t; if (st) window.scrollTo({ top: st.start + (st.end - st.start) * v, behavior: 'smooth' }); else set(v); }); });

  try { u = Ui(cv, [B + 'img/ui-0.webp?v=13', B + 'img/ui-1.webp?v=13', B + 'img/ui-2.webp?v=13'], function () { root.classList.add('gl'); paint(); }); } catch (e) { u = null; }
  if (u) {
    var down = false, a = 0, lx = 0, ly = 0;
    cv.addEventListener('pointermove', function (e) {
      if (t > .30) { q.classList.remove('on'); cv.style.cursor = 'auto'; return; } cv.style.cursor = '';
      if (e.pointerType === 'mouse') { q.classList.add('on'); var na = Math.max(-28, Math.min(28, (e.clientY - ly) * 1.2)); a += (na - a) * .25; q.style.transform = 'translate(' + (e.clientX - 46) + 'px,' + (e.clientY - cv.getBoundingClientRect().top - 30) + 'px) rotate(' + a + 'deg)'; }
      lx = e.clientX; ly = e.clientY; if (e.pointerType === 'mouse' || down) u.stroke(e.clientX, e.clientY); });
    cv.addEventListener('pointerdown', function (e) { down = true; if (t < .30) u.stroke(e.clientX, e.clientY); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { down = false; q.classList.remove('on'); u.lift(); }); });
  }

  /* таң: клинкерден бастап бүкіл үйге дейін алыстаймыз */
  if (!calm) {
    var small = innerWidth <= 760, im = $('.hold img');
    gsap.set(im, { transformOrigin: small ? '50% 60%' : '100% 50%' });
    gsap.timeline({ scrollTrigger: { trigger: '.tan', start: 'top top', end: 'bottom bottom', scrub: .5 } }).fromTo(im, { scale: small ? 1.45 : 1.62 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0).fromTo('.hold h2', { autoAlpha: 0, y: 30, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', ease: 'power2.out', duration: .25 }, .52).fromTo('.hold p', { autoAlpha: 0 }, { autoAlpha: 1, duration: .15 }, .8);
    $$('.alty figure>div').forEach(function (d) { gsap.fromTo(d.firstChild, { scale: 1.12 }, { scale: 1, ease: 'none', clearProps: 'transform', scrollTrigger: { trigger: d, start: 'top bottom', end: 'top 35%', scrub: true, once: true } }); });
  }
  $$('.zh li').forEach(function (l) { ScrollTrigger.create({ trigger: l, start: 'top 72%', onEnter: function () { l.classList.add('lit'); }, onLeaveBack: function () { l.classList.remove('lit'); } }); });
  var zs = [['.tan', 'd'], ['.uiler', 'd'], ['.mat', 'l'], ['.zh', 'd'], ['.otinim', 'l'], ['.end', 'd']].map(function (z) { return { s: z[0], c: z[1], t: ScrollTrigger.create({ trigger: z[0], start: 'top 40px', end: 'bottom 40px', onToggle: zones }) }; });
  function zones() { zone = ''; plain = ''; (zs || []).forEach(function (z) { if (z.t.isActive) { zone = z.c; if (z.s === '.mat' || z.s === '.zh' || z.s === '.uiler' || z.s === '.otinim') plain = z.s; } }); if (!plain) $('.top').classList.remove('away'); dark(); }

  /* мәтінді бөлімдерде шапка төмен түскенде жиналады */
  var top = $('.top'); ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { top.classList.toggle('away', !!plain && s.direction > 0); } });
  /* материал: үлгіні басқанда үйдің өзі өзгереді */
  var M = { w: [['Ақ сылақ', 't-milano', ''], ['Ашық травертин', 's-trav-ashyq', 'm-w-ashyq'], ['Қоңыр травертин', 's-trav-qonyr', 'm-w-qonyr']], k: [['Графит', 't-klinker-grafit', ''], ['Қоңыр', 't-klinker-qonyr', 'm-k-qonyr'], ['Клинкерсіз', '', 'm-k-joq']], c: [['Қара гранит', 't-galaxy-s', ''], ['Қоңыр гранит', 't-tan-s', 'm-c-tan'], ['Сұр гранит', 't-sur-s', 'm-c-sur']] }, S = { w: 0, k: 0, c: 0 }, box = $('.pick'), used = false;
  if (ru) { [['w', ['Белая штукатурка', 'Светлый травертин', 'Коричневый травертин']], ['k', ['Графит', 'Коричневый', 'Без клинкера']], ['c', ['Чёрный гранит', 'Коричневый гранит', 'Серый гранит']]].forEach(function (r) { r[1].forEach(function (n, j) { M[r[0]][j][0] = n; }); }); }
  function file(k) { var f = M[k][S[k]][2]; return k === 'k' && S.k === 2 && S.w ? f + (S.w === 1 ? '-ashyq' : '-qonyr') : f; }
  function lay(k) {
    var b = $('.lay.' + k), f = file(k), old = [].slice.call(b.children), slide = { duration: 520, easing: 'cubic-bezier(.77,0,.175,1)' };
    function clear() { b.replaceChildren.apply(b, [].slice.call(b.children).filter(function (o) { return old.indexOf(o) < 0; })); }
    if (!f) { if (calm || !old.length) { clear(); return; } old.forEach(function (o) { o.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], slide).onfinish = clear; }); return; }
    var i = new Image(); i.alt = '';
    i.onload = function () { if (file(k) !== f) return; b.appendChild(i); if (calm) { clear(); return; } i.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], slide).onfinish = clear; };
    i.src = B + 'img/' + f + '.webp?v=13';
  }
  function pick(k, n) { S[k] = n; $('fieldset[data-k=' + k + '] label:nth-child(' + (n + 1) + ') input', box).checked = true; lay(k); if (k === 'w' && S.k === 2) lay('k'); say(); }
  function say() { $('#send').href = 'https://wa.me/77080115050?text=' + encodeURIComponent(ru ? 'Здравствуйте! Мой вариант с сайта. Стены: ' + M.w[S.w][0] + '. Клинкер: ' + M.k[S.k][0] + '. Цоколь: ' + M.c[S.c][0] + '. Можете рассчитать это для моего дома?' : 'Сәлеметсіз бе! Сайттан таңдағаным. Қабырға: ' + M.w[S.w][0] + '. Клинкер: ' + M.k[S.k][0] + '. Цоколь: ' + M.c[S.c][0] + '. Осыны үйіме есептеп бере аласыз ба?'); }
  $$('fieldset', box).forEach(function (f) { var k = f.dataset.k; M[k].forEach(function (m, n) { var l = document.createElement('label'); l.innerHTML = '<input type="radio" name="' + k + '"' + (n ? '' : ' checked') + '><i style="background:' + (m[1] ? 'url(' + B + 'img/' + m[1] + '.webp) center/cover' : '#e2dcd1') + '"></i><span>' + m[0] + '</span>'; l.firstChild.addEventListener('change', function () { used = true; pick(k, n); }); $('div', f).appendChild(l); }); }); say();
  /* бір рет өзі ауысып көрсетеді: басуға болатыны көрініп тұрсын */
  ScrollTrigger.create({ trigger: '.try', start: 'top 45%', once: true, onEnter: function () { ['m-w-ashyq', 'm-w-qonyr', 'm-k-qonyr', 'm-k-joq', 'm-c-tan', 'm-c-sur'].forEach(function (n) { new Image().src = B + 'img/' + n + '.webp?v=13'; }); setTimeout(function () { if (!used) pick('w', 1); }, 1100); } });
  window.sapaPick = function () { return used ? [M.w[S.w][0], M.k[S.k][0], M.c[S.c][0]].join(', ') : ''; };
  /* WhatsApp белгісі: бірінші экранда, формада және соңында өз батырмасы бар, қалған жерде осы көрінеді */
  var wa = $('.wa'), form = $('.otinim');
  function mark() { var h = innerHeight; wa.classList.toggle('off', film.getBoundingClientRect().bottom > h * .6 || form.getBoundingClientRect().top < h * .75); }
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
  document.fonts && document.fonts.ready.then(function () { ScrollTrigger.refresh(); }); addEventListener('load', function () { ScrollTrigger.refresh(); });
  window.__u = function () { return u; };
})();
