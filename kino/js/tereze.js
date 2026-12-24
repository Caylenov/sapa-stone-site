/* Қалқып шығатын өтінім терезесі. Уақыты осы жерде, секундпен: */
var TEREZE = { birinshi: 15, keiin: 50 };   // бірінші рет; жапқаннан кейін қайта

(function () {
  var d = document.querySelector('.tereze'); if (!d || !d.showModal) return;
  var left = TEREZE.birinshi, last = Date.now(), KEY = 'sapa-otinim', main = document.querySelector('.otinim');
  function sent() { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < 7 * 864e5; } catch (e) { return false; } }
  var stop = sent();                          // өтінім қалдырған адамға 7 күн көрсетпейміз
  document.addEventListener('sapa:otinim', function () { stop = true; try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* жеке режим */ } });

  function busy() {                           // форма толтырып жатса немесе форма көз алдында тұрса, күтеміз
    var a = document.activeElement, r = main.getBoundingClientRect(), h = innerHeight;
    return (a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && a.type !== 'radio') || (r.top < h * .7 && r.bottom > h * .3);
  }
  setInterval(function () {
    var now = Date.now(), dt = Math.min(2, (now - last) / 1000); last = now;
    if (stop || d.open || document.hidden) return;
    left -= dt;
    if (left <= 0 && !busy()) d.showModal();
  }, 500);

  function close() { d.close(); }
  d.addEventListener('close', function () { left = TEREZE.keiin; });
  d.querySelector('.jabu').addEventListener('click', close);
  var down = null;                            // сыртын басса жабылады, бірақ өріс ішінен сүйреп шықса жабылмайды
  d.addEventListener('pointerdown', function (e) { down = e.target; });
  d.addEventListener('click', function (e) { if (e.target === d && down === d) close(); });
})();
