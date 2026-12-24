/* Өтінім формасы. data-endpoint толтырылса, өтінім Bitrix-ке кетеді; бос болса, WhatsApp дайын хабарламамен ашылады. */
document.querySelectorAll('form[data-endpoint]').forEach(function (f) {
  var ru = document.documentElement.lang === 'ru', $ = function (s) { return f.querySelector(s); };
  var S = ru ? {
    name: 'Напишите имя', phone: 'Проверьте номер: нужно 11 цифр, начиная с +7 7', city: 'Выберите город', wait: 'Отправляем…',
    done: 'Спасибо, {n}! Заявка у нас.', more: 'Пришлите фото дома в WhatsApp, так расчёт пойдёт быстрее.', photo: 'Отправить фото',
    fail: 'Заявка не ушла. Отправьте её в WhatsApp, всё уже заполнено.', often: 'Слишком много попыток. Напишите нам в WhatsApp.', wa: 'Отправить в WhatsApp',
    text: 'Здравствуйте! Меня зовут {n}, {c}. Хочу сделать фасад.', tel: ' Мой номер: {t}.', pick: ' Материалы: {p}.', opened: 'WhatsApp открылся. Нажмите там «Отправить».', again: 'Открыть ещё раз'
  } : {
    name: 'Атыңызды жазыңыз', phone: 'Нөмірді тексеріңіз: +7 7-ден басталатын 11 сан', city: 'Қаланы таңдаңыз', wait: 'Жіберіліп жатыр…',
    done: 'Рақмет, {n}! Өтініміңіз келді.', more: 'Үйдің суретін WhatsApp-қа жіберсеңіз, тезірек есептейміз.', photo: 'Суретін жіберу',
    fail: 'Өтінім кетпеді. WhatsApp-қа жіберіңіз, бәрі толтырылып тұр.', often: 'Тым көп рет жіберілді. WhatsApp-қа жазыңыз.', wa: 'WhatsApp-қа жіберу',
    text: 'Сәлеметсіз бе! Менің атым {n}, {c}. Фасад жасатқым келеді.', tel: ' Нөмірім: {t}.', pick: ' Материалдар: {p}.', opened: 'WhatsApp ашылды. Сол жерде «Жіберу» батырмасын басыңыз.', again: 'WhatsApp-ты қайта ашу'
  };
  var btn = $('button[type=submit]'), say = $('.say'), label = btn.textContent, busy = false;

  /* жарнама белгісі: бірінші кіргенде сақталады */
  var U = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'], q = new URLSearchParams(location.search), utm = {};
  try { utm = JSON.parse(sessionStorage.getItem('utm') || '{}'); } catch (e) { utm = {}; }
  U.forEach(function (k) { if (q.get(k)) utm[k] = q.get(k).slice(0, 120); });
  try { sessionStorage.setItem('utm', JSON.stringify(utm)); } catch (e) { /* жеке режим */ }

  function digits(v) { var d = v.replace(/\D/g, ''); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; }
  f.phone.addEventListener('blur', function () { var d = digits(f.phone.value); if (/^77\d{9}$/.test(d)) f.phone.value = '+7 ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7, 9) + ' ' + d.slice(9); });
  function err(k, on) { var i = f[k], e = document.getElementById(i.getAttribute('aria-describedby')); i.setAttribute('aria-invalid', on ? 'true' : 'false'); e.textContent = on ? S[k] : ''; }
  ['name', 'phone', 'city'].forEach(function (k) { f[k].addEventListener(k === 'city' ? 'change' : 'input', function () { if (f[k].getAttribute('aria-invalid') === 'true') err(k, !valid(k)); }); });
  function valid(k) { var v = f[k].value.trim(); return k === 'name' ? v.length > 1 : k === 'phone' ? /^77\d{9}$/.test(digits(v)) : !!v; }
  function pick() { return window.sapaPick ? window.sapaPick() : ''; }
  function wa(full) { var p = pick(), c = f.city.options[f.city.selectedIndex].text; return 'https://wa.me/77080115050?text=' + encodeURIComponent(S.text.replace('{n}', f.name.value.trim()).replace('{c}', c) + (full ? S.tel.replace('{t}', f.phone.value.trim()) : '') + (p ? S.pick.replace('{p}', p) : '')); }
  function panel(title, text, link, href) {
    document.dispatchEvent(new Event('sapa:otinim'));
    var b = document.createElement('div'), h = document.createElement('h3'), t = document.createElement('p'), a = document.createElement('a');
    b.className = 'bitti'; b.tabIndex = -1; h.textContent = title; t.textContent = text; a.className = 'btn'; a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = document.querySelector('.wa svg').outerHTML; a.append(link);
    b.append(h, t, a); f.hidden = true; f.after(b); b.focus({ preventScroll: true });
  }
  function fail(m) { say.textContent = ''; var a = document.createElement('a'); a.href = wa(true); a.target = '_blank'; a.rel = 'noopener'; a.textContent = S.wa; say.append(m + ' ', a); }

  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; say.textContent = '';
    var bad = ['name', 'phone', 'city'].filter(function (k) { var no = !valid(k); err(k, no); return no; });
    if (bad.length) { f[bad[0]].focus(); return; }
    var name = f.name.value.trim(), url = f.dataset.endpoint;
    if (!url) { window.open(wa(true), '_blank', 'noopener'); panel(S.done.split('!')[0].replace('{n}', name) + '!', S.opened, S.again, wa(true)); return; }
    busy = true; btn.disabled = true; btn.textContent = S.wait;
    var body = Object.assign({ name: name, phone: f.phone.value, city: f.city.value, site: f.site.value, pick: pick(), lang: ru ? 'ru' : 'kk' }, utm);
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 20000);
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (r) {
        if (r.j.ok) { panel(S.done.replace('{n}', name), S.more, S.photo, wa(false)); return; }
        if (r.s === 422 && f[r.j.error]) { err(r.j.error, true); f[r.j.error].focus(); return; }
        fail(r.s === 429 ? S.often : S.fail);
      })
      .catch(function () { fail(S.fail); })
      .finally(function () { clearTimeout(timer); busy = false; btn.disabled = false; btn.textContent = label; });
  });
  f.noValidate = true;
});
