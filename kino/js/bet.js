(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  var film = $('.film'), cv = $('.stage canvas'), beats = $$('.beat'), go = $$('.go button'), q = $('.qalaq'), t = 0, intro = { v: 0 }, cur = 0, u = null;
  var seg = function (a, b) { var x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x; };
  function paint() {
    if (u) { u.p.a = Math.max(intro.v * (1 - seg(0, .05)) + intro.v * seg(0, .05), intro.v + (1 - intro.v) * seg(.03, .30)); u.p.b = seg(.42, .63); u.p.k = seg(.74, .95); u.p.x = t; u.touch(); }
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

  try { u = Ui(cv, ['img/ui-0.webp', 'img/ui-1.webp', 'img/ui-2.webp'], function () { root.classList.add('gl'); paint(); if (!calm) gsap.to(intro, { v: .20, duration: 2.6, delay: .5, ease: 'power2.inOut', onUpdate: paint }); }); } catch (e) { u = null; }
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
    gsap.set(im, { transformOrigin: small ? '40% 62%' : '80% 62%' });
    gsap.timeline({ scrollTrigger: { trigger: '.tan', start: 'top top', end: 'bottom bottom', scrub: .5 } }).fromTo(im, { scale: small ? 2.5 : 2.7 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0).fromTo('.hold h2', { autoAlpha: 0, y: 30, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', ease: 'power2.out', duration: .25 }, .52).fromTo('.hold p', { autoAlpha: 0 }, { autoAlpha: 1, duration: .15 }, .8);
    $$('.stack article>img').forEach(function (i) { gsap.fromTo(i, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'top top', scrub: true } }); });
  }
  $$('.zh li').forEach(function (l) { ScrollTrigger.create({ trigger: l, start: 'top 72%', onEnter: function () { l.classList.add('lit'); }, onLeaveBack: function () { l.classList.remove('lit'); } }); });
  var zs = [['.tan', 'd'], ['.stack', 'd'], ['.mat', 'l'], ['.zh', 'd'], ['.end', 'd']].map(function (z) { return { s: z[0], c: z[1], t: ScrollTrigger.create({ trigger: z[0], start: 'top 40px', end: 'bottom 40px', onToggle: zones }) }; });
  function zones() { zone = ''; plain = ''; (zs || []).forEach(function (z) { if (z.t.isActive) { zone = z.c; if (z.s === '.mat' || z.s === '.zh') plain = z.s; } }); if (!plain) $('.top').classList.remove('away'); dark(); }

  /* мәтінді бөлімдерде шапка төмен түскенде жиналады */
  var top = $('.top'); ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { top.classList.toggle('away', !!plain && s.direction > 0); } });
  /* материал: жаңа қабат қалақпен жағылғандай ашылады */
  var M = { w: [['Milano сылағы', 't-milano', 'w-milano'], ['ашық травертин', 't-trav-ashyq', 'w-trav-ashyq'], ['қоңыр травертин', 't-trav-qonyr', 'w-trav-qonyr']], k: [['графит', 't-klinker-grafit', 'w-klinker-grafit'], ['қоңыр', 't-klinker-qonyr', 'w-klinker-qonyr'], ['керек емес', '', '']], c: [['қара гранит', 't-galaxy-s', 'w-galaxy'], ['қоңыр гранит', 't-tan-s', 'w-tan'], ['сұр гранит', 't-sur-s', 'w-sur']] }, S = { w: 0, k: 0, c: 0 };
  function lay(k) { var m = M[k][S[k]], b = $('.lay.' + k); if (k === 'k') $('.wall').classList.toggle('nok', !m[2]); if (!m[2]) return; var i = new Image(); i.alt = ''; i.onload = function () { b.appendChild(i); var z = calm ? null : i.animate([{ clipPath: 'polygon(0 0,0 0,-12% 100%,-12% 100%)' }, { clipPath: 'polygon(0 0,112% 0,100% 100%,-12% 100%)' }], { duration: 620, easing: 'cubic-bezier(.77,0,.175,1)' }); var f = function () { while (b.children.length > 1 && b.firstChild !== i) b.removeChild(b.firstChild); }; z ? z.onfinish = f : f(); }; i.src = 'img/' + m[2] + '.webp'; }
  function say() { $$('.pick fieldset').forEach(function (f) { $('output', f).textContent = M[f.dataset.k][S[f.dataset.k]][0]; }); $('#send').href = 'https://wa.me/77080115050?text=' + encodeURIComponent('Сәлеметсіз бе! Сайттан таңдағаным: қабырға ' + M.w[S.w][0] + ', клинкер ' + M.k[S.k][0] + ', цоколь ' + M.c[S.c][0] + '. Осыны үйіме есептеп бере аласыз ба?'); }
  $$('.pick fieldset').forEach(function (f) { var k = f.dataset.k; M[k].forEach(function (m, n) { var l = document.createElement('label'); l.title = m[0]; l.innerHTML = '<input type="radio" name="' + k + '"' + (n ? '' : ' checked') + ' aria-label="' + m[0] + '"><i style="' + (m[1] ? 'background-image:url(img/' + m[1] + '.webp)' : 'background:linear-gradient(to top right,#fff 48%,#7b87a3 48.5%,#7b87a3 51.5%,#fff 52%)') + '"></i>'; l.firstChild.addEventListener('change', function () { S[k] = n; lay(k); say(); }); $('div', f).appendChild(l); }); }); say();
  document.fonts && document.fonts.ready.then(function () { ScrollTrigger.refresh(); }); addEventListener('load', function () { ScrollTrigger.refresh(); });
  window.__u = function () { return u; };
})();
