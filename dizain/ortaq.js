// Стиль ауыстыру, өтінім формасы және телефондағы төменгі батырма
document.querySelectorAll('[data-sw]').forEach(function (b) {
  var img = b.querySelector('img'), bs = [].slice.call(b.querySelectorAll('button'));
  bs.forEach(function (x) { x.addEventListener('click', function () {
    img.src = 'img/' + x.dataset.src + '.webp'; img.alt = b.dataset.sw + ': ' + x.textContent;
    bs.forEach(function (y) { y.setAttribute('aria-pressed', y === x); });
  }); });
});
document.querySelectorAll('form[data-wa]').forEach(function (f) {
  f.addEventListener('submit', function (e) { e.preventDefault();
    var d = new FormData(f), t = 'Сәлеметсіз бе! Менің атым ' + d.get('at') + ', ' + d.get('qala') + ' қаласынанмын.' + (d.get('ui') ? ' Үйім: ' + d.get('ui') + '.' : '') + ' Фасад жасатқым келеді.';
    window.open('https://wa.me/77080115050?text=' + encodeURIComponent(t), '_blank', 'noopener'); });
});
(function () { var s = document.querySelector('.stick'), h = document.querySelector('.hero,.head,main>section'), e = document.querySelector('.end');
  if (!s || !h || !('IntersectionObserver' in window)) return; var a = true, z = false;
  function set() { s.classList.toggle('on', !a && !z); }
  new IntersectionObserver(function (x) { a = x[0].isIntersecting; set(); }).observe(h);
  if (e) new IntersectionObserver(function (x) { z = x[0].isIntersecting; set(); }).observe(e);
})();
