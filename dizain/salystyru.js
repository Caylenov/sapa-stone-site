// Бұрын / жоба сызығы: range элементі тінтуірмен де, саусақпен де, пернетақтамен де жүреді
document.querySelectorAll('[data-cmp]').forEach(function (box) {
  var r = box.querySelector('input');
  function set() { box.style.setProperty('--x', r.value + '%'); }
  r.addEventListener('input', set); set();
});
