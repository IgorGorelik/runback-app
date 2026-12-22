(function () {
  var langs = ["en", "ru", "he", "ar", "uk", "de", "es", "fr", "pt-BR", "tr"];
  function pick() {
    var q = new URLSearchParams(location.search).get('lang');
    if (langs.indexOf(q) >= 0) return q;
    var h = location.hash.slice(1);
    if (langs.indexOf(h) >= 0) return h;
    try { var s = localStorage.getItem('lang'); if (langs.indexOf(s) >= 0) return s; } catch (e) {}
    var full = navigator.language || 'en';
    if (langs.indexOf(full) >= 0) return full;
    var n = full.slice(0, 2).toLowerCase();
    if (n === 'pt') return 'pt-BR';
    if (n === 'iw') n = 'he';
    return langs.indexOf(n) >= 0 ? n : 'en';
  }
  function show(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = (lang === 'he' || lang === 'ar') ? 'rtl' : 'ltr';
    document.querySelectorAll('section[lang]').forEach(function (s) {
      var on = s.lang === lang;
      s.classList.toggle('on', on);
      if (on && s.dataset.title) document.title = s.dataset.title;
    });
    document.getElementById('lang').value = lang;
    document.querySelectorAll('[data-' + lang.toLowerCase() + ']').forEach(function (el) {
      el.textContent = el.getAttribute('data-' + lang.toLowerCase());
    });
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }
  var sel = document.getElementById('lang');
  sel.addEventListener('change', function () { show(sel.value); });
  show(pick());
  if (location.hash && document.getElementById(location.hash.slice(1) + '-' + document.documentElement.lang)) location.hash = location.hash.slice(1) + '-' + document.documentElement.lang;
})();
